# 消息处理与协程调度

> 1.2.0 r36 候选规范 · N12-17。依赖 [Service](./service.md) 和 [网络接入](./network-integration.md)。支持无网络服务。

执行位置、预算和同进程运行边界遵循 [N12-20 并发规范](./concurrency.md)。

## 生命周期与装配

- @Handler 专用于 Net 消息分发（包括进程内协议管线），不要求实际监听网络端口。可靠事件使用独立的类级 [@EventHandler](typed-architecture.md)，不进入 MessageDispatcher。

- 每代 Service 构造时可注入 ServiceContext，含应用、名称、代次、日志、作用域和执行资源。run 返回、初始化失败或取消时取消并等待本代子任务，随后 stop。重启不复用旧作用域。应用共享执行资源，借用调度器的视图不关闭底层线程池。
- KSP 将 @Handler 与 @Logic 按构造依赖排序，应用级实例在 freeze 前绑定。共享实例须可并发调用。禁止直接注入 ServiceContext、ServiceReadiness、会话或服务实例到共享对象。服务私有对象由该代服务构造和回收。
- 入口只传上下文和业务消息。可直接用 ServiceContext，或由应用创建 SessionContext<U>，提供 service、id、可空 user。认证、撤销、重连和用户状态由应用管理。可选 MessageSender 由适配器串行回写。无 MessageContext，无固定消息头。

## 调用与资源边界

1. 连接归属 Reactor。使用 [neton-net](./network-integration.md) 时，由 Service.init 创建 MessageEndpoint，传入 Codec 与 MessageDispatcher，连接阶段绑定流。底层也可直接使用 Neton IO。半包保留，限制帧长。只移交独立数据，不移交流或可复用缓冲区。
2. MessagePipeline 按声明顺序调用 MessageInterceptor，允许短路。MessageDispatcher 决定路由，MessageHandler 调用注入的 Logic。返回类型由业务选择，允许 Unit 或空响应。异常和取消向调用者传播。
3. DIRECT 留在调用上下文，WORKER 用应用共享调度器运行整条业务链，完成后回到调用上下文写出。阻塞调用显式隔离。默认每连接顺序处理，跨连接并发。限制执行并行度、在途数量和排队容量，队满明确拒绝。许可覆盖挂起并在退出时释放。连接数、读写预算由适配器限制。
4. 先停止接收，再限时排空、取消和回收。P2 [本地 Actor](./actor.md) 和 P3 远程 msgtrans 另行验证，不作为 Worker 前置条件。

## TODO 与验收

- [x] MSG-01 P0 验证 ServiceContext 隔代更新、旧任务退出和应用依赖复用。
- [x] MSG-02 P0 验证 KSP 自动注入、依赖顺序、循环和生命周期错误。
- [x] MSG-03 P0 验证中间件顺序、认证短路、取消、异常、超载和许可回收。
- [x] MSG-04 P0 自定义 TCP 协议验证半包、粘包、非法长度、会话隔离、Worker 处理和 Reactor 回写。
- [x] MSG-05 P1 HTTP 与 TCP 共用 Logic 和缓存，验证跨入口可见性和退出后端口释放。
- [x] MSG-06 P1 记录并发连接、背压、延迟分位数和进程内存，区分本机样本与生产容量。

## 本机验收记录 · 2026-12-13

