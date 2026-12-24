# Neton Doc · API 契约与文档服务

> 1.2.0 · N12-03 · 源码预览，尚未发布。本文定义公共入口和模块职责。[路线图 §11.3.1](./roadmap-1.2.0.md) 继续约束 HTTP 映射、构建摘要、兼容性和 OA-01～28 验收。[用法与示例](../guide/api-docs.md)

## 1. 现状与目标

框架从 `5bbd4fde` 的 HTTP 契约导出器演进。旧 ControllerWireMetadata 保持兼容，新版生成的 ControllerWireV2 额外提供说明和绑定信息。在线和离线共享 HTTP 的挂载解析、鉴权检查、schema 生成与 OpenAPI 3.2.1 渲染。未开启契约生成的应用仍可独立链接。

本设计新增可选模块 `neton-doc`，统一入口为 `doc()` 和 `doc { }`。配置文档时无需选择协议格式。OpenAPI 是首个 HTTP 导出器，Scalar 是首个交互界面。两者分别消费契约模型和已导出文档。应用仍以真实路由、DTO、序列化与运行策略为权威来源。

## 2. 公共入口与缺省行为

```kotlin
import neton.application.Neton
import neton.http.http
import neton.doc.doc

fun main(args: Array<String>) = Neton.run(args) {
    http()
    doc {
        title = "MMORPG Server API"
        version = "1.0.0"
    }
}
```

| 调用 | 约定 |
|---|---|
| 未调用 `doc` | 无文档路由、扫描、后台任务或 UI 资源加载。仍可单独构建静态产物 |
| `doc()` 或 `doc {}` | 使用应用配置 application.name 和 application.version。默认生成 OpenAPI JSON，并选择 Scalar 展示 |
| `doc { title = …; version = … }` | 逐项覆盖应用配置。`description` 可选。无法解析非空名称或版本时构建失败并提示显式填写 |
| `openApi { path = … }` 和 `scalar { path = … }` | 只在 `doc` 内配置。默认路径分别为 `/openapi.json` 和 `/docs`。修改 JSON 路径后 UI 自动跟随 |

`version` 是业务 API 版本，独立于框架版本和导出格式版本。每个应用只装配一次 `doc`。首版不提供顶层 `openApi {}` 别名。`doc` 不隐式启动 HTTP 监听器。离线导出不需要运行服务器。

### 在线发布

- 首版仅显式开发环境默认挂载上述两个 GET 入口。生产和未知环境默认都不挂载，调用 `doc()` 不能单独开启生产访问。若要生产在线访问，须显式启用受保护的文档路由组并验证 JSON、页面和资源使用相同访问策略。策略无法验证时拒绝挂载。公开静态发布也须单独审核。
- 沿用现有 HTTP 监听器和路由生命周期。先解析最终挂载、受众、环境与安全策略，再统一注册。重复安装、路径冲突、在线缺少 HTTP 或制品与部署配置不一致均在接流量前失败。不得覆盖业务路由。文档自身的路径列为有原因的系统排除项，避免递归导出。
- 预生成 JSON 与固定版本的本地 Scalar 资源按需读取。请求时不执行 Controller、不重新运行 KSP、不访问外部 CDN。文档默认仅供阅读，示例执行需另行授权。清理描述中的不可信标记，禁止真实票据、用户数据与内部权限清单进入产物。

## 3. 契约流向与依赖边界

```text
Controller + DTO + KDoc → neton-ksp → 模块契约片段 ┐
类型化路由 DSL + 显式贡献者                         ├→ 最终装配 → Neton Contract Model
实际挂载 + 绑定 + 校验 + 响应 + 安全策略             ┘                  ↓
                                                           HTTP → OpenAPI → Scalar
```

