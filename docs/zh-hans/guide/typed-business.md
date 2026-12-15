# 支付交付，从查询到可靠订阅

这是 1.2.0 开发分支示例。假设 IM 已返回消息 ID。支付服务要记录红包或转账的通知状态，历史服务要保存明细并更新统计。遇到超时，先查询已有状态，避免再发一张卡片。

按[应用入口](./application-entry.md)启用 KSP 和序列化。下列片段省略导入和基础设施，完整的[双库验收工程](https://github.com/neton-application/neton-application/tree/c5643b1abaaab6c3f78aa37b4a75cbd033e28ac5/tests/typed)包含 API 模块、启动代码、数据库准备与失败断言。

## 先选调用边界

| 需求 | 入口 | 谁负责调用 |
| --- | --- | --- |
| 本地读取支付状态 | 直接注入 Logic | 当前协程 |
| 远程查询 | 普通 Kotlin 客户端 | 共享 ServiceEndpoint |
| HTTP 请求 | @Controller 与 @Get、@Post | HTTP 路由 |
| Net 协议消息 | @Service 内的 @Handler | 显式 MessageDispatcher |
| 同一应用的模块通知 | [领域事件](./events.md) | DomainEventBus |
| 跨库历史、统计 | @Event 与类级 @EventHandler | Outbox 投递，Inbox 事务执行 |

## 实例变更无需改业务方法

```kotlin
class Payment(private val http: ServiceEndpoint) {
    suspend fun lookup(kind: String, id: Int): String? =
        http.get("/lookup/${ServiceEndpoint.segment(kind)}", listOf("id" to id.toString()))
    suspend fun status(event: Delivered): List<DeliveryStatus> = http.post("/status", event)
}

// Neton.run
serviceClients {
    val endpoint = service("payment", "https://payment.internal")
    bind(Payment(endpoint))
}
```

应用只定义一次逻辑服务，复用连接和并发预算，停机时关闭客户端。默认用 DNS，也可传入静态地址或 Consul 适配的地址源。部署方负责可信 origin、地址策略和请求身份。发现只解决去哪调用，服务端仍要验证权限。

可空响应把 404 映射为 null。超时、其他 HTTP 错误、响应解码失败要分别处理。POST 只尝试一次，结果不明时用业务键查状态。GET 默认也只尝试一次，按需要在总预算内配置重试。

## 一次操作固定一版策略

```kotlin
@Config("delivery") @Serializable
data class DeliveryPolicy(val retentionSeconds: Long)

@Config("window") @Serializable
data class Window(val acceptSeconds: Long)

// Neton.run
configs(DeliveryPolicySpec, WindowSpec) {
    val accept = it.get<Window>().acceptSeconds
    val retain = it.get<DeliveryPolicy>().retentionSeconds
    require(accept in 1L..retain && retain <= 2592000L)
}
```

KSP 根据只读标量属性生成 Spec。本地从 delivery.conf 和 window.conf 加载。在同一个启动块添加 `externalConfig(source, setOf("delivery.conf", "window.conf"), 100, 100) {}` 可用外部发布源，示例轮询与重试间隔仅供测试。两份文件一起解码校验，首版无效阻止启动，后续坏版本保留上一版，冷变更等待重启。

单项策略在 @Logic 构造函数注入 `ConfigRef<DeliveryPolicy>`，通过 `current()` 读取。组合决策用一次 `val pinned = registry.snapshot()`，registry 为 ConfigRegistry。连续两次 current 调用之间可能发生发布。用 pinned 构造本次路由，已有事件继续按首次提交的期限投递。

## 用一个事务确认业务事实

```kotlin
@Event("payment.delivered", 1) @Serializable
data class Delivered(val kind: String, val id: Long, val messageId: String)

val targets = listOf(
    OutboxFanOutTarget("history.record", "history"),
    OutboxFanOutTarget("history.count", "history")
)
val events = DurableEvents(db, scope, writer, EventRoute(DeliveredEvent, targets,
    pinned.get<Window>().acceptSeconds, pinned.get<DeliveryPolicy>().retentionSeconds))

db.transaction(events) {
    // 在此使用当前 DbContext，按原状态条件更新通知并检查影响行数
    events.publish(receipt.kind + "-" + receipt.id, receipt)
}
```

示例假定每笔业务只有一次交付事实，receipt 为 Delivered。若允许多次交付，键还须包含持久化的交付序号。预先安装 PostgreSQL Durable 表，配置可信作用域和有写入权的 writer。KSP 生成 DeliveredEvent。任一步抛错都应让事务回滚，提交前返回的操作 ID 不能作成功回执。重试前先核对业务行，发布去重无法撤销已经重复执行的业务 SQL。

## 每个订阅只承担一个职责

```kotlin
@Event("payment.delivery.checked", 1) @Serializable
data class DeliveryChecked(val id: Long)

@EventHandler("history.record")
class DeliveryHistory(private val store: HistoryStore) {
    suspend fun record(db: DbContext, event: Delivered) = store.insert(db, event)
    suspend fun checked(db: DbContext, event: DeliveryChecked) {
        db.execute("INSERT INTO delivery_checks VALUES (:id)", mapOf("id" to event.id))
    }
}
```

history 是目的地，history.record 是稳定订阅 ID。另一个类 history.count 只接收 Delivered。核对事件单独配置 `EventRoute(DeliveryCheckedEvent, targets.take(1))`。新增处理方法不会自动扩大路由。重命名类或方法保留 ID，事件名与版本决定解码类型。旧方法级订阅按原 ID 拆类，保留订阅版本。公开或 internal 方法须为 suspend、返回 Unit，辅助方法用 private。

接收端启动前创建 `val handlers = EventHandlers(scope, "history")`，在启动块中 `bind(EventHandlers::class, handlers)`。初始化器通过构造注入装配并注册方法引用。初始化后用 `handlers.transport(OutboxEventReceiver(targetDb))` 固化订阅。示例在进程内连接两库。跨进程入口还须先认证授权。发送方显式在受控协程运行 `OutboxDispatcher(db, writer, transport, concurrency = 2).run()`，停机时取消并等待结束。

## 故障时如何判断

| 现象 | 处理 |
| --- | --- |
| 历史成功、统计失败 | 统计事务回滚后独立重试。已提交的历史重投复用 Inbox 回执 |
| 同键载荷冲突或收到未知版本 | 停止盲重试，核对原始业务事实和接收方部署版本 |
| 路由增加目标 | 旧操作沿用原计划。历史补投单独安排、审计 |
| 容量不足 | 分开核对活跃载荷与累计提交身份。仅压缩已确认且过期的载荷 |

单目标占一个身份，扇出支持 2 至 16 个目标，按目标计费。默认模式下，空库只写双目标事件时，2048 笔即可耗尽 4096 个永久身份。maxActive 控制未压缩记录，压缩不会释放永久身份。禁止清表绕过。

### 需要长期发布时

独立 EVENT 库可在停写后按 V079、V084 顺序启用可复用槽位。支付代码和业务键不变。运行 OutboxRetention.run 后，框架先压缩载荷，再按完整调用组退役。历史和统计都成功且超过保留期后，两个槽位才可重新使用。旧请求仍会被识别。

手动维护先调用 `compactAcknowledged(64)`，再调用 `retireAcknowledged(32)`。第二个参数上限按调用组计算，返回值是释放的目标槽位数。定期执行 `SELECT * FROM nd_event_capacity`，观察 occupied 与 available 合计是否为 4096。已压缩但仍占位时检查同组成员和人工恢复记录。升级和迁库需要停写、外部封存证据及新写入代际。混合结果计划、Saga 或 continuation 的库继续沿用原模式。永久身份仍会占用磁盘。

验收用真实 HTTP 和两个 PostgreSQL 数据库，使用静态发现、内存配置和模拟 IM 回执。Inbox 只保证同事务的本地效果。真实发卡、扣款仍需对方支持幂等，跨步骤补偿需显式设计 Saga。