[框架实现 d0494577](https://github.com/netonframework/neton/commit/d0494577f6e44d8fe777bbf8fb02404765042b17) 对应的修改在 macOS ARM64、Kotlin/Native 2.4.21、Gradle 9.7.1 下验证。使用离线依赖与 `-Pnetonstream.local=false`，IO 使用 com.netonstream:io:0.4.1。验证后变基合入独立的 Saga 提交，受测文件未变。

- MSG-01～03 覆盖 ServiceContractTest、ServiceProcessorTest 和 MessagePipelineTest。Core Native 108 项、HTTP Native 346 项、KSP 80 项通过，Core 和 KSP 的 ABI 检查通过。service-basic 执行成功。
- MSG-04～05 按 [混合示例说明](https://github.com/netonframework/neton/tree/d0494577f6e44d8fe777bbf8fb02404765042b17/examples/service-http-tcp) 运行回环脚本。两个 Reactor 顺序处理各自连接，TCP 写入后 HTTP 读取同一内存值。半帧等待中发送 SIGTERM，进程正常退出，两个端口均能重新绑定。原始 service-tcp 的二进制回显和端口冲突测试通过。
- MSG-06 在 Debug 可执行文件上将管道限制为 2 个在途、1 个排队。48 条连接各读 50 次，2347 次成功、53 次 BUSY，成功请求 p50 1.714 ms、p99 5.009 ms。并发前后 RSS 为 21312 和 25776 KiB。压力解除后新连接读写正常。单次本机采样仅供复现，未验证持续负载、生产容量、真实身份认证、Redis 或其他平台。

## N12-18 消息执行策略与观察（r37）

保留原 MessagePipeline 构造方式，新增可选 MessagePolicy。入口仍只传上下文和业务消息。网络库、身份、协议错误码和响应编码由应用选择。

- **MSG-07 P0** 排队和执行可分别指定有限正时长，默认均不设期限。排队从取得容量到取得执行许可，执行从取得许可到返回结果，含 Worker 调度、拦截器、分发与 Handler。队满立即拒绝。区分两个阶段的超时，保留外层及业务内部的取消。所有退出路径归还许可，支持空响应。超时采用协作式取消，不撤销已发生的写入，不自动重试。
- **MSG-08 P0** 应用提供同步错误映射器，按协议处理业务错误、过载、不可用和超时。缺省原样传播。映射在调用方执行，不捕获协程取消和致命错误。认证和权限仍可由拦截器短路。分帧与编解码错误交给连接适配器。
- **MSG-09 P1** 共享 @Handler 允许普通类和多个命名方法。Dispatcher 必须实现 MessageDispatcher，显式选择方法。保留 MessageHandler 接口。用真实 KSP 示例验证两种形式，禁止将短生命周期依赖注入共享实例。
- **MSG-10 P1** 管道暴露在途和等待数量，观察回调每次分发至多一次，包含耗时和业务链原始结果分类。应用可据此汇总成功、拒绝、失败、取消和分阶段超时。服务注册表提供运行状态、代次、重启次数和准入状态。观察失败不能改变业务结果。默认不采集原始消息、用户标识或异常文本。
- **MSG-11 P1** 应用共享 Worker 和阻塞调度器，允许显式注入 CPU 或业务专用调度器并限制并行度。默认复用协程调度资源。专用线程由提供方回收，Core 不为每个服务创建线程池。

### 接入方式与验证记录

`MessagePolicy<R>` 的 `queueTimeout`、`executionTimeout` 使用 Kotlin Duration。通过 `mapFailure` 把应用已知的 Exception 映射到 R，其余重新抛出。MessageTimeoutException.phase 区分 QUEUE 和 EXECUTION。同步 `observe` 回调接收 MessageCompletion，outcome 记录映射前的结果，elapsed 记录调用方分发总耗时。仅在配置观察器时读取单调时钟。管道的 `inFlight` 和 `queued` 是并发采样值，不能用作同步屏障。

`ServiceRegistry.status` 通过 StateFlow 暴露按服务名索引的最新 ServiceStatus，包括 state、generation、restarts 和 accepting。诊断消费方应使用 accepting 判断是否开放准入，逐代终止记录仍订阅 ServiceTerminated。应用可绑定 `NetonExecution(cpu = Dispatchers.Default.limitedParallelism(2))` 并显式切换到 `execution.cpu`。默认 cpu 与 worker 相同。

2026-12-13 在 macOS ARM64 上验证 [框架提交 f07a0ca1](https://github.com/netonframework/neton/commit/f07a0ca1f5fd6401b66f1410eb761496b89c6bc3)。Kotlin/Native 2.4.21、Gradle 9.7.1、离线依赖。Core 120、HTTP 346、KSP 80 项通过，Core 与 KSP 的 ABI 检查通过。MessagePolicyTest、ServiceRecoveryTest 覆盖许可归还、空响应、嵌套取消、观察失败、服务状态、CPU 选择、在途排空及外层超时后的生命周期顺序。最后一项以模拟数据库生命周期验证，未测量真实连接池关闭时间。

[HTTP + TCP](https://github.com/netonframework/neton/tree/f07a0ca1/examples/service-http-tcp) 使用普通多方法 Handler，在内存和独立 Redis + SQLite 两种入口下验证空值业务错误后同一连接继续读写。[msgtrans 示例](https://github.com/netonframework/neton/tree/f07a0ca1/examples/service-msgtrans) 验证接口式 Handler。回显和纯服务示例通过。四个示例及存储版本完成 Linux x64 交叉链接，实际运行以对应提交的 CI 为准。
