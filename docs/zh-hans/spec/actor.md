# 本地 Actor 运行时

> 独立库 A1 原型 · 2026-12-14 · 本地运行时已实现，未发布。不作为 Neton 1.2.0 的发布条件。配套契约见[有界邮箱](./actor-mailbox.md)与[玩家实体串行化](./actor-player.md)。

## 设计目标

让 HTTP、长连接、定时任务和内部事件可以把同一实体的状态变更交给唯一写入者。一次处理跨越挂起、恢复和子任务收尾，下一条消息才可开始。不同实体可以并行。顺序的适用范围是同一进程、同一 ActorSystem、同一类型与业务键。两个进程或两个 System 不共享这项保证。

采用与 IO、msgtrans 并列的独立 Kotlin Multiplatform 库，首版验证 Kotlin/Native。本地项目坐标 `com.netonstream:actor:0.1.0-SNAPSHOT`，包名 `neton.actor`。应用按需引入单个构件，库内部仅依赖 Kotlin 标准库和 kotlinx.coroutines。独立版本、测试、ABI 与发布流程。Neton Core、IO、QUIC、WebSocket、msgtrans 与游戏模型均不反向进入库。Neton 接入放在示例，无需新增框架注解、KSP 处理器、`actor {}` 或专用父类。

| 责任方 | 持有 | 不能假定 |
|---|---|---|
| ActorSystem | 类型目录、活动实例、全局预算、工作协程和关闭流程 | 连接存活等于实体存活 |
| 类型化目录 | 同类型键的查找、代次分配、创建竞争和回收 | 首次访问一定命中 |
| Actor 实例 | 私有状态、一个有界邮箱、一条串行消费路径 | 固定物理线程、跨进程互斥 |
| 业务 Logic | 授权、业务键、命令 ID、版本、持久化和协调 | 邮箱接纳等于提交 |
| 接入层 | 解码、复制、连接归属、超时与编码回写 | Actor 能持有 socket、缓冲区或请求上下文 |

## 最小调用面

以下 Kotlin 摘录 A1 公共 API。首版使用一个消息类型和一个响应类型，可分别用 sealed interface 表达不同操作。业务不需要知道内部 Channel 或 Job。

```kotlin
interface Actor<M : Any, R : Any> {
    suspend fun receive(message: M): R
    suspend fun close() {}
}

interface ActorRef<M : Any, R : Any> {
    val generation: Long
    fun tryTell(message: M, ttl: Duration): Admission
    suspend fun ask(message: M, timeout: Duration): Outcome<R>
}

interface ActorDirectory<K : Any, M : Any, R : Any> {
    suspend fun resolve(key: K, timeout: Duration): Resolution<M, R>
    suspend fun stop(ref: ActorRef<M, R>, grace: Duration): StopResult
}

interface ActorSystem {
    fun <K : Any, M : Any, R : Any> register(
        name: String,
        limits: MailboxLimits,
        sizeOf: (M) -> Long,
        create: suspend (K) -> Actor<M, R>
    ): ActorDirectory<K, M, R>

    fun usage(): Usage
    fun withdraw()
    suspend fun shutdown(grace: Duration): StopResult
}
```

- 工厂 `actorSystem(scope, limits, scheduler, onFailure)` 必须有明确父作用域。运行时创建自己的监督子任务，不能取消宿主或关闭借用的调度器。注册在装配阶段完成，第一次解析后冻结目录。同名类型重复注册立即失败。键必须具有稳定值相等性和哈希，身份由目录和完整键共同确定。
- `Resolution` 为 `Ready(ref)` 或 `Rejected(reason)`。拒绝原因包括容量不足、加载失败、隔离、关闭、重入和超时。resolve 可复用或创建实例，不承担消息投递。创建等待与 ask 共用调用者的总期限，每次传剩余时长。禁止通过裸字符串查找后强制转换泛型。stop 校验引用所属目录、系统与代次，旧引用不能停止替代实例。
- `StopResult` 区分 `Drained`、`Cancelled`、`StillStopping`、`CleanupFailed`、`StaleRef` 和 `Reentrant`。超过等待期限可返回 StillStopping，后台所有者仍负责回收。重复关闭等待同一个终态，调用者自己的等待超时不改写它。Admission、Outcome 和容量字段见[邮箱契约](./actor-mailbox.md)。
- `receive` 返回不可变值，拒绝购买、版本冲突等业务结果用 R 表示。禁止把状态引用、可变集合视图和捕获状态的闭包交给外部。派生任务必须在当前处理结束前 join，或只携带不可变数据、完成后投递新的消息。禁止后台任务直接修改实体状态。

