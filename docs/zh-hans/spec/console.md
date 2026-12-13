# Core 命令行与一次性执行

> 1.2.0 源码预览 · N12-16，依赖 [应用装配](./application-runtime.md)。实现与 KSP 同步使用。下方验收清单保留发布前待验证项。

执行位置、预算和同进程运行边界遵循 [N12-20 并发规范](./concurrency.md)。

## 依赖和 API

`neton-core` 直接以 Gradle `implementation` 引入 `com.github.ajalt.clikt:clikt-core:5.2.1`。Clikt 负责参数校验、类型转换和命令帮助。命令名采用扁平索引，冒号仅用于命名分组。Core 负责入口选择、依赖注入、异常映射、清理和退出码。无需发布 `neton-console`，无需 `console { }` 或手工注册。公共签名、生成代码对业务暴露的类型及注解均使用 Neton 或 Kotlin 类型。

```kotlin
interface NetonCommand {
    suspend fun execute(): Int
}

@Command("player:info")
class PlayerInfoCommand(private val players: PlayerLogic) : NetonCommand {
    @Argument
    var id: Long = 0

    @Option("--format")
    var format: String = "text"

    override suspend fun execute(): Int {
        println(players.describe(id, format))
        return 0
    }
}
```

KSP 生成命令名、说明、参数顺序、必填性、转换器和工厂。位置参数按声明顺序绑定，首版只允许单个类中可写的参数属性。位置参数必填，可选项未出现时保留初始化值。重名、保留名冲突、不可写属性、不支持的类型或不满足接口均定位到源声明。默认保留 `serve`、帮助和版本入口。迁移已有同名命令时先报告冲突，不能隐式改变业务含义。

## 轻量设计边界

