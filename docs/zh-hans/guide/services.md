# 常驻服务与消息处理

> 1.2.0 开发版 · 出站查询与独立的可靠订阅见[支付交付示例](./typed-business.md)。

::: info 1.2.0 源码预览
先按[应用入口与自动装配](./application-entry.md)配置 KSP。以下示例来自开发分支，稳定版 1.1.2 尚不包含这些 Service API。
:::

调度策略、按服务限流和下游超时见[并发与背压](./concurrency.md)。

## 运行一个后台任务

Service 可以消费队列、维护定时循环或持有网络监听器。下例只需要 Core、KSP 和协程。进程收到停止信号后，挂起中的任务会响应取消。

```kotlin
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.first
import neton.application.Neton
import neton.core.annotations.Service
import neton.core.service.NetonService
import neton.core.service.ServiceContext

fun main() = Neton.run()

@Service("heartbeat")
class Heartbeat(private val context: ServiceContext) : NetonService {
    override suspend fun run() {
        while (true) {
            context.accepting.first { it }
            println("heartbeat ${context.generation}")
            delay(10_000)
        }
    }
}
```

`@Service` 省略名称时，类名移除末尾的 Service 后将首字母小写。应用可以同时启用多个服务。使用 `@Service("game", dependsOn = ["auth"], required = true)` 声明依赖。重名、依赖环、缺失或被禁用的依赖会阻止启动。

## 从启动到退出

| 时机 | 业务与框架的分工 |
|---|---|
| 构造 | KSP 注入共享对象及本代 ServiceContext。构造函数不打开需要清理的资源。 |
| `init()` | 准备资源。框架按依赖顺序启动，失败时回滚。 |
| `run()` | 等待该服务的所有工作，子任务放在受管作用域。默认进入 run 后满足启动条件。 |
| 绑定端口 | 需要显式就绪时注入 ServiceReadiness，在绑定成功后调用 `ready()`。先报告绑定完成，再等待全局准入。 |
| 接收工作 | `context.accepting` 是只读 StateFlow。依赖不可用时沿依赖链关闭，恢复后重新开放。自定义入口可调用 `requireAccepting()`。 |
| 停机 | 可选的 `DrainableService.beforeDrain()` 停止接收并解除阻塞。框架按反向依赖顺序取消并等待任务，再调用该代 `stop()`。部分初始化也要能清理。 |

服务组共享 30 秒协作式停机预算，其中最多 5 秒用于排空。忽略取消的任务可能延长等待，框架要在释放共享组件之前等服务任务结束。适配器负责网络写出、连接关闭和额外 Reactor 的退出。

## 重启与观察

将下列示例保存为 `config/service.conf`。服务名区分大小写。

```toml
[heartbeat]
enabled = true
startupTimeoutMs = 30000

[heartbeat.restart]
policy = "on-failure"
delayMs = 3000
maxDelayMs = 60000
maxAttempts = 5
resetAfterMs = 300000
```

- 默认 `never`。`on-failure` 针对失败，`always` 也覆盖正常返回。应用就绪后按指数退避，达到上限后保持固定间隔。稳定运行达到 resetAfterMs 后重置预算。
- 每次重启新建服务、作用域和代次，共享 Logic 及连接池继续复用。停机、取消、清理失败期间不重启。必需服务初次启动失败会回滚，恢复失败耗尽预算后应用退出。可选服务可单独失败。
- 从 `context.application.get<ServiceRegistry>().status` 读取状态、代次、重启次数和准入状态。通过 [DomainEventBus](./events.md) 观察每代一次的 `ServiceTerminated`。观察器不能决定重启。卡死检测、进程拉起和业务重放由应用或进程管理器负责。

## 从连接到 Logic

`连接 → 解码 → 拦截器 → Dispatcher → Handler → Logic → 编码回写`

`NetonContext` 属于应用。`ServiceContext` 属于一代服务，提供 application、name、generation、scope、logger、worker、execution 和 accepting。应用可按连接实现 `SessionContext<U>`，提供 service、id、可空的 user。认证策略和会话失效由应用控制，非网络服务可以直接传 ServiceContext。只向处理方法传上下文和业务消息。

```kotlin
import neton.core.annotations.Handler
import neton.core.annotations.Logic
import neton.core.messaging.MessageDispatcher
import neton.core.messaging.SessionContext

@Logic
class ReplyLogic {
    fun hello(name: String) = "Hello, $name"
}

@Handler
class GreetingHandler(private val logic: ReplyLogic) {
    fun hello(session: SessionContext<String>): String =
        session.user?.let(logic::hello) ?: "LOGIN_REQUIRED"

    fun ping() = "PONG"
}

class GreetingDispatcher(private val handler: GreetingHandler) :
    MessageDispatcher<SessionContext<String>, String, String> {
    override suspend fun dispatch(context: SessionContext<String>, message: String) =
        when (message) {
            "HELLO" -> handler.hello(context)
            "PING" -> handler.ping()
            else -> "UNKNOWN"
        }
}
```

向服务注入 GreetingHandler，在 init 中手动创建 GreetingDispatcher。`@Handler` 可包含多个普通或挂起方法，也可以实现 `MessageHandler<C, M, R>.handle`。共享对象由 KSP 按构造依赖顺序装配。禁止向共享对象直接注入会话、ServiceContext、ServiceReadiness 或服务实例。共享 Logic 要支持并发访问。HTTP Controller 和 Handler 可注入同一个 Logic。

## 调度、背压和超时

每代服务构建一次管道，多条连接共享容量。完整解码后调用 `pipeline.dispatch(session, message)`，把返回值交还给原来的连接协程。

