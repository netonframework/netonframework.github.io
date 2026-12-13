# Concurrency and backpressure

::: info 1.2.0 source preview
These policies cover the default NetonStream HTTP adapter and the [Core message pipeline](./services.md). Custom transports must explicitly integrate the scheduling and admission rules.
:::

## Choose where work runs

Ordinary HTTP handlers and messages default to a worker. Service construction, initialization, `run`, child tasks, drain hooks and `stop` use the service worker. The application loop owns supervision and restart decisions. Keep socket operations, upgrade handoff and pooled buffers on their owning reactor.

| MessageExecution | Usage |
|---|---|
| `WORKER` | Regular business work on the shared `Dispatchers.Default` by default. |
| `DIRECT` | Short nonblocking operations. HTTP starts inline and may resume on another thread. |
| `CPU` | Computation. Shares the worker unless configured separately. |
| `BLOCKING` | Blocking calls on `Dispatchers.IO.limitedParallelism(16)` by default. |

Use `context.execution.run(MessageExecution.BLOCKING) { … }` to isolate an individual call. Check `ensureActive()` or `yield()` in long computations. Configure driver timeouts because coroutine cancellation cannot forcibly interrupt external blocking calls. A blocking reactor loop needs its own thread and shutdown owner.

## Size concurrency

For an application with a controller or service, bind policies at the [entry point](./application-entry.md). The numbers below are examples. Without explicit limits the existing transport and pipeline limits still apply.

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

- `parallelism` limits concurrently running worker tasks without reserving cores. Custom CPU and blocking dispatchers have separate limits. Their provider owns any dedicated threads.
- `maxInFlight` covers the service’s pipelines carrying `ServiceContext` or `SessionContext`, including dispatch waits and suspensions after the execution permit is acquired. Pass `context.worker` to the pipeline. This does not bound arbitrary `launch` calls.
- Each pipeline has its own execution permits and bounded queue. After acquiring a pipeline permit, admission tries the application budget and then the service budget without further queuing. Ordinary HTTP handlers share the application budget. Raw sockets, upgrade handshakes and arbitrary background tasks are outside it.
- `ServiceRegistry.budget("game")` and `WorkBudget.snapshot()` expose active work, admission and rejection counts and rejection rate. Sample `pipeline.queued` for queue depth. Pass a `MessageCounters()` instance to `MessagePolicy.observe` to count original outcomes. For histograms record `queueWait`, `dispatchWait` and `elapsed`. Unreached stages may be null. HTTP uses `observeHttpDispatch`. Return quickly from observers.

## Bound downstream calls

Share one budget among callers of a resource. This example protects all reads on a Logic instance. Pass `WorkDeadline.remainingOrNull()` to drivers that accept a timeout. Nested deadlines can only shorten the inherited Neton deadline.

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

A full budget throws `CapacityExceeded`. The default HTTP adapter responds with 503 before a response has been committed. Message pipelines translate this into `MessageOverloadedException`, which can map to a protocol-specific `BUSY`. Cancellation cannot undo committed writes. Adjust limits for pool size, transactions and competing traffic. Avoid acquiring the same permit twice on a call chain.

## Shared state and shutdown

- Prefer stateless Logic. Use transactions, uniqueness or version checks for database updates. Partition mutable state by key or give it a single owner. In-process locks cannot coordinate multiple server instances.
- Sequential dispatch orders one connection. Operations on the same player from another connection, HTTP or a job still need coordination. Avoid holding global locks over remote calls.
- Shutdown closes admission before draining. A retiring generation cancels remaining invocations and waits for them to finish before cleanup and restart. Cooperate with cancellation. Keep connections and per-generation contexts out of singletons.
- Only one runtime owns process-wide resources. A competing [command](./commands.md) returns 1. Help and version remain available. Servers can reuse Logic directly.

The [mixed load fixture](https://github.com/netonframework/neton/tree/main/examples/service-http-tcp) runs 48 TCP clients and 4 HTTP clients. With storage enabled, HTTP reads SQLite directly while TCP accesses Redis through shared Logic. The script reports rejections and successful-call latency, then checks recovery.
