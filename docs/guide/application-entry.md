# Application entry and automatic setup

> 1.2.0 proposal · [API documentation with doc](./api-docs.md)

> 1.2.0 preview · For generated configuration specs and subscriber registration see [Payment delivery](./typed-business.md).

::: info 1.2.0 source preview
Use the framework and KSP processor from the same main-branch revision. For the published 1.1.2 release, follow the [stable quick start](./quick-start.md) and [explicit routing setup](./routing.md).
:::

Use [@Command for one-shot tasks](./commands.md) in the same executable as your HTTP and background services.

## Start HTTP and background services together

Import `neton.application.Neton` in an application that uses Neton KSP. This program serves `GET /status`. Add a [Service](./services.md) to the same application without changing its entry point.

```kotlin
import neton.application.Neton
import neton.core.annotations.Controller
import neton.core.annotations.Get

fun main(args: Array<String>) = Neton.run(args)

@Controller("/status")
class StatusController {
    @Get
    suspend fun read(): String = "online"
}
```

Save the following in `config/application.conf` under the working directory. Once the application starts, run `curl http://127.0.0.1:18080/status`. The response envelope contains `online` in its `data` field.

```toml
[server]
host = "127.0.0.1"
port = 18080
```

::: warning Listener address
The built-in HTTP adapter defaults to `0.0.0.0:8080`. Review the address and port when migrating. Use the loopback address above for local development.
:::

| Form | When to use it |
|---|---|
| `fun main() = Neton.run()` | Pass an empty argument array. Process arguments are ignored. |
| `fun main(args: Array<String>) = Neton.run(args)` | Forward environment and configuration overrides. Recommended for deployment. |
| `Neton.run(args) { … }` or `Neton.run { … }` | Configure components, adapters, DSL routes, bindings or lifecycle callbacks. |

## How assembly works

1. KSP generates the application entry when it sees a local `@Controller`, `@Service` or `@Command`, a nonempty `neton.modules` selection, or `ksp { arg("neton.application", "true") }`. Libraries declare `neton.moduleId`. Applications select libraries through `neton.modules`. The framework orders initializers by dependency without runtime scanning.
2. KSP registers local controllers, service factories and shared `@Logic` and `@Handler` instances. A local controller or a selected module with positive `stats["routes"]` enables defaults for the HTTP and routing implementations visible at compile time. Merely linking HTTP libraries leaves a service-only process headless.
3. Explicit components initialize first. An existing `HttpAdapter` or `RequestEngine` binding suppresses its corresponding default. Keep custom adapters or `routing { … }` routes, or use only `http { port = 8081 }`. [Configuration precedence](./configuration.md) still applies.
4. Install databases, Redis, cache, security, WebSocket and custom configuration registries as needed. `onStart` runs before bindings freeze. `onReady` runs once required services and any HTTP listener are ready. `getHttpPortOrNull()` returns null in a headless process.

For an existing controller or service application, add the following and supply [database.conf](./database.md) and [redis.conf](./redis.md).

```kotlin
import neton.application.Neton
import neton.database.database
import neton.redis.redis

fun main(args: Array<String>) = Neton.run(args) {
    database { }
    redis { }
}
```

## Migration and troubleshooting

- Switch from `neton.core.Neton` to `neton.application.Neton`. Remove duplicate `modules(GeneratedInitializer)` and registrations already selected by `neton.modules`. Keep custom initializers, `configRegistry(...)` and useful DSL configuration.
- Include `neton-http` and `neton-routing` for controllers, or supply equivalent implementations. Install explicitly for older modules lacking route counts. DSL-only programs without KSP can continue using `neton.core.Neton.run(args) { … }`. Startup fails if there is no HTTP adapter or enabled service.
- If the import is unresolved, check the processor version, KSP target and source set. Compile the entry and generated code together. The [example build](https://github.com/netonframework/neton/blob/main/examples/service-http-tcp/build.gradle.kts) uses `src/nativeApp/kotlin` with per-target KSP configurations such as `kspMacosArm64` and `kspLinuxX64`.

## Run from source

Use JDK 17, the repository wrapper and Python 3 on macOS ARM64. On Linux x64, replace the task suffix with `LinuxX64` and the directory name with `linuxX64`. The mixed smoke test launches its own process on temporary ports and shuts it down.

```sh
git clone https://github.com/netonframework/neton.git
cd neton
./gradlew -Pnetonstream.local=false :examples:service-basic:runDebugExecutableMacosArm64
./gradlew -Pnetonstream.local=false :examples:service-http-tcp:linkDebugExecutableMacosArm64
cd examples/service-http-tcp
python3 smoke.py build/bin/macosArm64/debugExecutable/service-http-tcp.kexe
```

The first example prints `Service message received`. The mixed test ends with `HTTP + TCP smoke passed`. Continue to [Services and message handling](./services.md).

## Verify shared Redis and SQLite state

From the framework repository root, make sure `redis-server` is on PATH. The script starts a temporary Redis instance and an in-memory SQLite database, verifies state across HTTP and TCP, then stops the temporary processes. Rebuild without `-Pservice.storage=true` and `-Pneton.database.driver=sqlite` to restore the in-memory example.

```sh
./gradlew -Pnetonstream.local=false -Pservice.storage=true -Pneton.database.driver=sqlite :examples:service-http-tcp:linkDebugExecutableMacosArm64
python3 examples/service-http-tcp/smoke.py examples/service-http-tcp/build/bin/macosArm64/debugExecutable/service-http-tcp.kexe --redis-server redis-server
```
