# 常驻服务接入网络库

> 1.2.0 候选规范 · N12-15 / N12-12。与 [Service](./service.md) 配合使用。首个验收目标为 Neton IO TCP。

## 接入边界

网络接入由文档和 examples 示范。Core 不依赖 TCP、QUIC、WebSocket 或 msgtrans 的连接类型。本轮不发布 `neton-net`、`neton-tcp`，不新增网络 DSL。业务 Service 直接实现 NetonService，可选的 TcpService 基类只放在示例中。

| 所有者 | 职责 |
|---|---|
| Core | 注入、运行监督、取消、退出原因与应用停止协调 |
| 网络库与示例适配代码 | 监听、接收、连接登记、并发上限、作用域、关闭及线程归属 |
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
