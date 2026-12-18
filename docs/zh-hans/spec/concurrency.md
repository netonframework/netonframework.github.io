# 并发、容量与资源所有权

> 1.2.0 源码预览 · N12-20。与 [Service](./service.md)、[消息](./messaging.md)、[命令](./console.md) 和 [生命周期](./lifecycle.md) 配合使用。

## 执行契约

1. 应用事件循环拥有监督器的状态图、重启次数与依赖准入。服务实例构造、init、run、ServiceContext.scope、beforeDrain 和 stop 在服务 Worker 执行。跨线程发布实例和就绪信号必须同步。退役通知回到控制循环处理。无依赖的服务可按任意顺序完成。
2. 默认 NetonStream 适配器的普通请求先进入释放保护，再调度业务。HTTP 与消息链统一使用 MessageExecution。WORKER 为默认，CPU 可绑定独立的计算调度器，BLOCKING 默认使用并行度 16 的 IO 视图。DIRECT 允许轻量业务内联。连接、升级票据交接与可复用缓冲区保留在所属 Reactor。第三方适配器需单独接入。
3. `config/service.conf` 中每个服务名下的 `parallelism` 与 `maxInFlight` 均可省略，出现时须为正整数。前者创建 Worker 的受限并行视图，未单独配置的 CPU 跟随 Worker。自定义调度器由提供方管理。受限视图不预留物理线程。长循环需检查取消，阻塞驱动需设置自己的超时。
4. 一条连接按接入层约定顺序处理。共享 Logic 不持有可变会话和旧代上下文。进程内按实体键划分状态所有权或采用细粒度同步。多进程写入使用事务、唯一约束、版本校验或明确的单写者。禁止隐式给整个 Logic 加锁。[Actor](./actor.md) 和 [Mailbox](./actor-mailbox.md) 由独立库 A1 原型提供，应用示例见[玩家实体串行化](./actor-player.md)。

## 准入与期限

- 各消息管道保留有界等待区。取得管道执行许可后，按应用、服务的顺序尝试额外预算。两者都覆盖调度等待和挂起。应用预算还覆盖默认 HTTP 普通处理，不替代连接数、读体、缓冲区或升级连接限制。服务预算只覆盖传入 ServiceContext 或 SessionContext 的管道调用。任意第三方协程并不自动参与。
- 共享下游资源使用同一 `WorkBudget` 包围真实操作，按连接池容量和预留流量设定。只有管道可排队，其余预算耗尽立即拒绝。HTTP 未提交响应时映射 503。消息层映射 MessageOverloadedException，业务决定错误帧。未安装的预算不改变原容量。
- `WorkDeadline` 通过协程上下文传播普通 HTTP 处理和消息执行的剩余时间。消息队列等待有独立期限。嵌套 within 不延长父期限。客户端可用 remainingOrNull 设定驱动超时。取消具有协作性，不隐式回滚已完成的外部操作。
- 退出先关闭准入，排队调用在实际进入前复查。服务退出时取消该代在外部协程运行的调用，等待业务清理和子任务结束后再 stop 或重启。beforeDrain 与 stop 互斥。沿用 SVC-10 的共享停机预算，不强制回收仍被使用的资源。
- 一个进程最多有一个独占日志、配置覆盖和停机信号的 Neton 运行周期。冲突命令在配置块之前返回 1。帮助、版本和静态校验不占用运行周期。异常和取消后必须释放占用。

## 观测与验收

回调不得阻塞或记录原始负载。WorkBudget.snapshot 和 ServiceRegistry.budget 按预算分别报告 active、admitted、rejected、rejectionRate，多层拒绝率不能相加。MessageCounters 以全部完成调用为分母，只计 OVERLOADED 为拒绝。queueWait 与 dispatchWait 仅记录完成的阶段。HTTP 可用 observeHttpDispatch 记录调度延迟。并发读取为近似快照。