## A1 运行时

- 工具链采用 Kotlin/Native 2.5.0、kotlinx.coroutines 1.11.0、Gradle 9.7.1。实现独立于 Neton 构建。宿主集成和玩家持久化属于后续验收。
- 每个目录采用 `SystemLimits.shards` 个分片，默认 16，必须为正的 2 次幂。键哈希与其无符号右移 16 位的值异或后取掩码。每片独立 Mutex 和 Map，仅保护槽位查找、安装与摘除。分片不决定线程归属。
- 全局与单实例分别用原子快照预留容量，按实例、系统的顺序尝试，失败回退。全局快照在高争用下的分配量和 CAS 重试成本列入性能验证。usage() 读取系统计数，不能用于业务同步。
- `ActorScheduler` 提供 dispatcher 和挂起式 checkpoint()。每个系统装配时可注入，默认 CoroutineActorScheduler 使用 Dispatchers.Default 和 yield()。替换调度器必须支持取消和协作让出。单消费者、消息顺序与关闭责任保留在运行时。共享就绪队列尚未实现。
- 每批默认 64 条或 2 毫秒，先达到任一上限即在消息边界执行 checkpoint。按单调经过时间计算，包含挂起。长任务由业务拆分。该策略不抢占单条命令，也不承诺固定延迟。
- onFailure 用于报告工厂、消费和关闭异常，须快速返回，回调异常由系统隔离。业务无法证实写入归属时必须在 close 中完成对账，未能确认则抛错以隔离该键。仅抛出 receive 异常且 close 成功允许重新加载。

## 实例生命周期

`Absent → Opening → Active → Draining → Closing → Absent`。无法证明清理成功时进入 `Quarantined`。系统级 `Open → Withdrawing → Stopping → Closed` 单向推进。

1. 同键首次解析在目录临界区安装一个 Opening 占位、保留实例额度和创建代次。并发等待者共享一次加载，有数量与时间上限。锁内不执行工厂、业务代码、挂起操作或关闭逻辑。工厂由系统持有，首个调用者取消只撤销其等待。工厂自己清理抛错前尚未交出的部分资源。
2. 加载完成要复核系统状态、占位与代次，再公开引用。期间发生关闭则回收加载结果，不能发布。加载失败通知全部等待者，仅在清理完成后释放额度。代次在系统内单调分配，不为每个已回收键保留永久计数器。引用同时绑定系统身份，计数器溢出须拒绝分配。
3. 一代仅一个消费协程，基线采用有界 Channel。挂起期间保留当前消息的执行权。未执行的 Actor 不占专属线程。配置每批最大消息数，连续处理到上限后 yield，避免热键独占 Worker。冷键的进度仍取决于可调度资源。每键异常由监督边界隔离。
4. A1 仅支持显式 stop。宿主复核原代次和离线序号后回收。停止即关闭 Channel 的发送端，已接纳消息仍能排空。旧引用重复 stop 只能得到旧代结果，不能停止新实例。目录自动空闲回收留待后续验证。
5. 正常 stop 先关闭准入，再按原顺序排空。处理器意外异常、协程非预期取消或状态持久化结果不明时，撤销旧代引用，按邮箱规范结算剩余消息，停止使用可能污染的状态。禁止透明重放。已知安全关闭后，下一次 resolve 从权威状态重新加载。
6. 同一代只调用一次 close。旧任务及其子任务未结束前不得释放其依赖或建立第二个写入者。关闭失败、写入归属不清时保留隔离记录并计入实例上限。首版只允许业务完成持久化对账、停止旧系统后重新启动，不提供强制遗忘活实例的 API。
7. shutdown 先一次性关闭所有目录和引用的准入，包含 Opening 和已缓存引用，再按一个共享单调期限排空。到期请求取消，等待所有任务退出。拒绝协作取消时保留 StillStopping，不能把线程切换、超时或调用者放弃等待解释为写入权已转移。

