# 用 doc 声明 API 文档

::: warning 1.2.0 候选设计
下面的代码用于评审。目前框架只有内部 HTTP 契约导出能力，尚未发布 `neton-doc`、`doc()`、文档注解和 Scalar 页面。现有应用请继续使用[路由与控制器](./routing.md)。
:::

## 从默认值开始

```kotlin
import neton.application.Neton
import neton.http.http
import neton.doc.doc

fun main(args: Array<String>) = Neton.run(args) {
    http()
    doc()
}
```

应用名称和版本来自构建元数据。缺少其中一项时，在同一个启动块中用以下配置替换 `doc()`。

```kotlin
doc {
    title = "MMORPG Server API"
    version = "1.0.0"
}
```

在明确的开发环境中，打开 `/docs` 阅读 Scalar 页面，访问 `/openapi.json` 获取 OpenAPI 3.2.1 文件。`version` 表示业务 API 版本。文档复用 HTTP 监听器，无需额外端口。

## 按需改变路径

```kotlin
doc {
    title = "MMORPG Server API"
    version = "1.0.0"
    description = "角色与区服查询"
    openApi { path = "/reference/openapi.json" }
    scalar { path = "/reference" }
}
```

每次只选一种配置。页面自动跟随 JSON 地址。OpenAPI 负责导出 HTTP 契约，Scalar 展示导出结果。其他协议可以独立扩展。

## 让路由提供结构，让注解补充语义

先声明普通 Controller。KSP 从真实挂载路径、参数绑定和序列化描述生成结构，方法 KDoc 提供摘要。

```kotlin
@Controller("/players")
class PlayerController(private val logic: PlayerLogic) {
    /** 查询角色信息 */
    @Get("/{id}")
    suspend fun detail(@PathVariable id: String): PlayerInfo = logic.detail(id)
}
```

有分组、稳定操作 ID 或额外错误响应时，可将上例改为以下形式。假设业务层已经把角色缺失映射为 HTTP 404。

```kotlin
import kotlinx.serialization.Serializable
import neton.core.annotations.Controller
import neton.core.annotations.Get
import neton.core.annotations.PathVariable
import neton.doc.annotations.*

@Serializable
data class PlayerInfo(
    @Description("角色编号") val id: String,
    @Description("显示名称") val name: String
)

@Controller("/players")
@Tag("角色管理")
class PlayerController(private val logic: PlayerLogic) {
    @Get("/{id}")
    @Operation("查询角色信息", id = "players.get")
    @Response(404, "角色不存在")
    suspend fun detail(@PathVariable id: String): PlayerInfo = logic.detail(id)

    @Hidden
    @Get("/internal/count")
    suspend fun count(): Int = logic.count()
}
```

显式描述优先于 KDoc。`@Response` 只记录实际响应，`@Hidden` 仅控制可见性，内部接口仍需独立授权。运行时校验、字段别名和认证要求由应用决定。

## 选择发布方式

生产和未识别环境默认关闭文档路由。可以只在构建阶段生成静态文档和兼容性报告，部署时省略 `doc()`。如需在线发布，应显式启用受保护的路由组，同时保护页面、静态资源和 JSON。无法准确描述的路由须补充可验证的契约，或明确记录排除原因。

[查看设计规范与验收清单](https://github.com/netonframework/netonframework.github.io/blob/main/docs/zh-hans/spec/doc.md)
