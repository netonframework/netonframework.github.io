# B5 · 服务发现与统一配置管理

**状态**　1.3 候选设计，B5-01～07 已有首版实现。任务与状态见 [长期 TODO](./roadmap-next.md#b5-plan)。本文继承 [1.2.0 §11.5～11.7](./roadmap-1.2.0.md)、[配置 SPI](./config-spi.md) 和 [类型化业务协作](./typed-architecture.md)。下文验收要求包含尚未通过实测的目标。

### Neton bf211992 · 接入与验收边界

保持原有 ExternalConfigSource 即要求在线启动。需要降级时用 ConfigSourcePolicy 包装来源，cache 和 defaults 二选一。仅首次读取发布指针明确不可用时进入恢复，拒权和错误数据不能触发兜底。POSIX 缓存只允许显式指定的非敏感文件，使用独立密钥做 HMAC 完整性校验，不提供加密。按部署环境隔离缓存目录、上下文和密钥，设置有效期。恢复后仍需重新校验整组文件。

changes 只发送刷新信号。Consul 使用阻塞查询，周期校准继续工作。地址发现收到拒权或 ACL 过滤结果时禁止用旧地址发起新请求。ConfigStatus 提供生效版本、观察版本、来源、健康状态和缓存写入失败标志。比较漂移时调用方须确认同一发布组，并比较允许公开的字段，未提供比较结果时不能认定一致。

macOS ARM64 Core 143 项、HTTP 355 项及 CI Python 133 项通过。原生样本通过模拟端点验证通知、断网恢复与拒权启动失败。Linux x64 样本编译及 Core、HTTP ABI 检查通过。真实 Consul 由 discovery_tck.py 汇总注册、CFG-01～05、通知和缓存标记，核对同一提交的 discovery-tck.json 中 passed 及各驱动退出码。此入口尚不能证明其他提供方兼容。

### 2026-12-24 首轮实现

Neton `1517658b` 的 ExternalConfig 要求 hotFiles 是托管文件清单的子集。原先未匹配的热更文件名现在会使首次加载失败，升级前应核对拼写和环境文件。ExternalConfigBoundaryTest 验证错误清单拒绝启动、CLI 覆盖环境文件、冷热混合不切换及旧快照保持不变。macOS ARM64 Core 140 项、HTTP 353 项通过。

注册样本拆分为只写、只读和读写组合，沿用原有生命周期。用本机 HTTP 模拟端点验证三种请求序列和正常退出。[真实 Consul 检查](https://github.com/netonframework/neton/actions/runs/51545313825) 另行取证。应用 `cf2d370` 仅更新验收框架锁，生产依赖仍为 1.2.0-beta.1。

目标是在 Kotlin/Native 服务中独立选择配置、发现和注册。单机可只读本地文件并使用固定地址。集群可只接 Consul KV，继续使用 DNS；也可仅向 Consul 注册，继续读取本地文件。部署可以更换已编译进制品的适配器，业务层仍使用普通 Kotlin 客户端和类型化配置。单机未启用外部能力时，验收要求无外部控制面请求、后台轮询或缓存写入。

## 当前实现与复验方法

框架 `c8e4457a`、应用验收锁 `09c6911`。本轮 macOS ARM64 的 Core 145 项、HTTP 357 项、CI 脚本 134 项通过，均无跳过。另检查 Core、HTTP ABI 和 Linux x64 样本编译。以下命令适用于已配置项目工具链的框架根目录。

```bash
./gradlew -Pnetonstream.local=false :neton-core:macosArm64Test :neton-http:macosArm64Test \
  :neton-core:checkKotlinAbi :neton-http:checkKotlinAbi
python3 -B -m unittest discover -s tools/ci
```

配置快照和诊断状态通过同一个原子引用发布。缓存写失败保留已验证的内存版本，状态中的 `cacheWriteFailed` 为真，磁盘仍保留上一版。业务的多次独立读取可能跨越更新，仍须固定一次快照。诊断中的 `confirmedMillis` 是最近一次在线确认的时间，降级启动时可为空，不能用进程启动时间代替缓存验证时间。

| 职责 | 已有入口与行为 | B5 要补的证据或能力 |
| --- | --- | --- |
| 配置 | ConfigSourcePolicy、PosixConfigCache、ConfigStatus。轮询、重核指针、可选 Watch、整组恢复和漂移比较 | 公共字段选择、分组和访问授权由调用方负责 |
| 发现 | ServiceAddressDirectory 对失联、权威空集和拒权分开处理。DiscoveredHttpClient 每次选取节点前检查目录 | 仅安装 resolverFor 无法限制已有连接复用 |
| 注册 | ConsulServiceRegistration 跟随服务生命周期续约和摘除。拒绝注册后停止任务，借用的客户端仍归调用方所有 | 撤销未确认时仍需等待远端租约到期 |
| 参考实现 | discovery_tck.py 汇总真实 Consul 检查，记录按角色的请求序列、配置请求数和提交顺序 | 每个后端独立出证。此报告的 revision 对应框架，应用证据须另附对应锁和运行链接 |

## B5-01 · 三种独立职责

- 配置读方复用 `currentRelease()` 与 `readRelease(release)`。一个来源绑定一个服务及环境。发布方由部署工具承担，先写不可变文档与清单，最后条件切换当前指针。禁止给只读业务身份授予发布权限。
- 发现方复用 `ServiceAddressSource.resolve()` 与地址目录。当前 IP 接口使用固定目标端口，Consul 经 `addressesForPort` 筛选。异构端口、权重及区域不能静默丢失并宣称已支持。
- 注册方复用托管生命周期。就绪后开放流量并维持租约，排空前停止发布与续约，退出时释放资源。注册被拒不得报告已注册，撤销超时报告未确认并等待租约过期。自动发现本地 `@Service` 不构成对外注册授权。
- 每项能力单独启用、配置权限和关闭。借用客户端由所有者关闭。启动中途失败按逆序回收已启动任务。沿用现有模块与 KSP 装配，暂不新增通用 Provider 基类、注解、运行期扫描或强制依赖。仅当第二个实现证明缺口时再评审公共 SPI。

**验收**　分别启动全关闭、只读配置、只发现、只注册、混合来源五种配置。记录各端请求和后台任务，未启用路径计数为零。注入注册失败，验证已创建任务退出且借用客户端仍可使用。

## B5-02 · 来源、校验和切换

引导信息只来自可信本地部署输入，包括启用项、端点、环境、托管清单、恢复策略、TLS 信任和凭据引用。沿用 TOML 内容的 `.conf` 文件。先为每个文件选定唯一来源，再按模块基础文件、环境文件、环境变量、CLI 从低到高覆盖。未托管文件与覆盖值沿用本进程启动输入。托管文件缺失、无权读取或摘要不符均拒绝该发布。

例如 delivery.conf 与 delivery.prod.conf 同时托管，prod 的超时覆盖基础值，环境变量再覆盖 prod，CLI 最终生效。删除远端键后从本次完整候选重新计算，禁止沿用上一版残值。

| 入口 | 规则 |
| --- | --- |
| `@NetonConfig` | 启动阶段装配组件。监听端口、数据库连接、节点角色、鉴权策略默认重启生效 |
| `@Config` 与 `ConfigRef<T>` | 业务开关、超时、限流等仅在组件声明支持并完成准备后才允许热更。当前按 hotFiles 管理 |
| `ConfigRegistry.snapshot()` | 同一决策首次读取时固定一次，跨类型、挂起和后续调用显式复用。独立多次 current() 不保证同版 |
| 资源相关变更 | 连接池调整、证书轮换等须另有安全切换与回收协议，缺少证明时整组待重启 |

候选校验覆盖清单、摘要、大小、解码、类型及跨字段约束。通过后重读权威指针，仍指向该发布才允许提交。热冷混合整组 pending_restart。回滚使用新发布 ID 指向旧内容。持久化的 Saga 预算、操作身份与迁移目标不随配置刷新改变。

**验收**　两节点分别持有旧请求，联动 delivery 与 window。发布合法版本、跨字段非法版本和冷热混合版本。逐次核对旧请求完整旧值、新请求完整新值、非法版本零提交及逐台重启收敛。另测关闭适配器、删除键和只有远端文件三种情况。

## B5-03 · 冷启动和恢复策略

以下名称是策略说明。直接传入来源即 REQUIRED，ConfigSourcePolicy 指定 cache 为 CACHED，指定 defaults 为 OPTIONAL。未启用外部源时沿用本地启动。

| 策略 | 权威源超时或暂时不可达 | 恢复限制 |
| --- | --- | --- |
| REQUIRED | 拒绝 Ready | 无回退 |
| CACHED | 仅在本地明确允许且存在有效缓存时降级启动 | 超龄、时钟不可信、范围不符、校验失败均拒绝 Ready |
| OPTIONAL | 仅明确可缺省的独立业务组使用已声明且校验通过的完整默认值 | 不读取同名本地文件拼补远端缺项，不自动降级到任意旧缓存 |

任何策略遇到明确拒权、证书验证失败、缺文档、完整性失败或非法发布均不得冷启动回退。鉴权、紧急停用与高风险支付策略默认禁止离线启动。运行中普通坏版保留最近有效内存快照；有时效要求的组须明确最大失联时间和到期后停止的业务，无法隔离时退出就绪。恢复后权威重读，即使发布 ID 相同也要重新确认来源健康。

只保存已成功采用且允许落盘的完整远端发布，排除密钥正文、环境变量和 CLI。缓存绑定服务、环境、来源、文件清单、格式版本和验证时间。完整性须有受信依据，仅靠同目录摘要不能证明来源。以受限权限写同目录临时文件，持久化后原子替换并检查写入结果。失败保留上一份有效文件并告警。禁止将拒绝、待重启或降级数据写回为新鲜版本。读取缓存后重新应用当前本地覆盖并执行全部校验。

**验收**　模拟写入中断、跨环境复制、过期、时钟回拨、权限撤销、缓存篡改、断网重启和重新联网。记录就绪状态、实际来源、缓存年龄与恢复后的发布。断网反复重启不得延长缓存有效期。

## B5-04 · 通知与周期校准

保留轮询作为基础能力。Watch 可选，只提示重新读取，禁止直接将事件内容写入快照。适配器私有游标仅用于续接。发布 ID 标识一次发布，只比较相等性；内容摘要用于校验；本地尝试序号用于判定工作归属。三者不得混用。

首次连接、重连、游标回退或失效都立即全量重读。重复事件合并，读取中出现变化则安排一次后续校准。无通知也要周期校准。沿用单一生命周期所有者、有限超时、有上限退避和取消等待。旧重试执行前再次确认归属。停机完成后不得再发请求、写状态或覆盖新诊断。

**验收**　断开通知通道后发布 B、C，验证轮询独立恢复至 C。重放旧通知、迟到成功与失败，复用 CFG-04 消费者完成屏障，核对提交序列及当前重试计划。停机时阻塞读取，确认取消、关闭和任务归零。

## B5-05 · 服务发现与摘除

| 观察结果 | 新连接行为 | 已有连接 |
| --- | --- | --- |
| 成功且有可用实例 | 更新目录，按当前策略选址 | 按连接池策略管理 |
| 权威确认无健康实例 | 立即清空旧地址，不再向旧实例拨号 | 另由排空策略处理 |
| 暂时不可达 | 只在 freshness 与 maxStale 声明的总窗口内复用，标记 stale，超期拒绝 | 禁止仅因控制面瞬断批量断开 |
| ACL 过滤、拒权或信任失败 | 不解释为空集。目标策略要求受影响的新调用停止并告警 | 依权限撤销策略单独处置 |

通过 DiscoveredHttpClient 使用目录时，收到 ServiceDiscoveryDenied 后即使后续失联也不回退旧地址。权限恢复需要重新取得权威结果。目录在刷新前只能依据已有记录判断，撤权传播受 freshness 限制。保持原 URL、Host 与 TLS 对端名。普通 Kotlin 出站客户端共享截止时间、取消、准入和重试预算。非幂等提交结果未知时先按操作身份查询，禁止盲重试。

**验收**　两实例下分别制造空集、网络分区、TTL 到期、权限收回与恢复。断言拨号目标、复用连接、在途请求和新请求各自行为。滚动摘除一台时另一台继续提供服务，退出节点停止续约且不再接受新流量。

## B5-06 · 诊断和漂移

复用现有配置事件与服务状态。按受控权限展示服务、环境、实例、当前来源、观察发布、生效发布、待重启发布、最后确认时间、快照年龄、拒绝分类与下一次重试。发现侧单列地址代次、可用数、过期状态与撤销结果。发布 ID 和实例 ID 留在受控诊断中，不作高基数指标标签。日志、指标、追踪与错误响应不得包含配置正文、覆盖值、凭据或未脱敏异常。

同一环境和部署组内区分发布落后、待重启、缓存降级以及本地覆盖差异。只对允许比较的非敏感字段比较有效配置，排除实例特有字段和秘密。缺证据显示未知。灰度组分别判断，不把不同预期版本误报为漂移。

**验收**　两实例同版不同覆盖、不同版同内容、灰度分组、拒绝坏版、恢复收敛分别给出可区分结果。注入测试标记检查全部诊断输出无泄露。

## B5-07 · Consul 参考实现与兼容性套件

沿用 [External configuration contract](https://github.com/netonframework/neton/blob/ea848885/.github/workflows/external-config-contract.yml) 的 Linux x64 环境、真实 Consul、独立 ACL 身份和双实例样本。已有 [CFG-01～05 与注册验收](https://github.com/netonframework/neton/actions/runs/49495945679/job/152373867321) 作为历史基线。下表扩展项须另取证。

| 现有入口 | 保留的职责 | 待扩展的通用断言 |
| --- | --- | --- |
| tools/ci/consul_contract.py | 直接验证后端拒权、到期与恢复 | 记录版本、部署方式、权限及真实故障注入，后端自测不能代替 Neton 联调 |
| tools/ci/external_config_contract.py | CFG-01～05 整组发布、错误、回滚与滚动生效 | 接入 B5-02～04、06 的断网冷启动、无通知校准、迟到工作与漂移检查 |
| tools/ci/consul_neton_contract.py | 框架注册、续约与滚动撤销 | 接入 B5-01、05 的独立开关、权限变化、空集、超龄及池复用对照 |
| 应用 tests/typed | 支付策略、时间窗口与支付查询 | 两实例固定同版策略，撤下一个实例并更新策略，验证旧请求、新请求及非幂等结果查询 |

测试驱动负责启动、发布、故障注入、恢复与清理；公共断言只观察 Neton 可见行为。每个后端单独声明配置、发现、注册、通知支持范围。仅轮询的后端必须通过无通知收敛。没有对应能力的项目标为未支持，不得计为通过。

每次运行保存框架与应用 SHA、后端版本、Native 目标、可复现入口、时限、重试上限、逐节点事件顺序、实际请求次数、停机残留与脱敏检查结果。至少提供一个故意混版或继续拨旧地址的失败样本，证明套件能发现违规。缺证据、跳过必测项、超预算、残留任务或临时资源均阻断对应能力认证。没有真实后端时只记录本地单测。

## B5-08～14 · 扩展边界

| 编号 | 设计与准入 |
| --- | --- |
| B5-08 | Nacos 与 r-nacos 先评估共用 HTTP 适配器。namespace、group、dataId、心跳与监听留在适配器。分别验证整组发布与实例生命周期。无法提供所需发布一致性时限制能力，不模拟成功。 |
| B5-09 | etcd v3 评估前缀读取、条件事务、Lease 与 Watch。先证明 Native 传输可取消、资源有界。压缩后重新读取全量再续接，验证读与监听之间的变更不丢失。 |
| B5-10 | fastetcd 优先复用同一个 etcd 客户端。与官方 etcd 分别跑授权、实际授予 TTL、续约中断、压缩与重连。记录版本差异，按能力发布支持矩阵。 |
| B5-11 | 引导凭据与普通配置分离。引用由本地许可的解析器处理，限制作用域。验证轮换、撤销、无法解析、缓存和日志脱敏。未验证热轮换的资源按重启处理。 |
| B5-12 | 在应用双节点运行支付与长连接样本，同时变更配置和滚动摘除。验证新流量转移、旧会话排空、断网恢复和支付不重复，记录重连峰值与时限。 |
| B5-13 | 区域、灰度和权重按可选能力接入。固定实例归组，定义冲突拒绝、零权重和回滚规则。验证非目标组不变及跨组无污染。 |
| B5-14 | 控制台归属 Neton Application。先只读展示 B5-06 诊断。写入另设授权、审批、审计与并发版本检查，回滚创建新发布。验证越权拒绝与审计可追溯，Neton 内核与应用不内嵌配置中心。Koris 独立部署和维护。 |

以上均为候选方向。不得根据协议名称推断生产兼容。保持 Kotlin/Native 为唯一服务端运行时，未选用适配器不得引入对应的后台任务或外部运行时依赖。

## RT · 1.2.0 可选 Koris 接入

Koris 是独立进程。Neton 的服务端运行时仍为 Kotlin/Native，应用按需引入独立 SDK `koris-kotlin`。core、Consul 和默认应用不依赖 msgtrans。SDK 使用 msgtrans-kotlin 0.5.1，和 Rust msgtrans 2.0.0 通过 TCP Request/Response 互通。回环明文仅用于可信本机。非回环要求 TLS 和已启用的鉴权。已删除客户端 gRPC 入口和旧 ctl。内部 OpenRaft peer 仍依赖 tonic，客户端不兼容 etcdctl。

### 注册与发现

```kotlin
withKoris("staging") { client ->
    client.withRegistration("orders", "worker-1", "127.0.0.1", ttlSeconds = 15) {
        val source = ServiceAddressSource {
            client.addresses("orders").map { requireNotNull(IpAddress.parse(it)) }
        }
        val instances = source.resolve()
        // 将 source 交给使用固定端口的调用端，保持业务协程存活
    }
}
```

一个作用域持有一个 I/O 线程和按需创建的会话，按进程角色复用。实例键存放 IP，端口由服务调用方约定。每约 TTL/3 续约，续租失败取消受管任务，正常退出或取消尝试撤销，失联依靠服务端租约到期摘除。每次 resolve 都读取权威集合，失败向上抛出，不能转换为空路由。命名空间仅隔离键名，权限隔离使用 RBAC。

### 配置发布与订阅

```kotlin
withKoris("staging") { publisher ->
    val created = publisher.publish("orders", null, "r1", mapOf("orders.conf" to "limit = 5"))
    // created 为 false 时重新读取 current，不能覆盖并发发布
}
```

发布在一个事务里比较当前版本、检查新 ID 未占用并写入内容与指针。首次发布 expected 为 null，后续指定当前版本。版本内容为完整文件组，回滚创建新 ID。写超时结果未知，禁止自动重放。读端复用 ExternalConfigSource 和 ConfigRef。将下面的绑定放入现有 Neton 启动配置中，reader 由一个覆盖应用生命周期的 withKoris 作用域提供，读取和订阅共用连接。

```kotlin
val config = reader.config("orders")
val source = object : ExternalConfigSource {
    override suspend fun currentRelease() = config.currentRelease()
    override suspend fun readRelease(release: String) = config.readRelease(release)
}
externalConfig(
    ConfigSourcePolicy(source, changes = reader.changes("orders")),
    hotFiles = setOf("orders.conf"), pollMillis = 60_000, retryMillis = 500,
) { candidate ->
    val limit = candidate.module("orders")["limit"] as Number
    require(limit.toInt() > 0)
}
```

Watch 从快照 R 后的 R+1 读取变更。收到刷新提示或压缩通知后重取快照。通知只触发重新校验，不能作为可靠事件消费。轮询负责兜底。错误版本保留最后有效值。动态配置校验与启动静态项沿用 B5，禁止在配置文档里存放令牌。

### Koris 的交付边界

Koris 独立维护 Rust 服务、存储、节点复制和 msgtrans 客户端协议。应用通过 `koris-kotlin` 同时提供发现与动态配置，沿用现有的 `ServiceAddressSource`、`ExternalConfigSource` 和 `ConfigRef`。业务模块无需引入 Rust 依赖，默认应用不启动控制面。

服务端仓库为 [privchat/Koris](https://github.com/privchat/Koris)，默认目录为 `default.koris`。使用 `--data-dir` 显式指定其他目录。SDK 和应用 CI 固定服务端完整提交。

### RT-06 加密接入

先在可信回环环境配置用户、最小权限并启用鉴权，再用原数据目录、`--initial-cluster-state existing`、`--client-addr`、`--cert-file` 和 `--key-file` 启动。非回环禁止关闭鉴权。监控端口仅供本机使用。跨机器部署需单独保护 peer 链路，客户端证书配置不覆盖节点通信。

```kotlin
withKorisTls("prod", "config.internal", 2379, trustRootsPem, token) { client ->
    val source = client.config("orders")
    val revision = source.currentRelease()
    source.readRelease(revision)
}
```

信任根与令牌经部署环境注入。TLS 验证服务端证书及 DNS 或 IP 身份，鉴权使用用户令牌。握手失败直接报错，禁止回退明文。该入口不提供客户端证书认证。

### RT-07、RT-08 验收证据与边界

在 koris-kotlin 仓库运行 `tools/koris-interop.py <koris> <test.kexe>`。脚本创建临时目录、证书及凭据，等待 readyz 后运行真实 Native 测试程序。验收要求同时出现以下标记。

| 标记 | 断言 |
| --- | --- |
| KORIS_SESSION_PUSH_OK | 会话保活、断线认领、重复与过期认领拒绝、完整回放和合并提示 |
| KORIS_ADMIN_OK | CLI 证书固定、登录、只读查询与管理端口鉴权 |
| KORIS_LIVE_OK | 配置与服务发现、CAS、Watch 和租约通过，SIGTERM 后存储干净关闭 |
| KORIS_RESTART_OK | 原目录重启后数据可读，启用鉴权后拒绝未授权读取 |
| KORIS_TLS_OK | 错误信任根被拒绝，正确证书下获取令牌并完成 v3 到 v4 更新 |
| KORIS_CLUSTER_OK | 三进程选主，强杀主节点，多数派重选并 CAS，原主重启后三节点分别本地读取新值 |

macOS ARM64 已实跑回环 TLS 和同机三节点。[改名前的 Linux x64 实连](https://github.com/netonframework/neton/actions/runs/51643671489) 使用非回环 IPv4 和固定服务端 68ba724，四项执行标记均通过。管理员在远程请求关闭鉴权时收到错误码 7。msgtrans 与节点 TLS 共用进程时显式选择 rustls 提供方，避免启用两个后端时节点握手失败。[Rust 回归](https://github.com/zoujiaqing/retcd/actions/runs/51643359160) 已通过。集群脚本显式选择新主，尚未验证客户端自动切主、跨主机网络分区、生产容量或多机 TLS。Linux ARM64 只有编译及 ABI 证据，Windows 等待 msgtrans 产物。

Neton 候选包已移除 Koris 的四个坐标，保留 87 个坐标、346 个待签名文件。独立 SDK 自行验证三个 Native 目标。

### Koris 会话与订阅（K-01 至 K-04）

需要跨短暂断线保留实例时，在长期运行的 `withKorisTls` 作用域内选择会话注册。每个连接最多绑定一个租约。原有 `withRegistration` 继续负责显式续期和作用域退出时撤销，适合不需要认领的服务。

```kotlin
val session = client.registerSession("orders", "worker-1", "10.0.0.7", graceSeconds = 15)
val addresses = client.addresses("orders")
val refresh = client.changes("orders") // 配合上面的 ExternalConfigSource 使用
```

- **K-01** 服务端每隔约三分之一 TTL 发起反向探测，适配器自动应答。断线后保留 session，连接原进程并用同一令牌调用 `val renewed = client.resumeSession(session)`，以返回值替换旧句柄。凭据仅存内存，禁止记录。宽限范围 3 至 120 秒，最终以集群 TTL 为准。主节点进程丢失时，旧实例随租约过期，应用应在新主检查注册状态后重新注册。不会自动重放写请求。
- **K-02** `changes` 只发刷新提示，默认窗口 25 ms。快照与订阅之间的写入从 R+1 补齐。协议层零窗口逐批保序，一个批次可含多个事件。压缩、积压溢出或断线后重新读取快照并订阅。每连接最多 16 个订阅，取消收集会主动取消服务端任务。
- **K-03** 请求响应、单向推送和反向探测复用 msgtrans，按连接及订阅编号隔离。服务端发送限时 2 秒。单帧上限 1 MiB 按编码后大小计算。配置文件组仍应保持小型，独立的历史消费流应使用有界队列。
- **K-04** `korisctl` 可查询状态、成员、租约、TTL 和键。远程访问需指定 SPKI 固定值。管理端口默认关闭，仅在已启用鉴权时用 `--admin-addr 127.0.0.1:2382` 开启。GET 请求携带 root Bearer 令牌，只读路径为 `/v1/status`、`/v1/members`、`/v1/leases`。监控探针继续走独立端口。

### K-06 跨节点移交

原节点内短暂断线使用 `registerSession`，需要跨节点恢复时显式选择 `registerPortableSession`。两者都返回 `KorisSession`，应用只需保留最新的内存句柄。

```kotlin
val handle = original.registerPortableSession("orders", "worker-1", "10.0.0.7", graceSeconds = 30)
// 切换至同一集群的新主，沿用命名空间和令牌
val current = successor.resumeSession(handle)
check(current.leaseId == handle.leaseId)
```

移交允许旧连接仍在线。并发认领时只有一次条件写入成功，其余持有者丢弃旧句柄。成功后重建订阅，禁止旧端调用 revoke。控制面写操作应发往当前主节点，调用方负责选址。过期或结果未知时先核对实例与 TTL。

可迁移模式增加一个随租约过期的键 `/koris/v1/sessions/{namespace}/{ID}`，每次续期多一次权威读取。只给受信任的注册者授予该前缀的读写权。它不提供业务写入互斥，旧连接在下一次探测前可能仍在运行。普通模式没有此开销。三节点实连脚本强杀原主并在新主竞逐同一凭据，成功标记为 KORIS_TRANSFER_OK。

### K-07 稳定性验证

#### Rust 与 Kotlin/Native 客户端边界

独立 Rust 工程直接依赖 [koris-client](https://github.com/privchat/koris-client/tree/38b352b)，仅编解码时依赖 [koris-protocol](https://github.com/privchat/koris-protocol/tree/3a15bc2)。Koris 包重导出同一份代码，仍使用 `koris::client` 和 `koris::protocol`。Rust 客户端提供请求响应、二进制 KV、固定公钥和结构化错误。Kotlin/Native 的 Flow、会话恢复与配置发布由独立的 [koris-kotlin](https://github.com/privchat/koris-kotlin/tree/7e192e8) 验收。

#### K-07A～D 验收方法

- A 每个单节点进程连续运行八轮，8 个客户端固定键空间，每轮结束静置 60 秒。区分负载峰值、静置值和最后一次诊断 trim 后的值。
- B 以默认缓存为基准，分别关闭 WAL 缓存、设置 2 或 8 MiB 页缓存、设置 40 MiB 联合预算。索引字节指标统计逻辑长度，另用热键测试检查压缩后真实数组容量。
- C 用已压缩的游标订阅配置，收到取消后重取快照，从新 revision + 1 继续，验证下一次发布可见。Watch 提示可合并，按最新配置判断一致性。服务端滞后取消计数不等于客户端重订阅次数。
- D 每轮活跃 Watch 归零，FD 不高于启动值加 2，独占实例租约列表为空。另验旧会话无法认领、断线宽限期、提前取消和连接复用。生产共享节点不要求全局租约为零。

[对照 fcc4c0d](https://github.com/privchat/koris-kotlin/actions/runs/51815086038) 和 [修复 38e8883](https://github.com/privchat/koris-kotlin/actions/runs/51816320429) 各跑 8 轮 Linux Release，每版历史组 80 万次、缓存组 86.4 万次写入。两版 240 次静置检查均为 0 活跃 Watch，FD 19～20。短程 Memcheck 各四组未报丢失。修复版 16 万次 Watch 写入后，关闭周期压缩与保留 1000 revision 的静置 RSS 分别为 281.0 和 51.4 MiB。该差异来自同版不同策略。容量用例证明单热键压缩后只保留 16 个槽位。压缩组跨轮堆增长仍待归因，不能据此保证生产内存上限。

#### K-07B 周期观测

Koris 从已完成的 Raft 快照读取 `koris_raft_snapshot_index`。OpenRaft 逻辑清理后 `koris_raft_purged_index` 推进，检查点满足条件且 WAL 清理标记落盘后 `koris_wal_synced_purge_index` 才推进。后者仅统计本进程，不能用来判断磁盘段文件已全部删除。与 MVCC 压缩水位按采样时间对照，不能把日志索引当成配置版本。

[常规长稳](https://github.com/privchat/koris-kotlin/actions/runs/51834599915)用于观察实际 RSS；[诊断构建](https://github.com/privchat/koris-kotlin/actions/runs/51834827259)单独统计存活 Rust 请求字节与分配调用栈，不用于生产容量估算。详细口径见 [Koris SDK 验收规范](https://github.com/privchat/koris-kotlin/blob/main/SPEC.md)。

[736fc10](https://github.com/privchat/Koris/commit/736fc10) 修复单节点 LeaderFlush 已完成时间戳随提交次数增长的问题。单节点不发送 Replicate，追加日志时也必须按完成序号回收，保留未刷盘项，队列上限 16。[常规 Release](https://github.com/privchat/koris-kotlin/actions/runs/51841097562) 与 [分配栈诊断](https://github.com/privchat/koris-kotlin/actions/runs/51841097423) 均通过。六组末轮 OpenRaft 大块存活分配均从 6814 降至 670 KiB。保留 1000 revision 的 Watch 组末轮 glibc 在用堆从 13217 降至 7314 KiB，RSS 从 47760 变为 50620 KiB。已验证队列有界，未承诺进程 RSS 上限。

#### 历史记录

[Linux Release 51804468542](https://github.com/privchat/koris-kotlin/actions/runs/51804468542)（Koris 2845f07，SDK 881d710）共 147.2 万次写入，分两轮、各静置 90 秒。历史组每个负载 16 万次，Watch 第二次静置 RSS 不压缩 243.8 MiB，保留 1000 revision 为 54.4 MiB。缓存组每个负载 9.6 万次，压缩后默认 59.6 MiB，40 MiB 联合预算下 50.7 MiB。两次静置 FD 均为 19，活跃 Watch 均为 0。四组 Memcheck 丢失和错误均为 0。仍需按生产速率、键基数与离线窗口验证长期平台值。

[Koris 2845f07](https://github.com/privchat/Koris/commit/2845f07) 统一使用 Cargo 包 `koris`。Rust 服务端和客户端分别为 `koris::server`、`koris::client`。关闭默认 feature 后仅保留 `koris::protocol`，启用 client 即可用现有连接发送请求。协议模块定义 v1 命令、响应、错误、1 MiB 上限及请求、Watch 推送、会话探测编号。Kotlin/Native 保持独立 SDK，通过互操作测试验证线协议。Neton 核心不依赖 Rust crate。

周期压缩默认关闭，指定正数 expected-nodes 且省略窗口时按 max(10000, 100 × 节点数) 推导。显式 0 关闭周期任务，磁盘紧急回收仍独立运行。开启后默认每 15 秒由 leader 检查。按峰值 revision 速率与最长离线需求确定窗口，过期游标重拉快照。不要直接套用测试的 1000 个 revision。
联合缓存预算 `--cache-budget-bytes` 与三项独立配置互斥，页缓存、值缓存、WAL 按 3:1:1 分配。测试用 40 MiB 对应 24、8、8 MiB。历史索引、网络和分配器另计，比较静置后 RSS 和堆时须分开记录。

在 koris-kotlin 仓库运行以下命令，替换两个二进制路径。配置 KORIS_WORKERS 为 1 至 32，每个客户端使用独立命名空间，共享同一服务节点。

```sh
KORIS_WORKERS=8 python3 -Bu tools/koris-interop.py /path/to/koris /path/to/test.kexe --soak 900
```

每轮 100 次写入对应 100 次推送校验，完成 10 次订阅和取消，并在下一轮用原租约认领，拒绝旧凭据。结束时撤销并检查实例摘除。脚本每 15 秒记录服务端 RSS。持续写入会增加 MVCC 历史，需结合压缩周期和文件描述符走势解释内存变化。该负载包含主动等待，不用于计算最大吞吐。

#### Linux Release 内存验收

[历史与会话对照](https://github.com/privchat/koris-kotlin/actions/runs/51772249368)和[页缓存对照](https://github.com/privchat/koris-kotlin/actions/runs/51772466306)在 Koris ec2fe54 上合计执行 137.6 万次业务写入。Linux x64 服务端为诊断版 Release，客户端为独立 Native Debug 驱动。每组两段等量写入，结束后静置 90 秒。以下为每段 8 万次的末次静置结果。

| 组别 | RSS KiB | glibc 已分配估算 KiB |
| --- | ---: | ---: |
| 空闲 | 27,900 | 4,040 |
| 仅写 | 260,312 | 62,798 |
| 仅写加压缩 | 46,208 | 10,202 |
| 会话认领加压缩 | 61,596 | 10,603 |
| Watch | 220,508 | 68,054 |
| Watch 加压缩 | 51,288 | 10,293 |

未压缩时仅写即可复现增长。历史索引复制、序列化与页缓存增加分配压力，空闲页也会留驻。Watch 组诊断 trim 后 RSS 减少 53,128 KiB，活跃分配估算只变化 1 KiB。各组静置时 Watch 为 0，FD 为 19。没有发现随订阅次数增长的泄漏证据。另有独立监控线程在 EarlyServer 释放后继续占用监听端口，已在 [3f7a00c](https://github.com/privchat/Koris/commit/3f7a00c12ea1004c863d53018b9af87d6e2ee359) 修复。

应用应依据 revision 峰值速率、断线时间和历史读取要求选择保留窗口。实验的 1,000 revision、15 秒压缩周期仅用于归因。历史不可回放时需重取权威快照并重新订阅。框架不修改控制面的保留策略，不在生产路径强制 trim。

[修复后 Linux Memcheck](https://github.com/privchat/koris-kotlin/actions/runs/51777889152) 检查了仅写 200 次和 Watch 200、600、2,000 次的独立进程。确定、间接、可能丢失的分配均为 0。该结果验证监控线程退出路径。长稳曲线来自修复前的 ec2fe54，生产容量仍需按部署负载验收。

### 客户端与框架适配边界

删除 `neton-koris`。独立 SDK 管理连接、TLS、KV、CAS、租约与 Watch。应用组合上面的两个接口，继续由 Neton 验证配置并保留最后有效值。SDK 不感知 ConfigRef。默认构建无需 Koris。SDK 的 checkSdkDependencies 检查传递依赖，禁止引入 Neton 框架模块。

SDK 明文和 TLS 共用固定数据前缀 `/koris/v1/data/{namespace}`。应用仅指定命名空间。

应用验收位于 `tests/typed/koris/check.py`，通过组合构建使用 SDK。验证支付策略拒绝坏版本、接收后续版本、拒绝过期写入，发现红包和转账查询服务，验证事务回滚、事件重放与撤销后摘除。SDK 的 Linux 互通工作流固定 Koris 服务端版本。应用 CI 固定检出 `privchat/koris-kotlin` 完整提交，和默认支付用例分别运行。

Consul 已复用 neton-http 的 HTTP 客户端与 B5 行为测试，暂不另拆。etcd 先验证真实需求、Native 客户端、权限和 Watch 恢复语义，暂不预建模块。禁止按厂商复制配置缓存、健康策略和重试机制。验收须同时验证纯 SDK 应用、未启用控制面的默认依赖图，以及存量 Neton 接入的源码迁移和行为等价。
