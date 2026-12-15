# API documentation with doc

::: warning 1.2.0 source preview
Use matching Core, HTTP, KSP and Doc sources. The module is unpublished. Production and unspecified environments do not serve online docs.
:::

Add the optional project dependency to the application. Enable contract generation in each controller module. Existing HTTP annotations stay unchanged.

```kotlin
kotlin.sourceSets.commonMain.dependencies {
    implementation(project(":neton-doc"))
}
ksp {
    arg("neton.contractMetadata", "true")
    // arg("neton.doc.includeKDoc", "true")
}
```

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

Defaults come from `application.name` and `application.version` in application.conf. If either is missing, replace `doc()` in the same launch block with explicit values.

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

Start with an ordinary controller. KSP contributes the route bindings and serialization descriptors. The assembled contract uses the final mounted path. KDoc is private by default.

```kotlin
@Controller("/players")
class PlayerController(private val logic: PlayerLogic) {
    /** Look up a player */
    @Get("/{id}")
    suspend fun detail(@PathVariable id: String): PlayerInfo = logic.detail(id)
}
```

For grouping, stable IDs and a success description, use the following example.

```kotlin
import kotlinx.serialization.Serializable
import neton.core.annotations.Controller
import neton.core.annotations.Get
import neton.core.annotations.PathVariable
import neton.doc.annotations.*

@ApiModel("Player information")
@Serializable
data class PlayerInfo(
    @ApiField("Player ID") val id: String,
    @ApiField("Display name") val name: String
)

@Controller("/players")
@ApiTag("Players")
class PlayerController(private val logic: PlayerLogic) {
    @Get("/{id}")
    @ApiOperation("Look up a player", id = "players.get")
    @ApiResponse(200, "Player details", PlayerInfo::class)
    suspend fun detail(@PathVariable id: String): PlayerInfo = logic.detail(id)

    @ApiHidden
    @Get("/internal/count")
    suspend fun count(): Int = logic.count()
}
```

Explicit descriptions take priority over KDoc. `@ApiResponse` documents an actual outcome. `@ApiHidden` only affects documentation visibility. Internal routes still require authorization. The application controls validation, serialized names and authentication.

## Build static documentation

This example uses one application, default mounts and no authentication. Run it from an export entry point and redirect stdout to export.jsonl. Include every contributing module and verify the resolved mounts, security and route inventory. Unsupported status codes and unverified bindings block export.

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

The packager verifies the pinned Scalar 1.88.0 npm archive with SHA-256. Supply `--archive /path/to/scalar-api-reference-1.88.0.tgz` for offline use. Serve only `build/reference/public/` over HTTP. For online development, copy its `doc-assets/` into the application working directory and launch with `NETON_ENV=dev`. No CDN is required.

Use `--baseline old/openapi.json` to compare structural digests. Keep report.json private because it records hidden paths and reasons. A change requires review. The report alone cannot establish compatibility.

The payment fixture uses `@Query("ref_id") @ApiField("Reference", example = "1") id: Long`. Missing or invalid numbers result in HTTP 400, documented with `@ApiResponse(400, "Invalid reference")`. Batch queries use `@Query ids: List<Long>` with `?ids=1&ids=2`. Custom 404 mappings are pending.

[Design and acceptance checklist (Chinese)](https://github.com/netonframework/netonframework.github.io/blob/main/docs/zh-hans/spec/doc.md)