```kotlin
import kotlin.time.Duration.Companion.seconds
import neton.core.messaging.*
import neton.core.service.ServiceContext
import neton.core.service.ServiceUnavailableException

fun pipeline(context: ServiceContext, dispatcher: GreetingDispatcher) =
    MessagePipeline(
        dispatcher, context.worker, maxInFlight = 16, queueCapacity = 16,
        policy = MessagePolicy(
            queueTimeout = 1.seconds,
            executionTimeout = 5.seconds,
            mapFailure = { error ->
                when (error) {
                    is MessageOverloadedException -> "BUSY"
                    is ServiceUnavailableException -> "UNAVAILABLE"
                    is MessageTimeoutException -> "TIMEOUT"
                    else -> throw error
                }
            },
        ),
    )
```

- `MessageInterceptor` 按声明顺序执行，允许认证、鉴权、限流或提前返回。继续处理时调用一次 next。框架不规定协议头、路由表或错误码。
- 默认 `WORKER` 在共享调度器上执行，`DIRECT` 保留调用方上下文，适合轻量处理。`execution.cpu` 默认复用 worker，可通过 NetonExecution 指定其他调度器。阻塞调用显式切换到 `execution.blocking`。并行度与在途数分别控制。
- 执行许可覆盖挂起过程。队列满立即拒绝，默认等待容量为零。排队和执行超时默认关闭。执行期限包含 Worker 调度。通过 MessageTimeoutException.phase 区分两个阶段。外层和业务内部的协程取消继续传播。超时不会回滚已完成的写入。
- 服务和会话上下文会自动检查准入。读取 `inFlight`、`queued` 获取瞬时值，`MessagePolicy.observe` 接收结果分类和总耗时。观察回调应快速返回。默认错误原样抛出，示例只转换已知异常。
- 同一连接按顺序等待处理，连接之间并发。使用 Codec 定义 TCP 帧边界。只把独立数据传给 Worker。流和可复用缓冲区留在所属 Reactor。主动发送可实现 `MessageSender<M>`，由适配器串行回写。

## 在服务中组合协议与分发

使用可选模块 `com.netonstream:neton-net`。双向协议只需实现一个 `Codec<I, O>`，包含 decode 和 encode。也可直接组合已有的 IO 编解码器。下面的行协议复用上面的 pipeline，在 Service.init 中调用一次 greetingEndpoint。

```kotlin
import neton.io.codec.LineCodec
import neton.net.Codec
import neton.net.MessageEndpoint
import neton.net.serve

fun greetingEndpoint(context: ServiceContext, handler: GreetingHandler) =
    MessageEndpoint(
        Codec(LineCodec),
        pipeline(context, GreetingDispatcher(handler)),
        maxFrameBytes = 4096,
    )
```

每条连接调用 `endpoint.serve(stream, session)` 顺序应答，连接所有者在 finally 关闭流。帧长上限包含分隔符。无状态 Codec 可共享，有状态协议传入 `::ConnectionCodec`，每条连接单独创建。多帧推送用 `endpoint.open(stream)` 取得连接，分别调用 receive、endpoint.dispatch 和 send。分发结果可以与出站消息类型不同。

### 从一行应答到业务路由

同一个 Codec 可以搭配不同的分发策略。将以下对象创建一次，连接回调只负责调用 serve。

```kotlin
import neton.io.codec.LineCodec
import neton.net.*

val lines = Codec(LineCodec)
val echo = lines.reply(maxFrameBytes = 4096) { it }
val chat = lines.endpoint(maxFrameBytes = 4096) { name: String, line ->
    "$name: $line"
}

// echo.serve(stream)
// chat.serve(stream, authenticatedName)
```

业务分发器可以是 lambda、MessageDispatcher 实例或共享 MessagePipeline。需要每条连接独立保存协议状态时使用 `MessageEndpoint(::ConnectionCodec, dispatcher)`。简单应答直接在连接协程执行，阻塞业务需显式调度。

`NetworkPolicy(maxPendingWrites = 8, maxPendingBytes = 32768)` 与 4096 字节帧上限组合时，每连接允许一笔正在写和七笔等待。availableWrites 是瞬时余额。额度不足会抛出 WriteRejectedException。等待时被取消只释放本笔预留，写流后失败应关闭连接。观察器在连接所属线程执行，WRITE_QUEUE 的成功计时仅统计发生竞争的等待。读写使用调用者的 WorkDeadline。

## 可运行示例

| 示例 | 可验证的行为 |
|---|---|
| [service-basic](https://github.com/netonframework/neton/tree/main/examples/service-basic) | 两个无 HTTP 服务按依赖启动，共享对象并正常退出 |
| [service-tcp](https://github.com/netonframework/neton/tree/main/examples/service-tcp) | 原始二进制回显、连接上限、端口冲突、停机重绑 |
| [service-http-tcp](https://github.com/netonframework/neton/tree/main/examples/service-http-tcp) | 两字节大端长度加 UTF-8 正文。HELLO 演示握手，SET 和 GET 共享状态，HTTP `GET /status` 读取相同值。可选 Redis 和 SQLite 夹具。 |
| [service-msgtrans](https://github.com/netonframework/neton/tree/main/examples/service-msgtrans) | 独立 msgtrans 库、双 Reactor、请求关联和慢连接背压。示例本身不发布 Maven 包。 |

HELLO 允许任意客户端成为 guest，仅供演示。真实应用应接入凭证验证、授权和过期处理。[运行回环测试](./application-entry.md#从源码运行)时无需外部数据库。
