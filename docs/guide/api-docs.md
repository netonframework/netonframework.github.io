# API documentation with doc

::: warning 1.2.0 proposal
These examples describe a proposed API. Neton has an internal HTTP contract exporter. The `neton-doc` module, `doc()`, documentation annotations and Scalar UI are pending. Use the existing [routing guide](./routing.md) for current applications.
:::

## Start with defaults

```kotlin
import neton.application.Neton
import neton.http.http
import neton.doc.doc

fun main(args: Array<String>) = Neton.run(args) {
    http()
    doc()
}
```

The build supplies the application name and version. If either is missing, replace `doc()` in the same launch block with explicit values.

```kotlin
doc {
    title = "MMORPG Server API"
    version = "1.0.0"
}
```

In an explicit development environment, visit `/docs` for Scalar or fetch `/openapi.json` for OpenAPI 3.2.1. The version above identifies the application API. Both resources use the existing HTTP listener.

## Customize the paths

```kotlin
doc {
    title = "MMORPG Server API"
    version = "1.0.0"
    description = "Player and realm queries"
    openApi { path = "/reference/openapi.json" }
    scalar { path = "/reference" }
}
```

Choose one configuration. Scalar automatically follows the JSON path. OpenAPI exports the HTTP contract and Scalar presents it. Other protocols can use their own exporters.

## Add meaning to the route

Start with an ordinary controller. KSP contributes the route bindings and serialization descriptors. The assembled contract uses the final mounted path. Method KDoc supplies the summary.

```kotlin
@Controller("/players")
class PlayerController(private val logic: PlayerLogic) {
    /** Look up a player */
    @Get("/{id}")
    suspend fun detail(@PathVariable id: String): PlayerInfo = logic.detail(id)
}
```

For grouping, stable IDs or additional error responses, replace the example above with this version. It assumes that a missing player already maps to HTTP 404.

```kotlin
import kotlinx.serialization.Serializable
import neton.core.annotations.Controller
import neton.core.annotations.Get
import neton.core.annotations.PathVariable
import neton.doc.annotations.*

@Serializable
data class PlayerInfo(
    @Description("Player ID") val id: String,
    @Description("Display name") val name: String
)

@Controller("/players")
@Tag("Players")
class PlayerController(private val logic: PlayerLogic) {
    @Get("/{id}")
    @Operation("Look up a player", id = "players.get")
    @Response(404, "Player not found")
    suspend fun detail(@PathVariable id: String): PlayerInfo = logic.detail(id)

    @Hidden
    @Get("/internal/count")
    suspend fun count(): Int = logic.count()
}
```

Explicit descriptions take priority over KDoc. `@Response` documents an actual outcome. `@Hidden` only affects documentation visibility. Internal routes still require authorization. The application controls validation, serialized names and authentication.

## Choose how to publish

Production and unknown environments leave documentation routes disabled by default. Generate static files and a compatibility report during the build and omit `doc()` at deployment. For online publication, explicitly protect the page, assets and JSON together. Supply a verifiable contract or a recorded exclusion for any route the generator cannot describe.

[Design and acceptance checklist (Chinese)](https://github.com/netonframework/netonframework.github.io/blob/main/docs/zh-hans/spec/doc.md)
