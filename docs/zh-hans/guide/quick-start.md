# 快速开始

两条路。最快的是 clone 启动模板直接跑；本页其余部分从空目录搭同一个东西，让你看清每一块。

两种方式都使用已发布的 Neton Framework 稳定版 `1.1.2`。等 `1.2.0` 正式发布并可从 Maven Central 下载后，再切换版本。

::: tip 1.2.0 源码预览
通过 KSP 生成的入口启动后台任务、HTTP 或自定义 TCP 服务。多个入口可以共享 Logic、缓存和数据库。

[应用入口](./application-entry.md) · [服务与消息处理](./services.md)
:::

## 克隆即运行

```bash
git clone https://github.com/netonframework/neton-app.git
cd neton-app
./gradlew -PnetonVersion=1.1.2 run
```

打开 `http://localhost:8080/`，看到 **Welcome to Neton** 即成功；`/api/hello` 返回 JSON。
`./gradlew run` 为当前机器编译原生二进制并启动。首次构建要下载 Kotlin/Native 工具链，需要几分钟；
之后只要几秒。

模板是一个完整的最小应用：一个 `@Controller`、一个配置文件，入口依赖与 KSP 处理器共用一个框架版本。改
`src/commonMain/kotlin/controller/WelcomeController.kt` 再跑一次就是你自己的服务。

## 从零开始

### 环境要求

在开始之前，请确保你的开发环境满足以下条件：

| 工具 | 版本要求 | 说明 |
|------|---------|------|
| Kotlin | 2.4.20 | Neton Framework 1.1.2 使用的编译器版本 |
| KSP | 2.3.12 | 仅注解示例需要；下文的 DSL 不需要 KSP |
| Gradle | 8.14.4 | 从零开始用已安装的 Gradle 生成 Wrapper，或使用模板自带的 Wrapper |
| 操作系统 | macOS / Linux / Windows | 支持多平台原生编译 |

::: tip 支持的目标平台
Neton 编译为 Kotlin/Native 原生二进制，当前支持以下目标平台：
- **macOS ARM64** — Apple Silicon（M1/M2/M3/M4）
- **Linux x64** — x86_64 架构服务器
- **Linux ARM64** — ARM 架构服务器（如 AWS Graviton、树莓派）
- **Windows x64** — x86_64 架构（MinGW）
:::

### 第一步：创建项目

创建项目目录并初始化基本结构：

```bash
mkdir hello-neton
cd hello-neton
```

在 `settings.gradle.kts` 中设置项目名：

```kotlin
rootProject.name = "hello-neton"
```

项目目录结构如下：

```
hello-neton/
├── build.gradle.kts
├── config/
│   └── application.conf
├── settings.gradle.kts
└── src/
    └── commonMain/
        └── kotlin/
            └── Main.kt
```

### 第二步：配置构建脚本

创建 `build.gradle.kts`，配置 Kotlin Multiplatform 插件和 Neton 依赖：

```kotlin
plugins {
    kotlin("multiplatform") version "2.4.20"
}

repositories {
    mavenCentral()
}

kotlin {
    macosArm64 {
        binaries { executable { entryPoint = "main" } }
    }
    linuxX64 {
        binaries { executable { entryPoint = "main" } }
    }
    linuxArm64 {
        binaries { executable { entryPoint = "main" } }
    }
    mingwX64 {
        binaries { executable { entryPoint = "main" } }
    }

    sourceSets {
        commonMain {
            dependencies {
                implementation("com.netonstream:neton:1.1.2")
            }
        }
    }
}
```

`com.netonstream:neton` 引入 `neton-core`、`neton-logging`、`neton-http`、`neton-routing` 和对应的 BOM。
在同一个 `dependencies` 块中添加由 BOM 管理的可选模块时，**不写版本**：

```kotlin
implementation("com.netonstream:neton-database")
implementation("com.netonstream:neton-redis")
implementation("com.netonstream:neton-cache")
```