参考 [Laravel Artisan](https://laravel.com/docs/artisan) 的命令发现、帮助、依赖注入和退出码。使用 Kotlin 属性类型作为唯一参数类型声明，保留 `NetonCommand.execute()`。不引入第二套签名语法、嵌套命令树、交互终端、进度条或调度器。

- `@Command("player:info", "显示角色资料")` 使用小写名称。保留 `serve`、`list`、`help`、`version`。`list`、`help player:info`、`player:info --help`、`--version` 仅读静态描述。命令应用无常驻入口时默认列出命令。
- `@Argument("说明")` 与 `@Option("--format", "说明")` 使用 String、Int、Long、Double 和 Boolean 的可写非空属性。Boolean 选项为开关。其他选项支持等号与独立值。选项省略时保留实例初值。
- `neton.application.Neton.run(args)` 负责进程入口。生成的 `Neton.execute(args)` 是 suspend 函数，适用于独立的一次性嵌入调用。每次创建新执行上下文。Core 配置和日志存在进程级状态，不能把它用作正在运行的服务内并发启动另一应用的接口。
- 本地和选中模块分别贡献静态工厂及 Logic 依赖。KSP 根据 `neton.modules` 读取二进制命令名并拒绝冲突。旧模块需要重新生成命令元数据。命令只遍历所需构造器依赖，优先使用显式 `bind`。不调用服务初始化器或 `onStart`、`onReady`。
- `CommandResource` 声明组件提供和需要的类型。仅从安装块中选择需要的组件，依次 init、configure、创建共享对象、prepare、冻结、start、执行、逆序 stop。CacheManager 依赖 RedisClient。组件初始化失败时，组件负责清理尚未成功交给框架的部分资源。

## 参数所有权

以 `app player:info 1001 --format=json --redis.host=localhost` 为例，命令取得 ID 和格式，配置加载器只收到 Redis 覆盖值。

1. 用静态描述选择命令，识别框架选项、命令选项和配置覆盖。沿用 [配置 SPI](./config-spi.md) 与 [路线图 §11.7](./roadmap-1.2.0.md) 的覆盖优先级。带命名空间的配置键保留给框架，禁止同名命令选项。保留旧 HTTP 启动的既有参数语法。
2. 每个 token 只消费一次。按选项定义识别取值，`--` 后只作位置参数。未知选项由命令解析器拒绝，未知配置键仍由 Core 拒绝。不得把所有参数交给两个解析器各跑一遍。帮助和版本不读取远端配置。
3. 通过不终止进程的解析接口返回结构化结果，禁止调用会自行退出的 CLI 入口。参数校验通过后才创建命令依赖和实例，每次调用只执行一次。依赖启动失败时不进入 execute。
4. 执行与清理完成后由最外层 Native 入口处理退出码。成功、帮助及版本为 0，用法错误为 2，运行失败为 1，命令显式返回的合法非零码原样传递。取消须传播并清理，不能当作成功或触发 Service 重启。清理失败不能将失败结果覆盖为成功。嵌入式调用返回结果，库内不结束进程。
5. 诊断只记录命令名、阶段、耗时和结果类别，不记录参数原文及敏感配置。纯命令应用不启动 HTTP、Service、Job 或发现注册，不依赖独立的命令容器。

## 依赖验证与验收

| ID | 必须验证的结果 |
|---|---|
| CMD-01 | KSP 自动注册本地和跨模块命令，错误声明与名称冲突在编译期失败。 |
| CMD-02 | 构造器注入 Logic，参数类型、默认值和退出码正确，工厂只执行一次。 |
| CMD-03 | 无数据库、远端配置或可用监听端口时，帮助和版本仍可输出。 |
| CMD-04 | 混合参数、未知配置、未知选项、负数及 `--` 分界覆盖，配置优先级不变。 |
| CMD-05 | 命令失败、取消及清理失败均验证实际进程退出状态和资源回收。 |
| CMD-06 | 同一二进制执行命令时不启动常驻入口，随后启动 serve 可正常绑定相同端口。 |
| CMD-07 | 锁定经验证的稳定 Clikt 坐标。检查 macOS arm64/x64、Linux x64/arm64、MinGW x64 的依赖解析和实际链接，公共 ABI 不泄露 Clikt。记录纯 HTTP、纯 Service 和命令程序引入前后的 Release 体积、冷启动与构建成本，按 N12-08 预先冻结的阈值评审。 |

平台缺失或成本超限时记录阻塞，重新评审依赖选型。不得静默缩减 Core 的平台范围。

## 2026-12-13 源码验证记录

[实现 7a17681b](https://github.com/netonframework/neton/commit/7a17681b40365430bcc2b3a3f511ea958a80c455) 使用 Kotlin 2.4.21、KSP 2.3.14 与 Clikt Core 5.2.1。以下为开发验证，发布验收仍按上表执行。

- CMD-01～04。Core 126 项、KSP 86 项和 HTTP 346 项通过。额外用独立 billing KLIB 和应用入口运行 `bill:show 42`，得到 `bill-42`。macOS ARM64 的 [命令示例](https://github.com/netonframework/neton/tree/main/examples/command) 在 Debug、Release 均通过进程测试。
- CMD-05。进程测试验证退出码 0、2、3。Core 测试覆盖失败、取消传播、清理失败、非法退出码和资源回收路径。取消和清理故障尚需独立进程级验收。
- CMD-06。[混合示例](https://github.com/netonframework/neton/tree/main/examples/service-http-tcp) 分别占用监听端口，成功执行 `status:check` 后以 `serve` 启动。内存和 SQLite + Redis 版本均通过。
- CMD-07。命令程序在 macOS ARM64、macOS x64、Linux x64、Linux ARM64、MinGW x64 完成 Debug 链接。ABI 检查通过，Core 公共类型中无 Clikt。链接不代表相应平台已实跑。

| macOS ARM64 Release | 基线 6e14c035 字节 | 接入后字节 | 基线启动 ms | 接入后启动 ms |
|---|---:|---:|---:|---:|
| service-basic | 3,154,640 | 3,175,184 | 6.47 | 6.77 |
| helloworld | 10,271,456 | 10,293,072 | 8.71 | 8.64 |
| command | 无 | 3,535,936 | 无 | 6.32 |

同机交替创建新进程，首轮预热后取 9 次中位数。计时截至第一条业务输出或 HTTP Ready，包含进程创建，不代表清空系统缓存的冷启动。增量构建基线两例 43 秒，接入后三例 50 秒，任务数和缓存状态不同，不能据此归因。仍需按 N12-08 做相同任务集的独立构建成本与冷启动评审。

## 机器可读命令诊断

嵌入式命令入口允许调用者接收参数、配置覆盖及启动失败的诊断，默认文本路径保持原有行为。业务命令负责定义机器协议。选择 JSON 时进程应在执行与清理完成后仅向 stdout 写入一个 JSON 文档，诊断日志走 stderr 或由调用者收集。帮助、版本、命令列表保留文本格式。不得在错误对象内回显配置值、连接串、SQL 或堆栈。
