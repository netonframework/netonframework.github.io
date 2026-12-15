# Services and message handling

> 1.2.0 preview · For outbound calls and independent Durable subscriptions see [Payment delivery](./typed-business.md).

::: info 1.2.0 source preview
Set up KSP using [Application entry and automatic setup](./application-entry.md). The following APIs are available on the development branch. Stable 1.1.2 predates Service support.
:::

For service limits, scheduling and downstream timeouts see [Concurrency and backpressure](./concurrency.md).

## Run a background task

A service can consume a queue, run a periodic loop or own a listener. This example uses Core, KSP and coroutines. The suspended task responds to cancellation on shutdown.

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

If you omit the service name, KSP removes the trailing Service from the class name and lowercases the first letter. Run several services in one application. Declare dependencies with `@Service("game", dependsOn = ["auth"], required = true)`. Duplicate names, cycles, missing dependencies and disabled prerequisites fail startup.

## Lifecycle

| Phase | Responsibility |
|---|---|
| Construction | KSP injects shared components and the current ServiceContext. Avoid acquiring resources in constructors. |
| `init()` | Prepare resources. Startup follows dependency order and rolls back on failure. |
| `run()` | Stay suspended until the service finishes. Own child tasks through structured concurrency. By default, entering run satisfies startup. |
| Binding | Inject ServiceReadiness for explicit readiness. Call `ready()` after a successful bind, before waiting for global admission. |
| Admission | `context.accepting` is a read-only StateFlow. Dependency outages close admission transitively. Recovery reopens it. Custom entry points can call `requireAccepting()`. |
| Shutdown | The optional `DrainableService.beforeDrain()` stops intake and unblocks pending operations. The supervisor cancels and joins tasks in reverse dependency order. `stop()` must also tolerate partial initialization. |

The service group shares a cooperative 30-second budget, including up to five seconds for draining. Tasks that ignore cancellation can extend the wait. Shared components remain available while supervised tasks finish. Adapters own pending writes, connection cleanup and additional reactor threads.

## Restart and observation

Save this example as `config/service.conf`. Service names are case sensitive.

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

- The default policy is `never`. Use `on-failure` for failures or `always` to include normal returns. After application readiness, retries use capped exponential backoff. A stable run of resetAfterMs resets the budget.
- Each restart creates a new generation, instance and scope. Shared logic and pools remain in place. Shutdown, cancellation and incomplete cleanup prevent restarts. A required startup failure triggers rollback. An unrecoverable required failure stops the application. Optional failures can remain isolated.
- Read `context.application.get<ServiceRegistry>().status` for state, generation, restart count and admission. Observe one `ServiceTerminated` per generation through the [domain event bus](./events.md). Observers do not decide recovery. Hang detection, process supervision and business replay are outside this loop.

## From a connection to shared logic

`Connection → decoder → interceptors → dispatcher → handler → logic → encoded reply`

NetonContext belongs to the application. ServiceContext belongs to a generation and supplies application, name, generation, scope, logger, worker, execution and accepting. An application can implement `SessionContext<U>` per connection with service, id and nullable user. The application owns authentication and session expiry. Headless consumers can pass ServiceContext directly. Handlers take a context and the application message.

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

Inject GreetingHandler into the service and construct GreetingDispatcher in init. An `@Handler` class may group regular or suspending methods, or implement `MessageHandler<C, M, R>.handle`. KSP orders shared objects by constructor dependency. Shared constructors cannot inject a session, ServiceContext, ServiceReadiness or service instance directly. Use thread-safe shared logic so HTTP controllers and handlers can use the same instance.

## Scheduling, backpressure and timeouts

Create one pipeline per service generation to share capacity across connections. After decoding a complete frame, call `pipeline.dispatch(session, message)` and return the result to the connection coroutine.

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

- `MessageInterceptor` runs in declaration order. Interceptors can authenticate, authorize, limit requests or return early. Invoke next once when proceeding. The application defines routing, headers and error codes.
- `WORKER` is the default. `DIRECT` stays in the caller's context for lightweight work. `execution.cpu` shares the worker by default. Supply a different dispatcher through NetonExecution if needed. Move blocking calls explicitly to `execution.blocking`. Parallelism and in-flight capacity are separate limits.
- Suspended calls retain their permit. A full queue rejects immediately. The default waiting capacity is zero. Queue and execution timeouts are off by default. Execution includes worker dispatch. Inspect MessageTimeoutException.phase to distinguish the stages. Parent and nested coroutine cancellation propagate. Timeouts cannot undo committed writes.
- The pipeline checks admission automatically for service and session contexts. Read `inFlight` and `queued` for approximate gauges. `MessagePolicy.observe` reports the original outcome and elapsed time. Keep callbacks short. Exceptions propagate unless explicitly mapped.
- Dispatch sequentially per connection and concurrently across connections. Use a Codec to define TCP frame boundaries. Transfer detached messages to workers. Keep streams and pooled buffers on their owning reactor. An optional `MessageSender<M>` implementation must serialize writes there.

## Wire a protocol into a service

Add the optional `com.netonstream:neton-net` module. Implement decode and encode on one `Codec<I, O>` or adapt existing IO codecs. This line protocol uses the pipeline above. Call greetingEndpoint once in Service.init.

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

Call `endpoint.serve(stream, session)` per connection for sequential replies. The owner closes the stream in finally. The frame limit includes delimiters. Share stateless codecs or pass `::ConnectionCodec` for per-connection state. For push protocols use `endpoint.open(stream)` and call receive, endpoint.dispatch and send separately. Dispatch results can differ from outbound messages.

### From a simple reply to typed routing

Reuse one stateless codec with different dispatchers. Build the endpoints once, then call serve from each connection callback.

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

A dispatcher can be a lambda, a MessageDispatcher instance or a shared MessagePipeline. Use `MessageEndpoint(::ConnectionCodec, dispatcher)` for stateful protocols. Simple replies run on the connection coroutine. Move blocking work to a suitable dispatcher.

With a 4096-byte frame cap, `NetworkPolicy(maxPendingWrites = 8, maxPendingBytes = 32768)` allows one active writer and seven waiters per connection. availableWrites is a snapshot. Excess sends throw WriteRejectedException. Cancelling a waiter releases its reservation. Close the connection on a write failure. Observers run on the stream owner. Successful WRITE_QUEUE timings cover contended writes only. Reads and writes honor the caller’s WorkDeadline.

## Runnable examples

| Example | What it verifies |
|---|---|
| [service-basic](https://github.com/netonframework/neton/tree/main/examples/service-basic) | Two headless services start in order, share state and exit. |
| [service-tcp](https://github.com/netonframework/neton/tree/main/examples/service-tcp) | Binary echo, connection limits, bind conflicts, shutdown and rebinding. |
| [service-http-tcp](https://github.com/netonframework/neton/tree/main/examples/service-http-tcp) | A two-byte big-endian length and UTF-8 payload. HELLO establishes a demo identity. GET, SET and HTTP `GET /status` share state. Optional Redis and SQLite fixture. |
| [service-msgtrans](https://github.com/netonframework/neton/tree/main/examples/service-msgtrans) | The independent msgtrans library, two reactors, request correlation and slow-peer backpressure. The example has no Maven publication. |

HELLO grants guest access to anyone. Replace it with credential checks, authorization and expiry handling before deployment. [Run the loopback test](./application-entry.md#run-from-source) without an external database.