| 所有者 | 责任 |
|---|---|
| `neton-core` | 基础契约贡献接口、模块与生命周期。无需依赖 UI 或 OpenAPI 库 |
| `neton-ksp` | 提取声明、KDoc 和源码位置，生成可跨模块聚合的版本化片段。按全限定名识别可选注解，无反射 |
| `neton-http` | 提供已解析的 HTTP 挂载、参数绑定和实际响应、安全语义。保留内部适配器兼容测试 |
| `neton-doc` | 拥有模型、注解、聚合校验、导出器、静态产物和可选在线适配。可依赖 HTTP，禁止 HTTP 反向依赖 Doc。复用已有映射，避免两套生成器 |
| `neton-net` | 保留独立协议的贡献扩展点。TCP、WebSocket、RPC 消息不伪装成 HTTP 操作 |

模型公共部分保留稳定身份、受众、说明、来源和 schema 引用。HTTP 专有部分保留方法、路径、参数位置、媒体类型、状态与认证组合。导出器声明可支持的协议和特性，无法无损表达时报告具体缺口。AsyncAPI、Markdown、Swagger UI 和 TypeScript、Kotlin、Swift SDK 作为后续独立扩展，未列入首版交付。

## 4. 可选注解

包名 `neton.doc.annotations`。无文档注解时，对于能验证的路由仍产生可用契约。保留六个 Api 前缀名称，不提供短名别名。绑定注解保持不变。ApiField.example 必须能按实际类型校验，ApiHidden 可记录排除原因。

| 用法 | 位置与规则 |
|---|---|
| `@ApiTag("角色管理")` | Controller 分组，按类、操作顺序合并标签并稳定去重，路由组用于决定挂载位置 |
| `@ApiOperation("查询角色", id = "players.get", description = "…", tags = ["角色"])` | 方法。首参数为 summary，其余可选。缺省 ID 从稳定挂载身份派生，显式 ID 冲突时拒绝构建 |
| `@ApiModel("角色信息")` | DTO 或枚举说明，不改变 schema 身份与传输格式 |
| `@ApiField("角色编号")` | 已绑定参数、可序列化属性、枚举成员及对应构造参数。按最终 wire 字段合并，冲突报告两处来源 |
| `@ApiResponse(400, "请求参数错误")` | HTTP 方法，可重复。200 可选 `body = PlayerInfo::class` 核对实际返回类型，400 沿用框架错误体。当前支持成功 200 和可证明的参数或 JSON 绑定错误 400，其他状态拒绝导出 |
| `@ApiHidden` | Controller 或方法。从选定受众文档排除并保留来源及原因。类级隐藏覆盖方法。运行时路由与授权不变 |

KDoc 默认仅供开发使用。显式启用构建选项 `neton.doc.includeKDoc=true` 后才允许回退，非空显式说明优先。方法首段补摘要，余文补描述，`@param` 与 `@property` 补字段说明。缺失时保留结构，不编造业务意图。`@Deprecated` 表示弃用。`@SerialName` 决定传输名称，`@Transient` 不导出。文档注解无权调整绑定、校验、鉴权、响应码或媒体类型。路径和类型不重复声明。对有泛型或自定义序列化的响应，类型令牌不足时要求经过验证的显式映射。

## 5. 当前实现边界与验收

2026-12-15 本地源码验证。模块尚未发布到 Maven，以下结果只覆盖列出的配置。