| 编号 | 验收 |
|---|---|
| CON-01 | 忙服务不占用控制循环。受限 Worker 允许兄弟服务前进，正确选择 CPU 与 BLOCKING。 |
| CON-02 | 两个管道共用服务上限。取消、拒绝、超时后许可回收。排队与执行期限独立，嵌套调用不能延长期限。 |
| CON-03 | 旧代调用退出后才能 stop 和重启。撤销后拒绝旧上下文，失败观察器不影响其他服务。 |
| CON-04 | HTTP 真实连接验证自定义调度器、调度观察、应用与下游 503、压力解除后恢复和期限传递。 |
| CON-05 | 常驻应用与命令、两个并发命令不能重叠占用资源，退出后可再次执行。 |
| CON-06 | 同时运行 HTTP、TCP、Redis、SQLite，报告成功和拒绝、成功请求延迟与 RSS。复现命令见框架 examples/service-http-tcp/README.md。 |

## 开发验证记录

2026-12-13，Kotlin 2.4.21，KSP 2.3.14。macOS ARM64 通过 Core 133 项、HTTP 348 项、KSP 86 项及相应 ABI 检查。33 项 Service 与命令测试额外重复 30 轮，990 次均通过。命令、纯后台、TCP、HTTP + TCP 和 msgtrans 示例实跑。服务示例已交叉链接 Linux x64，命令示例覆盖五个 Native 目标的 Debug 链接。

本地 Debug 存储夹具运行 45 秒，单 SQLite 内存连接与独立 Redis，121 轮。每轮 48 条 TCP 连接各读取 50 次，4 个 HTTP 客户端各直读数据库 12 次。管道 2 个执行许可、1 个等待位，服务并行度与在途上限均为 2，应用预算 8，SQLite 预算 1。每轮结束验证 HTTP 恢复和共享数据一致性，最终验证新 TCP 连接与常驻服务关闭。

| 入口 | 成功 | 主动拒绝 | 各轮成功请求 p99 的中位数 | 轮内 p99 最大值 |
|---|---:|---:|---:|---:|
| TCP GET | 95,663 | 194,737 BUSY | 5.55 ms | 8.754 ms |
| HTTP /stored | 5,234 | 574 HTTP 503 | 8.20 ms | 17.365 ms |

各轮前后采样的 RSS 从 36,480 KiB 到 66,224 KiB，采样最大 67,200 KiB。样本刻意造成拒绝，排除握手、重试与恢复探测。它只验证背压、恢复和关闭，不能据此估算生产吞吐、内存长期趋势或 GC 暂停。上线前仍要按真实连接数、热点分布和数据库容量复测。

## Kotlin 2.5 跨库接入

参见[生命周期、期限、背压、取消、结果与观测](./runtime-contracts.md)。


## 同进程传输验收

[RC-07～11 复跑步骤与本机数据](./release-evidence/2026-12-18-rc-transport.md)。将正常流量、未读取的 WS、半帧断连、过载、停机分阶段观察。正常请求必须验证业务结果。过载拒绝单列，不计入成功吞吐。慢读验收还需证明队列达到配置上限时的拒绝或挂起行为、其他协议仍有进展，以及关闭后资源回落。

### RC-09 持续背压的判据

慢客户端完成升级后停止读取，服务端连续发送。独立连接观测到进度大于零且停在发送上限之前，其他连接继续工作。若根本没有写入、提前结束或始终写通，本轮无效。断开慢连接后检查发送协程退出、正常连接恢复及停机后端口复用。

对单连接设置 queueCapacity 和 maxSuspendedSends 均为 1。用写入门阻塞第一条消息，第二条等待，第三条必须抛出 WebSocketCapacityException。关闭后 buffered、pendingCount、pendingBytes 均须归零。进程 RSS、内核缓冲和框架持有的字节分开记录，见[验收记录](./release-evidence/2026-12-19-phase1.md)。
