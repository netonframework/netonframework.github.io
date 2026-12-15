# 应用入口与自动装配

> 1.2.0 候选设计 · [用 doc 声明 API 文档](./api-docs.md)

> 1.2.0 开发版 · 配置契约生成和订阅装配见[支付交付示例](./typed-business.md)。

::: info 1.2.0 源码预览
本页使用框架主分支及同一提交的 KSP。使用已发布的 1.1.2 时，请按[稳定版快速开始](./quick-start.md)和[路由指南](./routing.md)显式安装。
:::

使用 [@Command 编写一次性命令](./commands.md)，可以与 HTTP 和后台服务共用同一个二进制程序。

## 一个入口启动 HTTP 和常驻服务

在启用了 Neton KSP 的应用中，导入 `neton.application.Neton`。下面的程序提供 `GET /status`。在同一应用中加入 [@Service](./services.md) 后，原入口无需改变。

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

将以下内容保存到运行目录的 `config/application.conf`。启动后执行 `curl http://127.0.0.1:18080/status`，默认响应的 `data` 应为 `online`。

```toml
[server]
host = "127.0.0.1"
port = 18080
```

::: warning 监听地址
内置 HTTP 未配置时默认使用 `0.0.0.0:8080`。从手动入口迁移时检查部署环境和端口。只想在本机调试时请配置回环地址。
:::

| 写法 | 适用场景 |
|---|---|
| `fun main() = Neton.run()` | 不读取进程参数，等价于传入空数组 |
| `fun main(args: Array<String>) = Neton.run(args)` | 传递环境和配置覆盖参数，推荐用于部署 |
| `Neton.run(args) { … }` 或 `Neton.run { … }` | 安装组件、指定适配器、添加 DSL 路由、绑定共享对象或注册生命周期回调 |

## 谁负责装配

1. 应用编译单元有 `@Controller`、`@Service`、`@Command`、非空 `neton.modules`，或设置 `ksp { arg("neton.application", "true") }` 时，KSP 生成应用入口。库设置 `neton.moduleId`，由应用通过 `neton.modules` 选择。框架沿用依赖拓扑顺序，无运行时扫描。
2. KSP 注册本地 Controller、Service 工厂及共享的 `@Logic`、`@Handler`。有 Controller，或所选模块声明的 `stats["routes"]` 大于零时，入口按可见依赖补齐 HTTP 和 Routing。纯 Service 即使能引用 HTTP 库也不会因此监听端口。
3. 显式配置和组件初始化优先。已有 `HttpAdapter` 或 `RequestEngine` 绑定时分别跳过对应默认组件。可以只写 `http { port = 8081 }`，也可以保留自定义适配器和 `routing { … }`。配置文件和命令行覆盖仍遵循[配置优先级](./configuration.md)。
4. 数据库、Redis、缓存、安全、WebSocket、自定义配置注册表按需安装。`onStart` 在冻结前执行，`onReady` 在必需服务就绪、HTTP 成功监听后执行。纯服务应用可通过 `getHttpPortOrNull()` 判断 HTTP 是否存在。

已有 Controller 或 Service 的项目可以这样引入额外组件。分别准备 [database.conf](./database.md) 和 [redis.conf](./redis.md)。

```kotlin
import neton.application.Neton
import neton.database.database
import neton.redis.redis

fun main(args: Array<String>) = Neton.run(args) {
    database { }
    redis { }
}
```

## 迁移和排错

- 将 `import neton.core.Neton` 换成 `import neton.application.Neton`。删掉重复的 `modules(GeneratedInitializer)` 和已由 `neton.modules` 选中的清单注册。保留业务自定义初始化器、`configRegistry(...)` 和有配置内容的 DSL。
- 控制器应用需要能在编译路径上找到 `neton-http` 和 `neton-routing`，或提供等价实现。旧模块缺少路由统计时显式安装。纯 DSL、无 KSP 的程序继续使用 `neton.core.Neton.run(args) { … }`。没有 HTTP 也没有启用的服务时启动失败。
- 找不到生成入口时，检查应用目标是否应用 KSP、处理器是否与框架同版、入口是否和生成代码在同一个编译单元。仓库示例在各目标配置 `kspMacosArm64` 或 `kspLinuxX64`，应用源码放在 `src/nativeApp/kotlin`。参见[项目构建脚本](https://github.com/netonframework/neton/blob/main/examples/service-http-tcp/build.gradle.kts)。

## 从源码运行

以下命令适用于 macOS ARM64，使用 JDK 17、框架 Gradle Wrapper 和 Python 3。Linux x64 将任务后缀换成 `LinuxX64`，路径中的 `macosArm64` 换成 `linuxX64`。混合示例脚本在临时端口启动独立服务并自动关闭。

```sh
git clone https://github.com/netonframework/neton.git
cd neton
./gradlew -Pnetonstream.local=false :examples:service-basic:runDebugExecutableMacosArm64
./gradlew -Pnetonstream.local=false :examples:service-http-tcp:linkDebugExecutableMacosArm64
cd examples/service-http-tcp
python3 smoke.py build/bin/macosArm64/debugExecutable/service-http-tcp.kexe
```

纯服务应输出 `Service message received`。混合测试完成后应看到 `HTTP + TCP smoke passed`。继续阅读[常驻服务与消息处理](./services.md)。

## 验证 Redis 与 SQLite 共享状态

回到框架仓库根目录，确保 `redis-server` 在 PATH 中。脚本会启动临时 Redis 和内存 SQLite，验证 HTTP 和 TCP 访问同一份状态，结束后关闭临时进程。去掉构建参数 `-Pservice.storage=true` 和 `-Pneton.database.driver=sqlite` 重新构建即可切回内存示例。

```sh
./gradlew -Pnetonstream.local=false -Pservice.storage=true -Pneton.database.driver=sqlite :examples:service-http-tcp:linkDebugExecutableMacosArm64
python3 examples/service-http-tcp/smoke.py examples/service-http-tcp/build/bin/macosArm64/debugExecutable/service-http-tcp.kexe --redis-server redis-server
```