| 项目 | 可复现的结果 | 仍需验收 |
|---|---|---|
| DOC-01 | `neton-doc` 依赖 HTTP 和 Core，复用注册表与渲染器。离线只调用 ContractRouteContributor，不执行模块初始化、构造器和 handler。旧 HTTP 样本的外部客户端和 link inventory 检查通过 | 跨协议与 typed DSL 贡献仍按 §11.3.1 跟进 |
| DOC-02 | 六注解、显式 ID、SerialName、字段说明、隐藏原因、重复状态检查。KDoc 开关切换后，摘要和参数说明按预期变化，关闭后恢复相同字节，结构摘要相同。支付工程临时副本验证第三方同名注解、属性冲突、响应类型错误、增删 Controller 和缓存恢复 | 跨模块、跨目标删除和缓存恢复矩阵 |
| DOC-03 | 生成两行 JSON，首行是文档，次行是私有覆盖记录。打包脚本输出静态页面、本地资源、兼容性初筛与摘要 | 依赖图绑定与完整兼容性分类仍需独立发布门禁。未贡献的动态 DSL 无法通过离线扫描发现 |
| DOC-04 | macOS ARM64 实测显式 dev、缺省、prod、未知环境和路径覆盖。检查 JSON、页面与脚本，隐藏业务路由可独立请求。挂载冲突与未解析安全策略拒绝导出。Chromium 静态页面可见支付操作，加载时无外部请求，AI、客户端与执行按钮关闭 | 停机后的资源回收指标和受保护生产发布；本版生产始终关闭 |
| DOC-05 | neton-application/tests/typed 编译支付模块 784cd222 的 moneyDeliveryOf 并加载真实 PostgreSQL schema。Redocly 2.84.0 校验和生成客户端，TypeScript 5.9.3 strict 编译，真实 HTTP 验证单笔、批量、错误和别名 | Doc 测试源码已交叉编译到 Linux x64、Linux ARM64、MinGW x64。[支付联测与 KSP 增量验收](./release-evidence/2026-12-19-phase1.md)已在 macOS ARM64、Linux x64 和 Windows x64 通过。[OA-01～28 逐项证据与缺口](./release-evidence/2026-12-19-doc05.md) |

### 多轮生成和编译诊断

内置处理器以本次 KSP 的 `CodeGenerator` 对象身份共享片段，只在本次编译内再按 moduleId 分组。两个同名模块即使处在同一个 JVM，也各自维护导入、注册、统计、顶层声明和路由。处理完成或出错后释放本次关联。弱引用仅用于回收中断后遗留的关联。旧 `ModuleFragmentSink` 的静态访问入口保留二进制签名，其独立数据不会注入框架内置处理器。外部处理器应生成带注解的源码。

同次 KSP 调用内，Controller 以全限定名去重。早轮缺少 DTO 时延后处理，在新一轮重新取得符号。生成器重新构建路由片段并保留其他领域的贡献，结束时只写出一份注册和模块入口。运行入口、离线入口都委托同一份路由代码。输出按全部源文件聚合，Gradle 缓存命中直接恢复生成文件。该方案增加了无关源文件改动时的重建范围。模块锚点及约定 bootstrap、migration 仍在首轮识别。

- 类型始终无法解析时报告 `NETON_CONTROLLER_UNRESOLVED`，检查列出的 Controller 及 DTO 的生成依赖。
- 开启 `neton.contractMetadata` 时，同一编译单元重复声明非空 `@ApiOperation.id` 报 `NETON_DOC_DUPLICATE_ID`，包含两处方法和源码行。跨模块及隐式 ID 仍在最终装配校验。
- 合并类与方法注解后，匿名与强制登录、新鲜认证或权限约束并存时报 `NETON_DOC_SECURITY`。部署时的有效安全策略仍由 profile 验证。

### 类型化 DSL

`neton-routing` 提供静态无输入的 `getJson(path, serializer, handler)`。运行时用传入的 serializer 编码 JSON 并输出默认字段，离线读取同一 serializer 的 descriptor。应使用与实际 JSON 形状一致的生成式 serializer。字段别名、响应信封和挂载规则复用 Controller 的导出路径。普通动态路由缺少 wire 信息时拒绝导出，未注册到离线入口的动态来源仍需应用显式声明。

分组内的静态 `group("shop") { getJson("/orders", codec) { orders() } }` 复用同一个路由工厂。组前缀为 /shop，若挂载 /v1 则导出 /v1/shop/orders，与声明相同路径、组及响应的 Controller 等价。路由组本身不生成业务标签。分组内暂不提供路径参数重载。

