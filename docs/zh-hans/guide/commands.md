# 命令行与一次性任务

::: info 1.2.0 源码预览
使用同一版本的 Core 和 Neton KSP。Clikt Core 是内部依赖，无需单独安装命令组件。请使用[传参入口](./application-entry.md)，无参 `Neton.run()` 不会读取进程参数。
:::

## 第一个命令

下面的[示例](https://github.com/netonframework/neton/tree/main/examples/command)可从框架仓库根目录直接构建。Linux x64 将任务中的 `MacosArm64` 改为 `LinuxX64`，路径中的 `macosArm64` 改为 `linuxX64`。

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

## 参数与退出码

- `@Command` 使用小写名称，可用冒号分组。`serve`、`list`、`help`、`version` 为保留名。`--help` 和 `--version` 不会读取远端配置、执行安装块或创建业务对象。
- `@Argument` 按声明顺序绑定必填位置参数。`@Option` 使用长选项，省略时保留属性初值。Boolean 选项是开关，建议默认 false。其余选项支持 `--times 2` 和 `--times=2`。参数需是可写的非空 String、Int、Long、Double 或 Boolean。
- `--env=test`、`--redis.host=localhost` 等配置覆盖只交给框架。`--` 后的内容只作位置参数。例如 `demo:greet -- --help` 输出 `Hello, --help`。
- 成功返回 0，运行失败返回 1，用法错误返回 2。业务可返回 0 到 255 范围内的退出码。嵌入式调用使用 `suspend fun` 中的 `Neton.execute(arrayOf("demo:greet", "Ada"))`，直接取得结果。取消会传播，已初始化资源按逆序释放。

## 同一个程序提供服务和命令

仅声明命令时，无参运行列出命令。有 Controller 或 [Service](./services.md) 时，无参运行启动服务。使用 `serve` 显式启动，或运行命令后退出。查看[混合示例](https://github.com/netonframework/neton/tree/main/examples/service-http-tcp)的 `status:check`。即使 HTTP 和 TCP 端口已被占用，该命令仍可执行。

KSP 自动收集本地命令和 `neton.modules` 选择的模块命令。命令按构造依赖创建 Logic，复用 `bind` 声明及所需的 `database {}`、`redis {}`、`cache {}` 组件。缓存依赖 Redis。自定义组件可实现 `CommandResource` 声明提供和依赖的类型。执行命令会跳过常驻模块初始化器、`onStart`、`onReady` 以及 Job 和网络监听。把共享依赖写进构造器，避免依赖服务启动回调。

同进程已有运行中的应用时，新的命令调用会在执行配置块前返回 1，帮助和版本查询仍可用。服务内部请直接复用 Logic。详见[并发与背压](./concurrency.md)。