如果要自行选择模块，用下面的 BOM 方案**替代** `neton` 入口依赖：

```kotlin
implementation(project.dependencies.platform("com.netonstream:neton-bom:1.1.2"))
implementation("com.netonstream:neton-core")
implementation("com.netonstream:neton-http")
implementation("com.netonstream:neton-routing")
```

BOM 只管理框架模块，不管理 `neton-ai` 等独立发版的库。

可选模块**故意不收进** `neton`：它们带原生库（Rust 数据库驱动、Redis 客户端），Kotlin/Native
静态链接会把用不到的也编进每个二进制；而且 `neton-database` 没有 macOS x64 目标。

### 第三步：编写配置文件

在 `config/` 目录下创建 `application.conf`（TOML 格式）：

```toml
[application]
name = "helloworld"
debug = true

[server]
port = 8080

[logging]
level = "INFO"
```

配置项说明：

- `application.name` -- 应用名称，用于日志标识
- `application.debug` -- 调试模式，开启后输出更详细的日志
- `server.port` -- HTTP 监听端口
- `logging.level` -- 日志级别：`DEBUG`、`INFO`、`WARN`、`ERROR`

### 第四步：编写主程序

创建 `src/commonMain/kotlin/Main.kt`：

```kotlin
import neton.core.Neton
import neton.http.http
import neton.routing.*

fun main(args: Array<String>) {
    Neton.run(args) {
        http {
            port = 8080
        }
        routing {
            get("/") {
                "Hello Neton!"
            }
        }
    }
}
```

代码解读：

1. **`Neton.run(args)`** -- 框架入口，启动 Neton 运行时容器
2. **`http { ... }`** -- 安装 HTTP 组件并配置端口
3. **`routing { ... }`** -- 安装路由组件，使用 DSL 定义路由
4. **`get("/")`** -- 注册 `GET /` 路由。Neton 将处理函数返回的字符串放进 JSON 响应的 `data` 字段。

::: info DSL 路由 vs 注解路由
上面的示例使用 DSL 方式定义路由，适合简单场景。对于大型项目，推荐使用 `@Controller` + `@Get` 注解方式，配合 KSP 在编译期自动生成路由代码。详见 [路由与控制器](./routing.md)。
:::

### 第五步：构建和运行

执行以下命令编译并运行：

```bash
# 从零开始且项目还没有 Wrapper 时，只需生成一次。
gradle wrapper --gradle-version 8.14.4

# macOS ARM64
./gradlew linkDebugExecutableMacosArm64
./build/bin/macosArm64/debugExecutable/hello-neton.kexe

# Linux x64
./gradlew linkDebugExecutableLinuxX64
./build/bin/linuxX64/debugExecutable/hello-neton.kexe

# Linux ARM64
./gradlew linkDebugExecutableLinuxArm64
./build/bin/linuxArm64/debugExecutable/hello-neton.kexe

# Windows x64
./gradlew linkDebugExecutableMingwX64
./build/bin/mingwX64/debugExecutable/hello-neton.exe
```

启动成功后，终端会显示 `Ready → http://localhost:8080`。

### 第六步：验证

打开另一个终端窗口，使用 `curl` 验证服务是否正常运行：

```bash
curl http://localhost:8080/
```

预期输出：

```json
{"code":0,"message":"OK","data":"Hello Neton!"}
```

恭喜！你已经成功运行了第一个 Neton 应用。

## 下一步

现在你已经了解了 Neton 的基本用法，可以继续深入学习：

- [项目结构](./project-structure.md) -- 了解 Neton 的模块划分和目录约定
- [路由与控制器](./routing.md) -- 学习 Controller 注解路由和路由组
- [参数绑定](./parameter-binding.md) -- 掌握约定优于配置的参数绑定机制
- [配置管理](./configuration.md) -- 深入了解 TOML 配置与环境覆盖