静态 GET 可传 `tags = listOf("Payment", "Receipt")`，与 Controller 的类标签、方法标签使用相同顺序。标签去首尾空白、忽略空值并保留首次出现的位置。注册后修改调用方列表不会改变文档。嵌套组逐层拼接前缀，只用最外层组选择挂载和鉴权。标签描述冲突列出最终路径。空类标签的描述不能附到方法标签上。

KSP 遇到有默认值且无校验规则的序列化 `@Transient` 属性时跳过其内部类型，生成文档和实际 JSON 都必须省略该属性。可见属性继续检查真实 codec。旧清单仅在含有效文件名和正行号时视为有坐标，方法签名的括号不算坐标。显式 ID 跨模块在装配时检查，隐式 ID 在挂载后检查，冲突须同时给出两个端点。

启用契约生成且消费端提供 `ControllerWireSource` 时，KSP 为每个有位置的处理器生成可选的源码定位方法。仅异常诊断读取文件名及行号，不记录绝对路径，不写入 OpenAPI，不参与 operationId。无此接口的旧依赖保留处理器名、组和最终路由。构建时挂载后报出重复 ID 的双方来源。

### 绑定错误与实际响应

- 可证明的参数拒绝自动生成 HTTP 400，`@ApiResponse` 可改说明。带 JSON 请求体时，媒体类型拒绝对应 10102，解码失败对应 10105。必填参数或可映射的校验规则可返回 10100。错误码按有效分支生成 const 或 enum。错误响应使用 application/json。HEAD 不生成错误内容体。
- 安全替代项按 OR 求值，每一项内的凭据按 AND 求值。匿名分支使用空对象。绑定取决于实际认证器，不能通过名字推导凭据关系。Kotlin 字符串长度、整串正则与邮箱校验不能直接映射为 JSON Schema 的长度、pattern 或 format，缺少精确映射时拒绝导出。
- 导出时，凭据组合与失败响应分别验证。内部装配层使用 `OpenApiProfile.authenticationFailures`，键为挂载后的 RouteEndpoint。仅在启用安全、实际需要认证且已有 securityBindings 的端点声明。未提供映射时不凭 scheme 猜测 401，Controller 无须新增注解。
- 默认拒绝使用 `AuthenticationFailure.Default`，对照 401、application/json、code 10000 和 data 为 null 的信封。认证器定制 `unauthenticatedResponse` 时可用 `AuthenticationFailure.Raw(status, mediaType, schema)` 描述一个已验证的 4xx。媒体类型只填 type/subtype，schema 描述原始正文。HEAD 不生成 content。缺失端点、匿名路由、重复状态、空 schema 或无效媒体类型拒绝导出。静态声明不执行认证器，验收必须对照真实网络响应。
- 例如相同返回类型的两个端点，一个使用默认 401，另一个返回 403 text/plain。后者只声明原始字符串。按请求动态变化的多个挑战、任意异常改写与响应头不自动推断，须显式验证或排除。
- 返回值与已提交的原始响应分别描述。静态声明须匹配状态码和媒体类型。独立编码器、流式处理器等缺少有效元数据时必须显式排除或提供可验证的契约。已提交后抛错不能追加第二份错误响应。

同一方法的 @ApiResponse 状态不得重复。重复声明编译报 NETON_DOC_DUPLICATE_RESPONSE 并列出两处位置。空白说明、非 200/400 状态、400 自定义 body 在编译期拒绝。最终装配再核对 400 是否由绑定或校验产生，并排除 HEAD。旧二进制与手工贡献的元数据仍须经过导出检查。

单个必填 String 路径段可以用 `getJson("/billing/{id}", "id", ReceiptView.serializer()) { ReceiptView(it) }`。注册时要求占位符完整占一个路径段、名称与参数一致且仅出现一次。运行时读取路由已解码的 HandlerArgs，离线按相同的 PATH 名称和响应描述导出。多个必填 String 段使用同一重载族，例如 `getJson("/billing/region/{region}/{id}", listOf("region", "id"), ReceiptView.serializer()) { ReceiptView(it.getValue("id")) }`。注册时复制参数列表，拒绝空列表、重复、遗漏、顺序不符和非完整占位符。处理器按名称读值，路径优先于同名查询。数值转换、查询和请求体继续交给 Controller。

