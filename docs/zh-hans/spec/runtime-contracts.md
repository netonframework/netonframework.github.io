# Kotlin 2.5 跨层运行契约

本规范约束 Neton、Actor、msgtrans 和 IO 的本地调用。独立库无须引用 Neton，宿主在调用边界传递剩余时长。沿用[并发与背压](./concurrency.md)的应用、Service、管线和下游资源分层。

| 契约 | 规则 | 可观察的验收结果 |
| --- | --- | --- |
| Lifecycle | 父作用域拥有工作，资源交接成功后由接收方清理。撤销准入，再排空，最后取消并等待真实退出。 | 正常返回、取消、超时和清理失败均不重复释放。旧代不能移除新代目录。 |
| Deadline | 入口建立单调时钟预算。排队、调度、查找、执行和 RPC 逐段扣减，取父子限制中较小值。 | 预算为零时拒绝，不把零转换成禁用超时的传输参数。Actor 开始处理后只向下游提供剩余时间。 |
| Backpressure | 先准入再做昂贵工作。限制执行数、等待数和持有的消息与字节。每级有自己的资源，不循环申请同一许可。 | 热键和跨连接压力可区分。等待者取消后归还额度，尚未出队的信封仍然计费。 |
| Cancellation | 取消沿结构化调用传播。已经交付的独立任务由所属系统负责，调用方停止等待不能证明回滚。 | 原始取消异常到达调用方，未运行和结果未知可区分。 |
| Outcome | 有拒绝、所有权转移或业务结果的 API 需要调用方处理。按阶段区分拒绝、未开始、完成、可能已执行。 | 重要返回值可由 Kotlin 编译器检查。未知写入按稳定业务 ID 对账，不透明重放。 |
| Observability | 分层保留排队、执行、超时、拒绝与失败证据。观察器必须快速、不可阻塞，观察器异常不改变业务结果。 | 仅按阶段和有限结果分类，无玩家 ID、命令 ID、原始载荷或高基数标签。 |

## 接入顺序

1. HTTP 复用 WorkDeadline，Service 的 MessagePipeline 支持显式整段预算。单独配置的排队和执行上限只允许缩短本阶段时间。
2. 应用将剩余时长传给 ActorDirectory.ask。Actor 从邮箱的截止点构造当前处理的协程上下文。只传播时间信息，不继承发送方 Job、认证对象、事务或连接。
3. 下游 RPC 使用剩余时长发起请求。传输层在切换 Reactor 和编码前准入，观察时间从调用入口开始。IO 在有界许可内执行，超时和取消都必须回收许可。
4. 不同进程不共享单调时钟。协议若要传递远端预算，应显式编码相对剩余时长并限制上限。当前不改线协议，不承诺远端取消或 exactly-once。

## 验收 TODO

- [x] K25-01 验证 IO、msgtrans Kotlin 2.5.0 的组合构建与本地 Native/JVM 测试。
- [x] K25-02 分别验证 IO 等待者饱和、RPC 数量和字节拒绝、Actor 超时、Neton 排队过期和取消。
- [x] K25-03 运行真实本地跨层调用，核对过期、结果未知、重复投递保护和停机后额度归零。
- [ ] K25-04 另行验收 Linux 多驱动、Windows、移动端、远端协议协商、长时间压力和 GC 分位数。源码验证不等同于发布。

## 接入与验收边界

MessagePolicy.totalTimeout 覆盖准入、排队、调度与业务处理。外层取消继续抛出，管线自己的超时按所处阶段分类。MessageBudget(maxBytes, sizeOf) 可在多条管线间共享，排队和执行都占用字节。旧构造器保留按数量限制的行为。可变载荷需要显式传入估算函数并在解码前限制帧长。额度仅代表估算占用。

WorkDeadline.remainingOr(limit) 取剩余时间和局部上限的较小值。Actor 内通过 ActorDeadline.remainingOrNull() 读取预算，每次等待后重新读取。IO 准入默认最多 1024 名等待者，msgtrans 单连接原始载荷默认最多 64 MiB。RPC 的 mayHaveBeenSent 为真时按结果未知处理。Kotlin 2.5 对标记了 MustUseReturnValues 的接口给出未使用结果诊断，默认警告不会阻止构建。

Redis 锁轮询在每次尝试前检查预算，释放在单独的两秒清理窗口中执行。失去所有权或清理超时会报告失败，若业务已抛错则追加为受抑制异常。已发送的 SET 仍可能生效，TTL 是最后的释放边界。数据库迁移取消继续向上抛出，不能据此推断语句已回滚。

在 Neton 仓库使用 JDK 17，四个仓库并列放置，执行以下本地示例。

```sh
./gradlew -Pnetonstream.local=false -Pactor.sourcesDir=../actor -Pmsgtrans.sourcesDir=../msgtrans-kotlin :examples:runtime-contracts:runDebugExecutableMacosArm64
```

示例在 127.0.0.1 的 21762 端口验证相同操作只发放一次、零预算不发送、容量回收。Actor 先排空，再关闭客户端、接收循环与监听器。去重集合仅驻留内存。跨进程重启仍需将操作 ID 与结果同事务持久化。另见 service-actor 示例中的 Service、Dispatcher、Handler 和 Logic 生命周期。
