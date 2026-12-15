# 常驻服务接入网络库

> 1.2.0 开发版关联边界见[类型化业务协作](./typed-architecture.md)。Net 的 @Handler 继续通过 MessageDispatcher 显式调用。可靠订阅按稳定目标、事件名和版本分发，不依赖 Net 连接。

> 1.2.0 候选规范 · N12-15 / N12-12。与 [Service](./service.md) 配合使用。首个验收目标为 Neton IO TCP。

## 接入边界

1.2.0 新增可选模块 `com.netonstream:neton-net`。普通 NetonService、原始字节服务和自带协议栈的服务可独立运行。使用 MessageEndpoint 时必须在代码中传入双向 Codec 和实现 MessageDispatcher 的策略。配置只能提供端口及预算等参数。Core 保持传输无关，neton-net 复用 IO 的 Buffer、Decoder、Encoder 和 IoStream。

## 1.2.0 写入背压与期限

每条连接只有一个读者，写入在同一传输所有者上串行执行。NetworkPolicy 可选。默认允许一个写者与 15 个等待者。每笔发送保守预留一个 maxFrameBytes，容量取笔数与字节预算折算笔数的较小值。计入正在写入的帧。此预算不计应用自行保留的对象。无空间立即抛出 WriteRejectedException，交给业务选择丢弃、断开或降级。取消与异常在 finally 释放预留。

读帧、排队写入、写流与 flush 继承 WorkDeadline 的剩余时间。没有期限时由调用方决定空闲策略。等待者超时不影响当前写者。已开始编码或写入后失败必须废弃连接，禁止自动重试。可选观察器报告阶段、耗时及结果，不携带报文或身份。观察失败不能改变 I/O 结果。

### 协议与分发的选择