启用契约生成后，KSP 对实际绑定名检查空白、重复、路径占位符缺失和被路径遮蔽的查询参数，Header 名忽略大小写。报错 `NETON_DOC_BINDING` 定位到参数。模块路由清单携带显式 operationId，应用只检查选中的模块。冲突时 `NETON_DOC_DUPLICATE_ID` 列出两个模块及方法来源。旧清单缺少 ID 时按空值读取。隐式 ID 取决于最终挂载路径，离线导出再检查全部 ID，冲突提示含两个端点及可用的处理方法。

源码可见的生成式泛型 DTO 按具体类型实参解析属性与说明。例如 `ReceiptPage<ReceiptView?>` 的 `List<T>`、`List<List<T>>` 和 `Map<String, T>` 均保留元素或值的可空性。Map 导出为 object，additionalProperties 使用实际值描述，键只接受非空 String 类型，数值键与可空键拒绝推断。连续列表按每层消耗深度预算，重复 DTO 声明仍按递归拒绝。序列化器的实际 descriptor 决定字段类型。仅对 Long 属性显式允许 kotlinx.serialization.builtins.LongAsStringSerializer，配合 @SerialName("next_id") 输出十进制字符串。普通 Long 查询仍按整数解析，JavaScript 客户端应遵守安全整数范围。星投影、未知 codec 与无法验证的递归结构不推断。

### 映射规则

- `@Query("ref_id") id: Long` 的传输名是 ref_id。支持 String、Boolean、Int、Long 和重复键 List，Int 与 Long 的标量及列表元素与 DTO 共用有符号 32/64 位上下界，数组用 form/explode。单值读取首值，空白视为缺失。不可空且无缺省的必填数字缺失或格式错误返回 400；可空与有缺省值的参数继续使用原转换器的行为。无法证明的默认值、类型和绑定会阻止导出。
- Header 与 Cookie 仅导出已验证的 String 绑定。Header 名忽略大小写，重复读取首值，缺失时可空参数为 null、不可空参数为空串，均标为可选。Cookie 缺失时不可空参数返回字段级 400，可空参数为 null。同一 Cookie 头内重复键取末值。两者保留显式空串。带 Kotlin 缺省参数时拒绝推断。只有实际可拒绝的绑定允许声明相应 400。
- 普通生成式 Serializable DTO、枚举与列表从 serializer 描述推导结构。别名按 wire 字段合并，枚举说明用 x-enum-descriptions。未验证的自定义 serializer、未映射校验、复杂泛型不推断。仅有文档注解不产生运行期校验。
- 200 沿用真实 ApiEnvelope 和返回类型。400 只允许框架已知的参数校验、JSON 解码和媒体类型拒绝映射，错误 data 为 null，字段错误在 errors。重复状态、伪造错误体、未知响应或未证明的鉴权映射均失败。
- 静态发布只部署 public 目录。report.json 含私有路径和排除原因。只有来自同一目标、同一挂载与安全配置的结果才可比较。结构摘要用于比较 OpenAPI 结构，不能证明二进制、运行期中间件和依赖图一致。完整发布继续使用 openapi_bundle.py 与 Gradle link inventory。

### 独立路由清单

对动态注册和跨模块应用，给 tools/ci/neton_doc.py 传入 `--inventory mounted.json`。输入为应用独立维护或从真实最终挂载采集的 UTF-8 JSON 数组，包含文档范围内所有业务端点和明确排除的端点。例如：

```json
[
  {"method":"GET","path":"/payment/{kind}"},
  {"method":"GET","path":"/payment/internal/status","excluded":"diagnostic"}
]
```

