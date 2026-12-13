# 消息处理与协程调度

> 1.2.0 r36 候选规范 · N12-17。依赖 [Service](./service.md) 和 [网络接入](./network-integration.md)。支持无网络服务。

## 生命周期与装配

- 每代 Service 构造时可注入 ServiceContext，含应用、名称、代次、日志、作用域和执行资源。run 返回、初始化失败或取消时取消并等待本代子任务，随后 stop。重启不复用旧作用域。应用共享执行资源，借用调度器的视图不关闭底层线程池。
- KSP 将 @Handler、@Dispatcher 与 @Logic 按构造依赖排序，应用级实例在 freeze 前绑定。共享实例须可并发调用。禁止直接注入 ServiceContext、ServiceReadiness、会话或服务实例到共享对象。服务私有对象由该代服务构造和回收。
- 入口只传上下文和业务消息。可直接用 ServiceContext，或由应用创建 SessionContext<U>，提供 service、id、可空 user。认证、撤销、重连和用户状态由应用管理。可选 MessageSender 由适配器串行回写。无 MessageContext，无固定消息头。

## 调用与资源边界

1. 连接归属 Reactor。复用 Neton IO Decoder、Encoder、Framed。半包保留，限制帧长。只移交独立数据，不移交流或可复用缓冲区。
2. MessagePipeline 按声明顺序调用 MessageInterceptor，允许短路。MessageDispatcher 决定路由，MessageHandler 调用注入的 Logic。返回类型由业务选择，允许 Unit 或空响应。异常和取消向调用者传播。
3. DIRECT 留在调用上下文，WORKER 用应用共享调度器运行整条业务链，完成后回到调用上下文写出。阻塞调用显式隔离。默认每连接顺序处理，跨连接并发。限制执行并行度、在途数量和排队容量，队满明确拒绝。许可覆盖挂起并在退出时释放。连接数、读写预算由适配器限制。
4. 先停止接收，再限时排空、取消和回收。P2 [本地 Actor](./actor.md) 和 P3 远程 msgtrans 另行验证，不作为 Worker 前置条件。

## TODO 与验收

- [ ] MSG-01 P0 验证 ServiceContext 隔代更新、旧任务退出和应用依赖复用。
- [ ] MSG-02 P0 验证 KSP 自动注入、依赖顺序、循环和生命周期错误。
- [ ] MSG-03 P0 验证中间件顺序、认证短路、取消、异常、超载和许可回收。
- [ ] MSG-04 P0 自定义 TCP 协议验证半包、粘包、非法长度、会话隔离、Worker 处理和 Reactor 回写。
- [ ] MSG-05 P1 HTTP 与 TCP 共用 Logic 和缓存，验证跨入口可见性和退出后端口释放。
- [ ] MSG-06 P1 记录并发连接、背压、延迟分位数和进程内存，区分本机样本与生产容量。
