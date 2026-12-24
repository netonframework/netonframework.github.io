# B1 与 B7 · Native 兼容及交付验收设计

首版实现覆盖源码消费者、HTTP 流式行为和支付 Release 分阶段测量。其余条目仍为验收设计。沿用[架构决策](./native-architecture.md)和[长期 TODO](./roadmap-next.md)。两个任务共用候选制品、固定消费者和证据目录，不给服务端新增运行时依赖。

## B1 兼容清单与最小契约测试套件

**输入。** 从 tools/ci/api-stability.json 获取稳定、内部、实验、生成支持与测试 API 的归类。基准取上一个正式发布的依赖锁、只读消费者源码及原始契约，候选取本次待发布仓库。beta 的迁移差异单独列出。两者在独立 Gradle 工程中解析，记录实际选中组件和摘要。正式候选禁止用 include-build 遮蔽缺失制品。

| ID | 复用入口与正例 | 必须拦截的负例 |
| --- | --- | --- |
| B1-01 源码与 ABI | source_compat_gate.py 编译旧消费者，verify_abi_policy.py 和 checkKotlinAbi 比对同工具链声明 | 删除稳定成员、越界调用内部 API、缺实验 opt-in。不同编译器组合单列支持矩阵 |
| B1-02 生成契约 | 旧模块清单与新应用装配，openapi_incremental.py 比较干净、增量、迁移目录，支付 doc_metadata.py 对照最终结果 | 重复订阅或 operationId、旧片段残留、生成支持符号丢失。旧清单缺 ID 时保留挂载后检查 |
| B1-03 行为 | 用同一 HTTP 请求语料和数据库初态比较状态码、字段、默认值、取消、关闭和重放 | ABI 不变但 Cookie 缺失、授权、默认值或重复副作用发生变化 |
| B1-04 数据 | 旧写新读、新写旧读、失败回滚及未知版本隔离，保留原订阅身份和投递计划 | 不兼容消息被确认、恢复后重复入账、回滚依赖不可逆 DDL |
| B1-05 扩展 | 首个套件复用 HTTP conformance 与应用退出观察器，分别装配官方实现和独立适配器 | 故意遗漏资源释放、吞掉取消的错误实现必须被对应断言识别，不能以任意编译失败代替 |

最小报告按 caseId、baseline、candidate、target、toolchain、输入摘要、实际结果、预期诊断和证据相对路径组织。状态为 PASS、FAIL 或 BLOCKED。缺报告、跳过、错误阶段失败或预期负例意外通过都不放行。稳定行为变更须在迁移说明中记录受影响消费者、替代方案、弃用期和回滚限制。禁止候选自动重写基准。

## B7 无 JVM 交付与开发反馈

1. **构建端**允许 JDK、Gradle 与 KSP。记录编译器、Gradle、依赖锁、目标、缓存状态和制品摘要。按最小 HTTP、支付基线、单启 WS、单启配置及事件分别构建。A2 测量消费者 Release 链接总耗时，B7 另用构建事件拆解 KSP、编译、链接和启动，重叠任务不累加。
2. **运行端**从无 JDK、JRE、Gradle 缓存的独立镜像开始，只复制制品、声明的动态库、CA 和配置。列出动态依赖、进程树及镜像摘要，禁用构建源访问。缺库须给出启动失败证据。清空 JAVA_HOME 或仅检查 PATH 不计通过。
3. **业务探针**在临时 PostgreSQL 验证 migrate dry-run 无写、正式迁移一次、第二次无变更。支付实例就绪后查询真实红包，验证错误参数、事务回滚与重放，撤流后检查退出码、端口及连接。最小 HTTP 另测无外部设施启动。缺少命令的测试程序不得代替应用制品。
4. **开发反馈**对空缓存首次运行、热缓存全建、单行业务变更、公开 DTO 变更和无变更重启分别记录从保存到首个正确响应的时间。变更使用独立工作副本，旧响应必须先失效，增量与干净构建的契约相同。每种至少五轮，保存全部样本、中位数和最大值。五分钟及十秒级先作为观察目标。
5. **隔离与归档**按提交、目标和轮次隔离日志。检查未启用模块没有连接或后台任务，停机后复用原端口。记录被测二进制摘要、宿主限额、退出及资源数据，不保存连接凭据或真实支付内容。平台缺少原生执行机时按 BLOCKED 记录。

第一步先跑 Linux x64 的最小服务及支付旧消费者，再扩展 macOS ARM64、Linux ARM64 与 Windows x64。现有 CI 的编译与运行通过不能直接替代无 JVM 镜像或旧版本混跑验收。

## 首版复验

在 neton 根目录依次执行，避免两个 Gradle 进程同时写同一 Native 输出目录。

