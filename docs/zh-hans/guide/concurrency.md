# 并发与背压

::: info 1.2.0 源码预览
适用于默认 NetonStream HTTP 引擎与 Core 的 [Service 消息管道](./services.md)。第三方适配器需要显式接入相同的调度和准入规则。
:::

## 先选择执行位置

普通 HTTP 和消息业务默认在 Worker 上运行。Service 的构造、初始化、`run`、子协程、排空回调和 `stop` 都使用该服务的 Worker。监督器在应用事件循环上维护依赖、代次和重启。监听器、读写、升级交接与可复用缓冲区由所属 Reactor 管理。

| MessageExecution | 适用范围 |
|---|---|
| `WORKER` | 常规逻辑。默认共享 `Dispatchers.Default`。 |
| `DIRECT` | 极短的非阻塞操作。HTTP 在连接线程直接开始，挂起后可能切换线程。 |
| `CPU` | 计算任务。默认复用 Worker，可显式限制并行度。 |
| `BLOCKING` | 同步阻塞 API。默认使用 `Dispatchers.IO.limitedParallelism(16)`。 |

业务可以用 `context.execution.run(MessageExecution.BLOCKING) { … }` 只切换阻塞部分。长计算主动调用 `ensureActive()` 或 `yield()`。协程取消不能强制中断外部阻塞调用，还要设置驱动超时。同步运行整个 Reactor 需要独立且有关闭责任人的线程。

## 配置并发

已有控制器或服务时，可以在[应用入口](./application-entry.md)绑定策略。以下数值仅用于演示。保留默认设置时，应用和服务都没有额外的总量上限，连接与消息管道原有的限制继续生效。

```kotlin
import kotlinx.coroutines.Dispatchers
import neton.application.Neton
import neton.core.messaging.MessageExecution
import neton.core.service.*

fun main(args: Array<String>) = Neton.run(args) {
    bind(NetonExecution::class, NetonExecution(
        worker = Dispatchers.Default,
        cpu = Dispatchers.Default.limitedParallelism(4),
    ))
    bind(ConcurrencyPolicy::class, ConcurrencyPolicy(
        http = MessageExecution.WORKER,
        application = WorkBudget("application", 256),
    ))
}
```

```toml
# config/service.conf
[game]
parallelism = 4
maxInFlight = 64
```

- `parallelism` 限制同时运行的 Worker 任务。它不预留 CPU 核心。自定义 CPU 和阻塞调度器独立配置，提供方负责回收专用线程。
- `maxInFlight` 统计该服务中携带 `ServiceContext` 或 `SessionContext` 的管道调用，包含已取得执行许可、等待调度和挂起中的任务。创建管道时传入 `context.worker`。它不限制任意手写的 `launch`。
- 每条管道保留自己的 `maxInFlight` 和 `queueCapacity`。只有管道排队。拿到执行许可后先尝试应用预算，再尝试服务预算。任一层满时立即拒绝。应用预算还覆盖普通 HTTP 处理器，不覆盖原始 socket、升级握手或任意后台任务。
- 通过 `ServiceRegistry.budget("game")` 和 `WorkBudget.snapshot()` 查看在途、累计准入、拒绝和拒绝率。通过 `pipeline.queued` 读取瞬时等待数。把 `MessageCounters()` 传给 `MessagePolicy.observe` 可统计原始结果。要记录分位数，在回调中采样 `queueWait`、`dispatchWait` 和 `elapsed`。没有到达的阶段可能为 null。HTTP 可配置 `observeHttpDispatch`。观察器必须快速返回。

## 为下游留出余量

给访问同一资源的调用共享一份预算，避免请求在多个队列中等待。以下示例限制单个 Logic 实例的所有读取。用 `WorkDeadline.remainingOrNull()` 给驱动设置剩余超时。子调用只能缩短已有的 Neton 期限。

```kotlin
import neton.core.annotations.Logic
import neton.core.service.WorkBudget
import neton.core.service.WorkDeadline
import kotlin.time.Duration.Companion.milliseconds

@Logic
class ProfileLogic {
    private val reads = WorkBudget("profiles", 8)

    suspend fun <T> read(query: suspend () -> T): T =
        reads.run {
            WorkDeadline.within(250.milliseconds) { query() }
        }
}
```

预算耗尽时抛出 `CapacityExceeded`。默认 HTTP 在响应提交前返回 503，消息管道将其转换为 `MessageOverloadedException`，业务可映射为 `BUSY`。超时和取消不会撤销已提交的写入。资源预算需按数据库连接池、事务和其他入口的实际占用配置，避免在同一调用链重复申请同一预算。

## 共享状态与退出

- Controller、Handler、Logic 可以同时收到多个请求。优先使用无状态 Logic。数据库复合写入使用事务、唯一约束或版本校验。内存可变状态明确唯一所有者或按键分区加锁。跨实例一致性需要持久层保证。
- 同一连接顺序调用 dispatch 只保证该连接的顺序。多连接、HTTP 和定时任务对同一玩家的操作仍需业务层协调。不要持有全局锁等待远端 I/O。
- 停机时先关闭准入，等待在途任务。实例退出时，旧代未完成的调用收到取消，框架等待其清理后再停止实例和重启。协程要响应取消。不要把连接或旧代 ServiceContext 存进单例。
- 同进程只允许一个应用运行周期。并发执行[独立命令](./commands.md)返回 1，帮助与版本仍可读取。运行中的服务直接复用 Logic。

[混合负载示例](https://github.com/netonframework/neton/tree/main/examples/service-http-tcp)使用 48 个 TCP 客户端和 4 个 HTTP 客户端。启用存储后，HTTP 直读 SQLite，TCP 通过共享 Logic 读取 Redis。脚本统计拒绝数和成功请求延迟，并检查压力解除后的恢复。
