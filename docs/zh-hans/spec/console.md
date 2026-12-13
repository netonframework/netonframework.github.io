# Core 命令行与一次性执行

> 1.2.0 候选契约 · N12-16，依赖 [应用装配](./application-runtime.md)。示例为设计，尚未交付。

## 依赖和 API

`neton-core` 直接以 Gradle `implementation` 引入 Clikt，优先验证精简的 `clikt-core` 能力。解析、类型转换、子命令、帮助和错误格式由适配器复用第三方实现。Core 负责入口选择、依赖注入、异常映射、清理和退出码。无需发布 `neton-console`，无需 `console { }` 或手工注册。公共签名、生成代码对业务暴露的类型及注解均使用 Neton 或 Kotlin 类型。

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