```bash
python3 tools/ci/verify_abi_policy.py
./gradlew -Pnetonstream.local=false $(python3 tools/ci/verify_abi_policy.py --gradle-tasks)
python3 tools/ci/source_compat_gate.py --target macosArm64
python3 tools/ci/http_tck.py --target macosArm64
```

- **B1-01** 以 dc3ba3f0 的七个源码样本为本轮基准。consumer-baseline.json 固定其 LF 内容摘要。每例强制执行消费模块编译，负例要求失败任务、文件和错误内容一致。缺失、跳过和无关错误不能通过。build/source-compat/目标/evidence.json 含候选提交、工作树状态、Kotlin 版本、输入及日志摘要。基准文件须独立评审，不允许由候选自动更新。
- **B1-05** http_tck.py 运行默认 HTTP 实现和故意缓冲的假实现。正例在第二块生成前观察到第一块，负例必须命中首块延迟的断言。报告与 XML 在同目录，缺失、跳过、目标或样本名错误均阻断。另核对启动取消后的端口重绑、停止取消、HTTP/1 与 HTTP/2 断连、缓冲预算归还。同一服务连续断连 12 次，每次等待处理器 finally、在途请求与预留字节归零。故意遗漏取消、泄漏一个请求、泄漏 512 字节必须分别触发对应断言。每个指定用例须恰好出现一次。
- **B7** 使用 neton-application 的 tests/typed/README.md 所列 PAYMENT_COST 命令。根构建监听任务完成事件，仅采集消费模块三个真实执行的任务。按目标写入 phases.json，记录 Kotlin、KSP、Gradle、锁和制品摘要、单次任务耗时及三轮启动到支付首个正确响应的样本。API 预编译时间不计入消费模块。Release 链接含 Native 后端工作，不能等同系统链接器耗时。

当前消费者编译针对源码工程。相邻正式版制品混跑、旧数据双向读写、Linux 无 JVM 镜像及五轮开发态矩阵仍须独立验收。

详见 [B7 三组支付样本与制品摘要](./release-evidence/2026-12-18-rc-transport.md)。

### 2026-12-22 本地结果

- B1-01 在 macOS ARM64 上实际复编 7 个消费者，稳定 API 和显式 opt-in 两例成功，内部 API、HTTP 内部 API、未声明实验 API、旧 ws 和全局身份五例按预期失败。ABI 与清单检查通过。
- B1-05 默认实现与错误适配器均跑完，负例精确匹配首块被缓冲的断言。工具测试覆盖错误阶段、错误文件、混入额外编译错误、跳过和缺失样本。
- B1-03 同一套支付请求在已发布的 beta.1 与框架工作树分别运行，真实 PostgreSQL 验证查询、事务回滚、恢复和重放。未验证相邻正式版之间的数据双向兼容。
- 框架本地 15 个 Native 模块及 KSP 共 1117 项，失败、错误、跳过均为 0，工具测试 131 项通过。应用 7386277 按锁文件独立复建，system 95、account 34、member 10，应用链接和身份域会话 E2E 60 项均通过。以上记录与 GitHub 托管执行机结果分开。

### 已推送基线的独立复核