## Neton 宿主接入（待验证）

对照 [Service](./service.md)、[消息链](./messaging.md) 和 [N12-20](./concurrency.md)。宿主使用普通 `@Service`、`NetonService` 和可选 `DrainableService`，没有网络也可以运行。应用级 Logic 注入稳定的业务端口。端口保存当前可用目录的受控引用，不缓存跨代 ServiceContext 或 ActorRef。

- 服务每代用自己的作用域和 Worker 建立系统，在目录和持久层准备好后发布端口并报告 ready。业务端口另查 `accepting`，防止全局就绪前接纳。网络服务可通过 `dependsOn` 声明依赖。HTTP 也需经过端口检查。
- 撤销时按服务代次比较并移除端口，调用 withdraw。beforeDrain 利用剩余时间排空，run 的 finally 和 stop 共用幂等关闭操作。宿主取消可能早于 stop，必须在父作用域退出前确保子任务清理。不能在 stop 里等待一个尚需 stop 信号才能退出的子任务。共享数据库和缓存由应用关闭。
- 当前 Service 组共享 30 秒协作式停机预算，排空最多 5 秒。宿主传入保守子预算，不给每个 Actor 重置完整时长。若仍在清理，宿主必须继续持有并等待子任务，不因停机超时启动新代。CleanupFailed 必须作为宿主清理失败报告，禁止自动替换。
- 入口等待 ask 时仍占 MessagePipeline 和应用许可。消费者不得再申请同一层许可。邮箱只做快速接纳，真正访问数据库时另用共享下游预算。无上游期限的入口也要显式设置有限预算。

## 与传输层的边界

参考 msgtrans-kotlin `84311f5` 的 SPEC.md、Connection.kt、Transport.kt 和 IO `550f6a9` 的 Reactor 归属。沿用独立监督、背压和唯一终止责任，连接内部 Actor、ReactorQueue、Ring 不作为实体公共接口。连接层只传可安全移交的数据，回写回到所属 Reactor。

远程功能保留为独立研究。暂不创建 `actor-remote`。只有出现多个真实跨节点调用需求后，才用 msgtrans TCP 验证路由归属、协议版本、关联 ID、相对剩余期限、断线未知结果与重复投递。远端不能直接比较不同机器的单调时钟。QUIC 和 WebSocket 分别验收。集群所有权、迁移、持久邮箱和分布式事务均不在 A1 范围。

## 原型顺序与退出条件

| 阶段 | 必须通过 |
|---|---|
| A1.1 本地目录 | ACT-01 多协程同时 resolve 一个键，只加载一次。不同键可并行，取消首个等待者不影响其他等待者。创建失败释放额度。 |
| A1.2 消息 | ACT-02 挂起时同键并发处理数始终 ≤ 1，异键可前进。通过 MB-01～08。 |
| A1.3 生命周期 | ACT-03 入队与回收竞争、创建中停机、重复 stop、清理失败、陈旧引用、跨系统引用、不可取消任务均不产生第二个写入者。 |
| A1.4 宿主 | ACT-04 先运行无 Neton 的 Kotlin/Native 示例，再验证宿主撤销、重启、关闭顺序、端口更新和玩家用例 PL-01～07。 |
| A1.5 评审 | ACT-05 对比按键 Mutex 基线和有界邮箱。按热键比例、实体数量、挂起比例和消息大小分组，记录成功吞吐、拒绝率、排队及端到端 p50/p99、RSS、GC 暂停和停机耗时。记录版本、硬件和构建类型。 |

A1 已在 macOS ARM64 运行 RuntimeTest 与 PlayerTest，覆盖同键创建和串行、跨键进度、背压与期限、调度器替换、代次、故障隔离及停机。Linux x64 与 ARM64 完成库和测试源码交叉编译。Linux 实机、完整竞争矩阵、宿主接入和性能对照尚待执行。公共 API 暂未冻结。
