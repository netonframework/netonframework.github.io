# 1.2.0 类型化业务协作架构

本契约接续 [BC 技术验证](typed-business-contracts.md)。BC 生成类名与临时工厂不冻结。目标是业务只依赖 Kotlin 类型，部署显式提供可信资源，KSP 生成静态调用，无反射扫描、自动开事务或隐式跨网重试。

[支付交付使用指南](../guide/typed-business.md) 对应 [框架 a7a90315](https://github.com/netonframework/neton/commit/a7a903153a81a6d7ab13d5f1b82c869fee005b17)、[应用双库验收 c5643b1](https://github.com/neton-application/neton-application/tree/c5643b1abaaab6c3f78aa37b4a75cbd033e28ac5/tests/typed)。BC 草案中的声明式客户端改为普通 Kotlin 类，方法级订阅改为类级。已有协议只迁移装配方式。

## P0

| 项 | 契约 | 验收 |
| --- | --- | --- |
| AR-01 | 模块只承担自身能力，core 无 HTTP、Durable 实现依赖。命令、后台服务、领域事件和集成事件保持独立 | 不启用时没有客户端池、轮询和投递 worker |
| AR-02 | @Logic 构造参数在初始化阶段解析，配置按实际 T 查找，客户端允许显式替身 | 缺绑定拒绝启动，两个配置类型互不覆盖 |
| AR-03 | 应用按服务名共享地址发现、连接池、并发预算和关闭责任 | 缺服务、重复定义、超时和 HTTP 错误可区分 |
| AR-04 | GET、POST、路径段、Query、JSON Body、标量、列表和可空响应。身份由可信侧提供 | 字符串路径段单独编码，404 仅可空返回缺失，写请求不重试 |
| AR-05 | @Config 声明只读数据，ConfigRef 直接注入，本地和外部配置共用映射 | current 只读已校验值 |
| AR-06 | 所有引用在候选发布前完成解码与联合校验 | 错版不发布，跨类型快照固定同一 release |
| AR-07 | @Event 在契约模块冻结名称和正整数版本，生产者不引用处理函数 | 重命名处理方法不改变协议 |
| AR-08 | 使用显式业务事务，发布只传稳定键和事件，期限由部署策略提供 | 事务外拒绝，业务和事件一起回滚 |
| AR-09 | 类级 @EventHandler 独立装配，以稳定订阅 ID 和参数事件契约分发，使用 Inbox 的 DbContext | 错版、未知目标、重复绑定拒绝，重投复用回执 |
| AR-10 | 首次提交冻结目标和期限，重投核对原摘要。容量满拒绝并回滚。只回收已确认过期载荷，保留去重身份 | 验证并发重试、冲突、满载与安全压缩。独立事件库的槽位复用、迁移与恢复见 [AR-10](ar-10.md) |
| AR-11 | 应用独立验收，真实支付模型、SQL、查询代码与多模块 Native 消费者 | 两库验证支付通知、投递和 HTTP 查询，不切换生产锁 |

## P1

| 项 | 验收 |
| --- | --- |
| AR-12 | 关联调用结果、配置发布版本、订阅积压和恢复诊断，避免记录凭据和业务载荷 |
| AR-13 | 比较相同候选 Release 的二进制体积、Native 编译时间、吞吐、P99 和稳态内存 |
| AR-14 | macOS、Linux、Windows 按实际支持的驱动和传输分别验证生成、链接、启动和退出 |

## 业务 API 和装配

### 出站 HTTP 只使用普通 Kotlin 类

服务发现、地址策略、超时、准入和重试属于共享调用层。服务端和调用端同进程时优先直接注入业务接口。存在独立网络边界时才创建客户端。已有 PrivChat SDK 等保留其协议语义，不叠加两层重试。

```kotlin
class Payment(private val http: ServiceEndpoint) {
    suspend fun transfer(id: Long): DeliveryStatus = http.get("/transfer/$id")
    suspend fun status(event: Delivered): List<DeliveryStatus> = http.post("/status", event)
    suspend fun lookup(kind: String, id: Int): String? =
        http.get("/lookup/${ServiceEndpoint.segment(kind)}", listOf("id" to id.toString()))
}

// Neton.run 的应用装配
serviceClients {
    val endpoint = service("payment", "https://payment.internal")
    bind(Payment(endpoint))
}
```

service 默认使用 DNS，可传 staticServiceAddresses 或 Consul 适配的 ServiceAddressSource。可信 origin 和地址放行策略由部署提供。每个逻辑服务只定义一次，组件拥有客户端并在停止时关闭。可选 identity 函数按请求提供 Authorization，不自动复制入站请求头。字符串路径参数调用 ServiceEndpoint.segment，Query 以键值列表传入。POST 只尝试一次。声明可空结果时 404 映射为 null，其余非成功状态保留 HttpClientError.Http 状态码，响应解码失败为 ServiceResponseInvalid。

出站调用由业务方法直接表达。Kotlin 根据返回类型选择序列化器，不解析路径模板，不生成远程接口实现。路径、查询和响应协议通过真实 HTTP 契约测试校验。业务层依赖普通构造参数，需要替身时可由应用自行定义接口并注入实现。

Rust 设计参考包括 [reqwest 连接池复用](https://docs.rs/reqwest/latest/reqwest/struct.Client.html)、[Octocrab 的普通仓库方法](https://docs.rs/octocrab/latest/src/octocrab/api/repos.rs.html#226-229)、[Tower Service](https://docs.rs/tower/latest/tower/trait.Service.html)。[tarpc 的宏](https://docs.rs/tarpc/latest/tarpc/attr.service.html) 和 [tonic 生成客户端](https://docs.rs/tonic/latest/tonic/client/index.html) 适合共同契约驱动的 RPC。不同模式的性能不可直接外推。

### 注解边界

| 入口 | 业务声明 | 框架提供 |
| --- | --- | --- |
| 出站 HTTP | 普通类与 suspend 方法 | 共享端点，Kotlin 类型推断，统一资源关闭 |
| 入站 HTTP | @Controller 与 @Get、@Post 等方法注解 | 路由表和请求分派 |
| 可靠事件 | 独立 @EventHandler 类的事件方法 | KSP 生成函数引用并注册，Inbox 负责本地事务和回执 |
| 事件契约 | @Event | 跨模块稳定的协议名与版本 |
| 类型化配置 | @Config | 配置模块与数据类型绑定、不可变字段检查、生成 ConfigSpec |

### 配置按类型读取

```kotlin
@Config("delivery") @Serializable
data class DeliveryPolicy(val retentionSeconds: Long)

@Config("window") @Serializable
data class Window(val acceptSeconds: Long)

// 在 Neton.run 中注册。省略 externalConfig 则使用本地 ConfigLoader。
configs(DeliveryPolicySpec, WindowSpec) {
    require(it.get<DeliveryPolicy>().retentionSeconds >= it.get<Window>().acceptSeconds)
}
```

使用生成的应用入口 neton.application.Neton 或已配置的模块初始化器。@Logic 构造函数直接声明 ConfigRef<DeliveryPolicy> 并调用 current()。snapshot() 同时读版本和值。多个配置共用一次 ConfigRegistry.snapshot()，从同一候选快照按类型读取。校验完成后发布，失败不部分替换。配置声明保持标量 val 限制。外部组的冷更新仍走 pending_restart。

### 事件和订阅分离

一个订阅代表一种可独立重试的业务职责。记录历史和累加积分应分成两个订阅。记录已交付和记录已撤销如果写入同一历史视图，则可使用同一个订阅的两个方法。

```kotlin
@Event("payment.delivered", 1) @Serializable
data class Delivered(val id: Long)

@Event("payment.reversed", 1) @Serializable
data class Reversed(val id: Long)

@EventHandler("history.record")
class History(private val store: HistoryStore) {
    suspend fun record(db: DbContext, event: Delivered) {
        store.record(db, event.id)
    }

    suspend fun reverse(db: DbContext, event: Reversed) {
        store.reverse(db, event.id)
    }
}
```

- Net 的 @Handler 由 MessageDispatcher 显式调用。可靠事件使用独立的 @EventHandler 类。两者共用构造注入与依赖排序，不可混标，事件类无需 @Logic、@Service、@Controller 或 Net 环境。
- 一个类声明一个显式稳定订阅 ID，直接作为现有 targetId。ID 匹配 `[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}`。类名、包名、方法名和声明顺序不参与协议。区别于订阅版本和事件 schema 版本，换 ID 表示新的投递目标。已有订阅迁移时原样保留 ID，原来不同 ID 的方法拆到不同类。
- KSP 读取本类直接声明的公开或 internal 处理方法，签名为 suspend (DbContext, T) -> Unit，T 是非空 @Event 类型。辅助方法设为 private。每个订阅内每对事件名与版本只能出现一次。空类、冲突角色、错误签名、同模块订阅 ID 重复均拒绝编译。跨模块 ID 或协议类型冲突在装配时拒绝。
- 编译期生成的初始化器在应用启动时绑定共享实例并注册整组函数引用。投递时按 targetId、事件名和 schema 版本确定唯一方法，先核对可信作用域、目的地、订阅版本及摘要，再在 Inbox 事务中解码和执行。错误类型不回退到其他方法。多个订阅消费同一类型时，生产者仍须显式配置 FanOut 目标。事件方法须支持并发，事务上下文仅在调用时传入，提交后才能确认。

生产者装配 DurableEvents(db, scope, writer, EventRoute(DeliveredEvent, targets))。业务使用 `db.transaction(events) { events.publish(key, event) }`，在同一事务内完成业务写入。返回值仅为待提交的操作身份。业务本身仍需幂等。消费者在模块初始化前绑定 EventHandlers(scope, destination)，初始化后调用 transport(OutboxEventReceiver(db)) 固化订阅。远程入口须先认证和授权。消费函数使用传入的 Inbox 事务，只做本地写入。原 DomainEventBus、卡片通知和 Saga 无隐式桥接。

从方法级声明迁移时，先将每个旧订阅 ID 原样放到对应的类上，移除方法注解及类上多余的角色注解。保留部署端 targetId、subscriptionVersion、事件名与 schema 版本，重新生成初始化器。旧消息继续按原目标投递，框架不会自动重写已持久化的路由。新增事件类型仍须在发送端的 EventRoute 中显式指向该目标。

要求 PostgreSQL Keyed Outbox、V026 压缩及 V029 FanOut 等依赖。单目标使用 DurableClient，2 至 16 个目标使用原子 FanOut，每个目标一个独立身份。订阅名是 targetId。重试相同 scope/key 读取已持久化计划，再校验摘要，拓扑或时限变化不扩大发布。新增目标需要显式历史回放。新提交按数据库时钟计算接受和保留期限，最长 30 天。

可配置 maxActive 限制本写入器在库内看到的未压缩记录数。仅由 OutboxRetention.compactAcknowledged 回收已确认且过期的载荷，保留原回执与提交身份。默认模式永久身份上限每库 4096，禁止删除键或自动换库绕过。可选 [V084](ar-10.md) 将此上限限定到未退役目标，永久身份仍保留。高频生产事件接入保持待验。

## 2026-12-15 本地证据

macOS ARM64，框架基线 10c20f15 加工作区。KSP 86、Core 137、HTTP 351、Durable 10 共 584 项无失败、无跳过。真实 PostgreSQL 回归 durable_keyed_outbox.py 与 durable_dc30_http_fanout.py 分别记录 13、20 条 PASS。应用独立验收使用真实 Native HTTP、两个数据库及支付查询代码，静态回环发现、内存配置源和模拟 IM 回执。未切换生产应用锁，未验证真实 IM、Consul 和跨平台发布。

移除声明式客户端后的同日复验通过。清理应用和 API 两个模块的构建产物后重新运行 tests/typed/check.sh。API 模块仅生成 DeliveryPolicyConfig.kt、WindowConfig.kt、DeliveredEvent.kt。应用模块自动注册 history.record 和 history.count。普通客户端完成 Query、可空 404、POST 列表响应和支付状态查询。KSP 负例验证无归属方法、错误签名与重复订阅均阻断编译。四组回归再次通过 584 项。

### AR-09 类级订阅复验

2026-12-15 在同一基线重新运行 KSP 88、Core 137、HTTP 351、Durable 12，共 588 项通过，零失败、零跳过。独立 KSP 编译验证无其他组件的订阅者、同名重载、两个 schema 版本、非法角色及重复路由。运行时测试验证整组注册、跨模块身份及类型冲突。service-http-tcp 的回环 smoke 通过，Net 仍由 Dispatcher 显式调用 @Handler。

清理 neton-application/tests/typed 两个模块的构建目录后重新编译并运行。两个独立 PostgreSQL 数据库中，history.record 消费 Delivered 与 DeliveryChecked，history.count 仅消费 Delivered。原有两个订阅 ID 保持不变。四次支付交付与一次核对事件均确认，错误目标契约被拒绝，消费失败回滚，重复投递复用回执。另行验证容量与过期压缩。该测试未执行生产数据库升级或生产消息回放。

## 容量核算与故障判定

下方 SQL 仅适用于默认模式。V084 使用 [nd_event_capacity](ar-10.md) 查看槽位。按库汇总所有作用域和写入方。双目标首次提交增加两条 nd_submission，同键同内容的有效重试沿用原计划。改变目标配置不会自动补发，改变载荷可能触发 SubmissionConflict。过期身份不能重新注册。外层业务事务必须传播拒绝或冲突，避免出现通知已更新而未入队。

```sql
SELECT count(*) AS identities,
       count(*) FILTER (WHERE NOT details_compacted) AS active,
       count(*) FILTER (WHERE details_compacted) AS compacted,
       4096 - count(*) AS remaining_identities
FROM nd_submission;
```

该查询用于观察提交身份，不能承诺下一笔一定可写。还需检查写入权、截止时间、预留、并发占用和目标数。启用 V079 时，每个提交还受 nd_submission_slot 双向引用约束。导入须在目的库重新分配本地槽位。maxActive 在 DurableEvents 首次提交时按库统计，其他写入路径不因此自动受同一软限额约束。

OutboxRetention 仅在保留期结束、状态 HANDED_OFF、有回执、无冲突且完整性检查通过后压缩明细。它可以分批处理扇出成员，仍需验证同组证据。压缩后应观察 active 下降、identities 不变。磁盘空闲、队列无积压和永久槽位可用是三件独立的事。

| 待验项 | 最低证据 |
| --- | --- |
| AR-12 | 以操作 ID、目标 ID、配置版本关联调用与回执。故障注入后可区分发现失败、配置拒绝和订阅积压，不输出凭据或业务载荷 |
| AR-13 | 固定同一 Release、驱动、目标数与负载，比较启用前后的编译时间、产物、吞吐、P99、稳定内存和停机回收 |
| AR-14 | 按目标平台逐项记录编译、链接与真实运行结果。仅有 KSP 或 ABI 通过不能证明原生端到端链路 |

### 支付通知的诊断与原生退出

配置拒绝时记录仍在服务的版本。新版本上线后，空发现与恢复按逻辑服务名关联。操作开始时固定的策略版本必须单独保留，避免把新配置误报为在途操作的策略。多订阅按 fanout_invocation_id 找到发布组，再以 target_id、operation_id 跟踪各条 READY 到 HANDED_OFF。交接完成仅说明收到下游回执，业务结果另查接收投影和支付状态。

[支付样本](./release-evidence/2026-12-19-phase1.md)对诊断字段采用白名单。业务载荷、授权头、数据库连接串和原始配置不得进入该流。生产接入可复用已有日志设施，无需新增注解。各平台独立执行生成、编译、链接、启动、请求和退出。清理前观察正常退出码、监听关闭和数据库连接归零，超时强杀按失败处理。

## AR-13 装配成本

[本机支付 Release 对照](./release-evidence/2026-12-18-rc-transport.md)已完成。构建时间含链接，分阶段计时归 B7。 事件发布与恢复另由支付集成测试验证。
