# 用 doc 声明 API 文档

::: warning 1.2.0 源码预览
目前仅支持源码工程，尚未发布 Maven 依赖。使用同一版本的 Core、HTTP、KSP 和 Doc。在生产与环境缺失时不会挂载在线文档。
:::

在应用中引入可选模块。在提供 Controller 的每个源码模块都开启 KSP 契约生成。已有 HTTP 路由注解保持原样。

```kotlin
kotlin.sourceSets.commonMain.dependencies {
    implementation(project(":neton-doc"))
}
ksp {
    arg("neton.contractMetadata", "true")
    // arg("neton.doc.includeKDoc", "true")
}
```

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

应用名称和版本读取 application.conf 中的 `application.name` 与 `application.version`。缺少其中一项时，在同一个启动块中用以下配置替换 `doc()`。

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

先声明普通 Controller。KSP 从真实挂载路径、参数绑定和序列化描述生成结构，默认不公开 KDoc。

```kotlin
@Controller("/players")
class PlayerController(private val logic: PlayerLogic) {
    /** 查询角色信息 */
    @Get("/{id}")
    suspend fun detail(@PathVariable id: String): PlayerInfo = logic.detail(id)
}
```

需要分组、稳定操作 ID 或成功响应说明时，可将上例改为以下形式。

```kotlin
import kotlinx.serialization.Serializable
import neton.core.annotations.Controller
import neton.core.annotations.Get
import neton.core.annotations.PathVariable
import neton.doc.annotations.*

@ApiModel("角色信息")
@Serializable
data class PlayerInfo(
    @ApiField("角色编号") val id: String,
    @ApiField("显示名称") val name: String
)

@Controller("/players")
@ApiTag("角色管理")
class PlayerController(private val logic: PlayerLogic) {
    @Get("/{id}")
    @ApiOperation("查询角色信息", id = "players.get")
    @ApiResponse(200, "角色详情", PlayerInfo::class)
    suspend fun detail(@PathVariable id: String): PlayerInfo = logic.detail(id)

    @ApiHidden
    @Get("/internal/count")
    suspend fun count(): Int = logic.count()
}
```

显式描述优先于 KDoc。`@ApiResponse` 只记录实际响应，`@ApiHidden` 仅控制可见性，内部接口仍需独立授权。运行时校验、字段别名和认证要求由应用决定。

## 在构建阶段生成文档

下面是无鉴权、默认挂载的单应用示例。把它放在专用导出入口，输出重定向至 export.jsonl。多模块应用须传入全部支持契约贡献的模块并核对最终挂载、安全配置及路由清单。未知响应状态和未验证的绑定会阻止导出。

```kotlin
import neton.core.generated.GeneratedInitializer
import neton.doc.exportDoc

fun exportApi() {
    val result = exportDoc(listOf(GeneratedInitializer)) {
        title = "MMORPG Server API"
        version = "1.0.0"
    }
    println(result.document)
    println(result.coverage)
}
```

```bash
python3 tools/ci/neton_doc.py export.jsonl build/reference
```

脚本通过 npm 获取固定版本的 Scalar 1.88.0 并校验 SHA-256。离线时传 `--archive /path/to/scalar-api-reference-1.88.0.tgz`。只发布 `build/reference/public/`，用 HTTP 静态服务打开页面。在线开发需将其中的 `doc-assets/` 放在应用工作目录，再显式指定 `NETON_ENV=dev` 启动。页面和脚本使用同一监听器，不依赖外部 CDN。

传 `--baseline old/openapi.json` 比较结构摘要。report.json 将结构变化标为 review-required，缺少基线标为 no-baseline。它含隐藏路径和原因，请仅在构建环境保留。该报告无法替代发布兼容性审查。

支付验收工程使用 `@Query("ref_id") @ApiField("业务编号", example = "1") id: Long`。缺失或非法值通过框架校验返回 HTTP 400，可用 `@ApiResponse(400, "业务编号缺失或格式错误")` 记录。批量查询用 `@Query ids: List<Long>`，请求格式为 `?ids=1&ids=2`。业务自定义 404 映射仍待支持。

[查看设计规范与验收清单](https://github.com/netonframework/netonframework.github.io/blob/main/docs/zh-hans/spec/doc.md)

## JSON GET 的 DSL 写法

在已依赖 `neton-routing` 和 Kotlin 序列化插件的模块中，把路由声明放入同一个函数。模块的运行入口和 `registerContractRoutes(engine)` 各调用一次 `engine.receiptRoutes()`，离线导出不会调用业务闭包。

```kotlin
import kotlinx.serialization.Serializable
import neton.core.interfaces.RequestEngine
import neton.routing.getJson

@Serializable
data class Receipt(val id: Long, val count: Int = 0)

fun RequestEngine.receiptRoutes() {
    getJson("/latest", Receipt.serializer()) {
        Receipt(id = 42)
    }
}
```

单个 String 路径参数可写成 `getJson("/receipts/{id}", "id", ReceiptView.serializer()) { ReceiptView(it) }`，其中 `ReceiptView` 是具有 String 类型 id 的可序列化 DTO。参数名必须与路径中的唯一占位符一致。多个 String 路径段按顺序传入名称列表，如 `getJson("/shop/{shop}/receipts/{id}", listOf("shop", "id"), ReceiptView.serializer()) { ReceiptView(it.getValue("id")) }`。数值转换、查询和请求体继续使用 Controller。已有 `get` 路由仍可运行，贡献到离线入口但缺少元数据时会报告 `NETON_OPENAPI_METADATA`。
