# Commands and one-shot tasks

::: info 1.2.0 source preview
Use matching Core and Neton KSP versions. Core uses Clikt internally. Use the [entry point with arguments](./application-entry.md) to forward the process arguments. `Neton.run()` supplies an empty array.
:::

## First command

Build this [example](https://github.com/netonframework/neton/tree/main/examples/command) from the framework repository root. On Linux x64 replace `MacosArm64` with `LinuxX64` in the task and `macosArm64` with `linuxX64` in the path.

```kotlin
import neton.application.Neton
import neton.core.annotations.*
import neton.core.command.NetonCommand

fun main(args: Array<String>) = Neton.run(args)

@Logic
class GreetingLogic {
    fun greet(name: String) = "Hello, $name"
}

@Command("demo:greet", "Print a greeting")
class Greet(private val logic: GreetingLogic) : NetonCommand {
    @Argument("Who to greet")
    lateinit var name: String

    @Option("--times", "Number of greetings (1 to 10)")
    var times = 1

    @Option("--loud", "Use uppercase")
    var loud = false

    override suspend fun execute(): Int {
        if (times !in 1..10) return 3
        val message = logic.greet(name)
        repeat(times) { println(if (loud) message.uppercase() else message) }
        return 0
    }
}
```

```sh
./gradlew -Pnetonstream.local=false :examples:command:linkDebugExecutableMacosArm64
app=examples/command/build/bin/macosArm64/debugExecutable/command.kexe
"$app" list
"$app" help demo:greet
"$app" demo:greet Ada --times=2 --loud
# HELLO, ADA
# HELLO, ADA
"$app" demo:greet Ada --times=0
echo $?   # 3
```

## Arguments and exit codes

- Choose a lowercase name for `@Command`. Colons group related names. Reserved names include `serve`, `list`, `help` and `version`. Help and version queries skip the builder, remote configuration and business constructors.
- `@Argument` marks required positional arguments in declaration order. `@Option` uses long names. Missing options retain their initial values. Boolean options are switches, typically initialized to false. Other options accept `--times 2` or `--times=2`. Use writable non-null String, Int, Long, Double or Boolean properties.
- Core owns `--env=test` and namespaced overrides like `--redis.host=localhost`. Everything after `--` is positional. For example, `demo:greet -- --help` prints `Hello, --help`.
- Success returns 0, runtime failure 1 and invalid usage 2. Commands may return codes from 0 through 255. To obtain the result without exiting, call `Neton.execute(arrayOf("demo:greet", "Ada"))` from a suspending function. Cancellation propagates and initialized resources close in reverse order.

## Serving and running commands in one binary

With no arguments, a command-only application lists its commands. An application with a controller or [Service](./services.md) starts serving. Use `serve` to start the server explicitly. The [mixed example](https://github.com/netonframework/neton/tree/main/examples/service-http-tcp) can run `status:check` even when both HTTP and TCP ports are busy.

KSP collects local commands and commands from modules selected through `neton.modules`. Constructor dependencies determine which Logic objects and installed resources to initialize. Explicit `bind` instances take precedence. Install `database {}`, `redis {}` and `cache {}` as needed. Cache requires Redis. Custom components can implement `CommandResource` to declare the types they provide and require. Commands skip serving initializers, `onStart`, `onReady`, jobs and listeners. Declare shared dependencies in constructors.

If an application is already running in this process, a competing command returns 1 before its builder runs. Help and version remain available. Reuse Logic directly in a running server. See [concurrency and backpressure](./concurrency.md).