[应用 7386277](https://github.com/neton-application/neton-application/actions/runs/51014336435) 第三轮 Backend CI 成功，包含 Linux Release、模块测试、Outbox PostgreSQL 与安全 E2E。[框架 dc3ba3f0](https://github.com/netonframework/neton/actions/runs/51012646839) 的 macOS ARM64 托管作业遇到执行机未接单。另用该 SHA 的独立本地检出复跑 ABI 全清单、MySQL、SQLite、七个源码样本以及正式依赖的 Doc、HTTP 和 WebSocket，均通过。Reference Release 使用另一份全新检出，两次构建、两轮健康运行各至少 60 秒，退出码 0、端口关闭、数据库连接清零。该记录只补充同提交本地证据。

### B7 支付 Debug 增量与重启

应用根目录执行 `PAYMENT_DEBUG=1 bash tests/typed/check.sh "$N" --include-build "$N" -Pnetonstream.local=false --max-workers=3`，N 为 Neton 绝对路径。仅在临时副本修改真实支付样本。每轮检查以下五种状态，连续五轮。每次用新进程查询 PostgreSQL，逐字段核对响应，退出后验证端口关闭、连接归零。

1. 清理消费端与 API 输出，构建并校验原始状态。
2. 只改状态表达式。API 的 KSP 与编译必须复用，消费端再生成、编译、链接，响应包含本轮后缀。
3. 修改公共 DTO 的 SerialName。两端都必须生成和编译，响应只含新键名，保留上一步状态。
4. 源码不变，执行相同 Gradle 命令。以上任务和链接全部复用，SHA-256 保持不变。
5. 清理重建，验证修改后的同一响应，防止误用旧生成物。

可选加 `--configuration-cache`。首次填充后要求余下 24 次链接任务调用均复用配置。保留 `--no-build-cache` 和原有任务状态、响应、进程退出检查。只对已验证的宿主工具链启用。跨编译时依赖工具下载的任务仍保留延迟查找。

连续编辑时可在上述 `PAYMENT_DEBUG=1` 命令上固定 `--configuration-cache` 和 worker 数，分别传 `-Pkotlin.incremental.native=false` 与 `-Pkotlin.incremental.native=true`。检查 `baseline/feedback.json` 与 `incremental/feedback.json` 的 `nativeIncrementalRequested`、锁摘要和任务状态。每组五轮，clean、logic、dto、rebuild 各应实际链接五次，restart 应为零次且 `medianLinkMs` 为空。保留完整反馈时间与冷构建成本，逐轮验证支付响应、退出、端口及数据库连接回收。开发者按需开启，保持 CI 和 Release 默认策略。

### macOS 执行机与验收范围

- 框架 Backend CI 把 macOS ARM64 的发布依赖校验、Doc、HTTP、WebSocket 测试及 WebSocket 执行标记放入 `api-abi`，先归档 transport-stability-macosArm64 报告再运行 ABI 变体。Linux 与 Windows 继续在 transport-stability 矩阵中执行。发布汇总仍同时要求这两个作业成功，签名候选与消费者保持隔离。
- 应用 Backend CI 在 build-and-test 内复用同一个二进制、PostgreSQL 和 Redis。先运行三个模块单测与链接，再执行 outbox-postgres-contract、security-e2e 及临时库清理断言。服务就绪后即使 Outbox 失败也执行安全测试，任何失败保持红灯。Linux Release 独立执行。外部必需检查若引用旧作业名，应核对合并后的名称。
- 以 GitHub 的作业注释区分执行机未接单和测试失败。合并减少排队次数，不能保证托管容量。执行中超时与调度失败分开处理，跳过、取消不能作为验收通过。

每次编辑必须改变制品摘要。任务缺失、重复、状态错误、旧值、回收失败均判失败。保存 feedback.json 和分轮日志。[分段结果与限制](./release-evidence/2026-12-18-rc-transport.md#b7-debug)。后续分别验证 Native 后端与链接成本、隔离 Linux 无 JDK 交付。

在相同命令上增加环境变量 `PAYMENT_RESTART=1`，由测试控制配置缓存开关。对同一份临时源码，先预热两条构建路径并实际请求一次，再轮换运行 checked、cached、direct 各五次。前两条校验五个任务均未执行，cached 还要命中配置缓存。direct 只在本轮私有目录内复启刚验证的二进制。三条路径计入 SHA-256 校验和首次正确响应，另存 restart.json。源码修改必须重新构建。

### 2026-12-24 本地复验

- 框架 c8e4457a 工作树，macOS ARM64。B1-01 基线 dc3ba3f0 的七个消费者，两例通过、五例精确匹配拒绝原因。18 个库的 ABI 清单检查通过，core、routing、http 的 checkKotlinAbi 通过。routing 新增两项静态 GET 重载，旧签名保留。未覆盖相邻正式版本二进制升级。
- B1-05 四个测试类 21 项通过，其中指定的 10 项必须各出现一次。取消与泄漏负例使用受控状态，实际释放用默认引擎断连验证。Backend CI 的 macOS ABI 作业已加入该步骤，报告路径为 build/source-compat/macosArm64/http.json。未推送前无本次远端结果。
- 框架 15 个 Native 模块与 KSP 共 1137 项，零失败、零跳过，PostgreSQL、Redis 必跑标记验证通过。B7 [五轮对照](./release-evidence/2026-12-18-rc-transport.md#b7-debug)区分增量构建和同一二进制直接重启。

### 2026-12-22 已推送基线复核

- [框架 ea848885 第三次运行](https://github.com/netonframework/neton/actions/runs/51032335910/attempts/3) 未通过。[Linux x64 KSP](https://github.com/netonframework/neton/actions/runs/51032335910/job/157590589145) 的 clean 阶段遇到 Maven Central 限流。macOS ARM64 Reference Release 和 Signed local candidate artifacts 没有获得托管执行机，发布汇总检查失败。独立检出该提交在本地复跑 ABI、MySQL、SQLite、源码兼容性、正式依赖基线及 Doc、HTTP、WebSocket。另一次全新检出连续构建两次 Reference Release，两轮运行各健康至少 60 秒，退出码 0，端口关闭、数据库连接归零。签名作业仍缺远端证据。
- [应用 fb5015d 第三次运行](https://github.com/neton-application/neton-application/actions/runs/51032348676/attempts/3) 的 outbox-postgres-contract 未获托管执行机。按锁在隔离副本本地执行 `:module-infra:postgresContractTest`，35 项完成，无失败或跳过，临时数据库残留 0。使用本机 PostgreSQL 17，CI 目标为 16。保留远端待验。