- `codec.reply { request -> response }` 用于无上下文的顺序应答。可直接调用 serve(stream)。
- `codec.endpoint { session: Session, request -> decision }` 保留独立的上下文、请求、响应与决策类型。仅当决策就是响应时提供自动应答。自定义 MessageDispatcher 或 MessagePipeline 可直接传给 MessageEndpoint。
- `Codec(existing)` 适配已经实现 IO 两个接口的对象，`Codec(decoder, encoder)` 组合单向实现。适配仅在组装期发生，缓冲区属于连接。
- availableWrites 表示当前可预留笔数。无竞争时直接尝试获取写锁，不发出排队成功事件。观察器不应阻塞。工作期限由调用方提供，连接协程负责最终关闭。
- 参考 [MINA 协议过滤器](https://mina.apache.org/mina-project/userguide/ch9-codec-filter/ch9-codec-filter.html)、[Netty 写水位](https://netty.io/4.1/api/io/netty/channel/WriteBufferWaterMark.html) 和 [Tokio Framed](https://docs.rs/tokio-util/latest/tokio_util/codec/struct.Framed.html)。Neton 在编码前按整帧预留，采用硬上限和显式拒绝。跨库吞吐及延迟仍需同机同负载验证。

## 类型与生命周期

- `Codec<I, O>` 同时实现 `Decoder<I>` 与 `Encoder<O>`。无状态实现用 object，传入 `MessageEndpoint(codec, dispatcher)`。有连接状态时传 `MessageEndpoint(::ConnectionCodec, dispatcher)`，open 时为每条连接调用一次工厂。读写两端共用同一个实例，不能跨连接复用可变状态。
- `MessageEndpoint<C, I, O, R>` 在 Service.init 中构造，每代重新创建。Dispatcher 是普通类或函数接口，路由由业务决定。KSP 注入 Handler 和 Logic。需要拦截、限流和执行调度时传入同代共享的 MessagePipeline。禁止按连接新建管线绕开全局容量。
- 在 run 中绑定并报告就绪。连接协程调用 open，独占输入缓冲，串行回写，finally 关闭底层流。请求应答场景可直接 serve。多帧、主动推送及无应答场景分开调用 receive、dispatch、send，R 可以是业务决定，O 是出站帧。第三方传输可适配 IoStream 或使用独立 Codec 与分发接口。Endpoint 不创建后台线程、不拥有监听器，也不替换 Service 监督。
- 不完整帧返回 null 且不消耗输入；完整帧必须推进读游标。截断、超长、非法编码和 I/O 失败向连接所有者传播。端点检查单帧实际长度，默认上限 1 MiB，含帧头。协议须在分配前校验声明长度。调用方限制连接数、待写队列、执行数、总字节和截止时间。业务对象不得持有指向可重用缓冲的切片。失败或取消后退出连接，不自动重放。
- 迁移时删除旧的 Dispatcher 注解及其导入。原来注入分发器的服务改为注入 Handler，在 init 显式构造分发策略。旧 KSP 产物需要重新生成。

| 所有者 | 职责 |
|---|---|
| Core | 注入、运行监督、取消、退出原因与应用停止协调 |
| neton-net | 组合编解码与分发，按连接复用缓冲并串行写帧 |
| 网络库与适配代码 | 监听、接收、连接登记、并发上限、作用域、关闭及线程归属 |
| 应用 | 接收原生连接，定义会话、分帧、编解码、路由、身份和消息处理 |
| 共享 Logic | 在各入口执行相同业务规则，明确可变状态的写入所有者 |

既可将 IoStream 直接交给应用，也可选择 msgtrans 处理其约定的包格式。框架不强制使用 Packet、消息编号或统一连接基类。QUIC 可保留多路流，UDP 使用数据报，WebSocket 复用既有 `neton-websocket` 升级和排空契约。第三方库只需适配 Service 生命周期。

可选接入 [Core 消息处理链](./messaging.md)。应用实现分发规则，Core 提供调用约定、拦截器组合与业务调度。原始字节回显示例继续独立运行。

## TCP 示例必须展示的运行过程

参考 IO `550f6a9` 的 `neton/io/net/Api.kt` 与 `Tcp.kt`。当前 `runReactor` 同步运行到块结束，网络操作依赖所属 Reactor。不可在 Core 启动线程直接嵌套长期阻塞循环，也不能在任意协程调度器调用 listen。

1. 运行阶段由示例持有独立 Reactor 的执行资源和可等待的完成结果。run 挂起等待该结果，启动错误与后续异常均回传监督器。后台线程启动成功不代表监听成功。
2. 在所属 Reactor 绑定监听器，完成后通知就绪。在应用允许接收工作前保持准入关闭。每条连接使用独立受监督任务，登记后移交原生流。限制连接数和排队资源；过载时明确拒绝或暂停接收。
3. 单条连接异常只影响该连接，finally 移除并释放资源。监听循环意外结束必须结束该代服务。禁止将 Reactor 私有对象交给其他线程直接操作。
4. 停机请求通过支持的跨线程通知回到所属 Reactor，关闭监听并解除 accept，限时排空连接，取消剩余工作并等待 Reactor 退出。无法证明退出时禁止重新绑定。若库缺少所需通知能力，先记录 IO 适配缺口，不用脱离监督的线程绕开。

## 验收

| ID | 示例和证据 |
|---|---|
| NET-01 | `service-tcp` 使用真实回环端口收发、并发限额、单连接异常、端口冲突、空闲 accept 停机及同端口重启。 |
| NET-02 | `service-msgtrans` 验证 TCP 请求应答、慢连接背压、取消后连接及额外 Reactor 退出。使用独立协议夹具，不替换应用私有协议。 |
| NET-03 | `service-http-tcp` 两入口共享 Logic 和缓存，停机时撤销就绪、拒绝新工作，在途操作有界结束，数据库最后释放。 |

QUIC 和 WebSocket 适配另行验证，不由 TCP 结果推定。验收记录依赖坐标、源码或发布来源、目标平台、端口释放和线程回收证据。参见 [独立 Actor A1 规范](./actor.md)。

## 本机复核 · 2026-12-13

[框架提交 71f23bbc](https://github.com/netonframework/neton/commit/71f23bbc52efb186461460b34973c4928d0b3c2d) 在 macOS ARM64、Kotlin/Native 2.4.21、Gradle 9.7.1 下通过 Core 113、HTTP 346、KSP 80 项测试和 ABI 检查。ServiceRecoveryTest 用虚拟时钟覆盖退避上限、稳定重置、启动超时、旧代信号、清理失败、重复停机和传递依赖恢复。

- NET-01 原生回显、端口冲突、停机和同端口重绑通过。
- NET-02 `examples/service-msgtrans` 为源码示例，无 Maven 发布任务。只有该示例引入 `com.netonstream:msgtrans:0.5.1`。独立 v1 客户端验证响应关联、慢连接背压、其他连接继续收发以及关闭后端口重绑。
- NET-03 混合进程分别占用 HTTP 和 TCP 端口触发启动失败，均未发布 Ready，另一端口可重新绑定。存储夹具使用独立 Redis 7.4.2 和 SQLite 内存数据库。TCP 更新后 HTTP 回源，外部核对并删除 Redis 值后 HTTP 再次读回，SIGTERM 后两个端口可重绑。
- 开发过程中的 120 秒负载采样共 327 轮，每轮 48 个客户端各读 50 次，限制 2 个在途与 1 个排队。成功 246356 次，BUSY 538444 次。进程 RSS 首轮前 35216 KiB、末轮后 58272 KiB。此为过载观察，不能据此判断长时间内存稳定性。最终构建另行通过单轮回归。
- 四个示例及混合存储版本均已交叉链接 Linux x64。该提交的 [Linux 运行验收](https://github.com/netonframework/neton/actions/runs/49117141816) 已通过。数据库关闭顺序由生命周期测试及源码核对，未单独采集真实连接池的关闭时间线。