按方法和最终路径比较集合，排除原因也须一致。缺少贡献、多余操作、重复键或排除策略漂移都会阻止发布完成记录。独立清单的摘要只进入私有报告。不要用本次导出的 coverage 反向生成清单。省略该参数时仍检查文档和导出台账内部一致性，但无法发现两者同时遗漏的路由。

### 静态目录完整性

`package_doc` 开始时移除上次的私有完成记录，在临时目录生成文件，再复制到输出目录并逐一核对。最后原子替换 `report.json`。发布前用 `verify_package(target)` 检查 `publicSha256` 对应的完整文件集合，包括 index.html、openapi.json、doc-assets/scalar.js 和 doc-assets/LICENSE。缺件、额外文件、符号链接、摘要不匹配或没有报告均拒绝使用。只部署通过验证的 public 目录。

此处原子替换的是完成记录，整个目录没有原子切换。每次构建使用独立输出目录，不能将正在写入的目录直接作为在线站点。报告与文件来自同一受信构建，摘要不提供签名认证。

## 契约发布与消费验收

静态文档和构建产物共用 `openapi_bundle.parse_document`。入口接收 Neton 导出的 UTF-8 OpenAPI 3.2.1，单文档最多 16 MiB。拒绝重复 JSON 键、未知结构字段、外部和悬空 schema 引用以及替代解析基址。递归模型使用已声明的本地引用，不递归展开。属性名与 schema 关键字分别处理。例如业务字段可命名为 description。结构校验限定于导出子集，规范合法性仍由外部校验器验证。

提供同配置 baseline 后，私有 report.json 的 changes 按路径与方法记录 added、removed、request、response、security、operation。共享定义变化标为 components，须检查引用方。参数由可选改为必填时先检查旧调用者，响应新增状态时检查客户端分支。review-required 表示需要审查，不能由摘要单独判定兼容。仅修改说明不会改变运行结构摘要。报告与排除清单不得随 public 发布。

### Durable 写入的客户端约定

以支付通知为例。客户端为一次逻辑提交生成一个稳定的业务键，保存原始请求和键。服务端明确约定该键如何映射到 Submission.key，不能由文档生成器推测中间件已安装。

| 方式 | 可以确认的结果 | 客户端下一步 |
| --- | --- | --- |
| 独立 submit | 返回 SubmissionReceipt 表示本地已提交并接收，operationId 可用于关联 | 继续查询投递或业务结果，不能据此显示支付已完成 |
| 事务 enqueue | EnlistedMessage 仅说明已加入事务 | 等外层事务提交后才能告知已接收。提交时断连按未知处理 |
| Saga | 启动回执仅表示流程已接收 | 按流程身份查询终态，分别显示已完成、补偿中、已补偿或需要人工处理，补偿不等同于成功 |
| 超时或断连 | 结果未知，不能推断失败或回滚 | 以原键查询。Found 复用回执，NotFound 仅允许按约定用同键同内容重投，Unknown 继续核对，Expired 进入人工对账 |

例如红包发放后通知请求超时，先通过授权的状态接口查询原操作，服务端按相同作用域调用 `findSubmission(key)`。只有支付账本或业务状态明确确认后才展示已完成。生成客户端默认不能因响应丢失自行更换键或重放写入。业务主动开启重试前必须核对接口的幂等约定、期限和请求内容。

逐项证据、适用范围和未完成条件见 [OA-01～28 验收矩阵](./release-evidence/2026-12-19-doc05.md)。


### 模块来源与说明冲突

选中模块装配时检查清单中匿名与鉴权、权限、freshAuth 的互斥关系。重复的显式 operationId 同时报告两端模块、来源、方法和路径。旧清单只有处理器名时附带模块入口并标记 source unavailable，不推测行号。未携带 ID 的清单仍依赖挂载后检查。

同一字段的构造参数和属性注解内容相同只保留一次，冲突时 NETON_DOC_FIELD_CONFLICT 列出两个注解的文件名及行号。类标签在前，方法标签按声明顺序去重。路由组继续决定挂载位置。
