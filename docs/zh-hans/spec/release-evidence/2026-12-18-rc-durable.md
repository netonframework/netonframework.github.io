# 1.2.0 发布前复核 · RC-01～06

## 候选与判定

2026-12-18，框架 main 从 `5d4b83a2` 快进至 [beta.1 对应源码 a92a21b4](https://github.com/netonframework/neton/commit/a92a21b40033a1a5f434f48ea8d7515a8224c9b1)，包含 10 个提交。沿用 Kotlin 2.5.0、Neton 1.2.0-beta.1 和现有锁定依赖。RC 编号表示收敛工作，不表示已发布 RC 包。

下表逐项对应 [故障矩阵](../roadmap-1.2.0.md) 与 [12 月 1 日台账](./2026-12-01-n12-durable-matrix.md)。每行要求验证失败后的持久状态与恢复效果。示例只覆盖框架声明的入口；生产环境的旧账号、对象存储凭据、网络出口撤销仍由部署方实测。不能从 MinIO 推导任意云存储的行为。

## 同一源码的 Linux 证据

[Backend CI 49767186474](https://github.com/netonframework/neton/actions/runs/49767186474) 共 34 个任务成功。按任务的 head SHA 和实际执行步骤核对。[HTTP](https://github.com/netonframework/neton/actions/runs/49767186474/job/153337499780) 构建并打包测试二进制，以下五组复用该产物。表内脚本位于框架 `tools/ci/`，省略 `.py`。本轮新增的两项断言另记本地结果，历史 CI 没有执行新增断言。

- [Delivery](https://github.com/netonframework/neton/actions/runs/49767186474/job/153337503099)、[Result](https://github.com/netonframework/neton/actions/runs/49767186474/job/153337502250)、[Saga](https://github.com/netonframework/neton/actions/runs/49767186474/job/153337502893) 分别执行投递、结果与补偿契约。
- [Objects](https://github.com/netonframework/neton/actions/runs/49767186474/job/153337502840) 运行 `run-durable-object-contracts.sh`，逐一检查真实 PostgreSQL 和 MinIO 迁移、回收及接管的成功标记。
- [Uploads](https://github.com/netonframework/neton/actions/runs/49767186474/job/153337502687) 的 multipart crash recovery 和 direct upload closure 两步均成功。未将矩阵其他分组中被跳过的步骤计为通过。

### RC-03 · 归档和管理命令

| 编号 | 故障与通过条件 | 复验入口 |
|---|---|---|
| DC-12 | 活跃 owner、未终结流程及重放期内禁止清理。确认后只压缩载荷，保留原键、摘要与回执 | Saga / durable_control、Delivery / durable_outbox_evidence |
| DC-28 | 归档与触发竞争、提交前强杀、迁移审计导入中断。恢复后旧 owner 不得再触发，原身份与审计仍可查 | Saga / durable_control、serial_saga_runtime |
| DC-31 | 按原键重查取消、恢复与定时器命令。原决定及审计时间不变，异参拒绝，缺审计返回 Unknown | Saga / durable_timer_migration、saga_cancel_final，Result / durable_result_pool_move |
| DC-35 | 终态等待丢通知后重读，已过期返回 Expired；撤权不得读出原结果，无权威证明不能报告未找到 | Delivery / durable_outbox_status、Saga / serial_saga_runtime |
| DC-39 | 迟到回执与人工恢复两种顺序均只有一次业务效果，旧令牌不能结算。缺失或替换审计不得释放池名额 | Delivery / durable_outbox_evidence、Result / durable_result_pool_move |

### RC-04 · 迁移与接续

| 编号 | 故障与通过条件 | 复验入口 |
|---|---|---|
| DC-13 | 同库单订阅、最多 128 条规范化旧记录。复制及激活中断按原计划重试，旧代次抢跑零投递，新代次保留原键且只生效一次 | Delivery / durable_legacy_outbox |
| DC-27 | 旧角色仍有列级写权限则冻结回滚，撤权后拒绝旧写入。V023 中断不可启动 worker，MinIO 密钥轮换后拒绝旧 PUT、DELETE | Delivery / durable_legacy_outbox、Objects / durable_payload --schema-fence-only |
| DC-29 | 丢失回执后按作用域、原键或别名取回原引用；错误证明不回源重发。迁移对象按批次和槽位核对 owner | Delivery / durable_inbox_migration、Saga / saga_start_keys、Objects / durable_payload_joint_drain |
| DC-40 | 冻结后拒绝旧写入、命令与迟到结算，复制身份时不复制执行权。源退役后只允许目标持有效证明接管 | Delivery / durable_query_command、Result / durable_result_pool_move、Saga / serial_saga_runtime |
| DC-41 | 排空只允许已有工作收尾。读者、结果池及 Saga 共享组受期限约束，超时维持关闭，接续不重复释放名额 | Result / durable_result_pool_group、Objects / durable_payload_joint_drain |
| DC-47 | 核验后替换 manifest、激活证明或延迟写入均不得激活。失败回滚后原计划仍可继续 | Delivery / durable_migration_batch、durable_inbox_migration，Saga / durable_timer_migration |

### RC-05 · 对象存储

| 编号 | 故障与通过条件 | 复验入口 |
|---|---|---|
| DC-33 | 引用与回收互斥，RETIRING 后拒绝重挂。直传及分片精确版本删除后崩溃，恢复只结算原墓碑，保留新版 | Objects / durable_payload_delete_recovery、durable_multipart_version |
| DC-38 | 读租约保护对象，迟到 Part 回执不能挂接；缺少静止证明时保留清理责任，重启后可继续 | Objects / durable_multipart_part_recovery、Uploads / durable_payload_multipart |
| DC-44 | PUT 返回前杀死控制者，接管后拒绝原凭据；冻结不代表外部请求静止，继任者只提交原批次一次 | Objects / durable_external_payload_migration、durable_frozen_version_copy |
| DC-51 | 跨存储复制按尝试、原版本和 owner 绑定，过期控制者不得挂接。两跳后只回收目标可回收对象，源对象和审计保留 | Objects / durable_frozen_version_copy、durable_payload_joint_drain |

## RC-06 · 成本与调时

- DC-45 通过。[Linux Release](https://github.com/netonframework/neton/actions/runs/49767186474/job/153337495839) 独立构建锁定协议栈，执行 `durable_cost.py --paired-postgres` 的交替对照与协议往返检查，以及 `--minio-only` 的热点读者饱和、超额拒绝和清理。Delivery 中 `durable_outbox_dispatch.py` 在首次断连后检查重发身份相同、接收端仅一次效果。该组只证明指定成本和恢复约束，不作为 N12-08 长稳或整体性能结论。
- DC-11 **真实主机调时待验**。上述 Release 任务使用 `--clock-jumps-only`，仅改变测试 SQL 时钟并断网 300 秒。待独立虚拟机可用时记录系统时钟前后跳变、单调计时、重启前后重试期限、原消息身份及接收端效果。开发机和共享 CI 均不调时。

## 本轮增量与复验方式

- DC-13/27。在同一 PostgreSQL 会话先执行预编译 UPDATE，冻结后重用已缓存的计划，要求 psql 以错误停止且 SQLSTATE 为 `42501`。独立连接的写入拒绝、激活中断和重试仍由原脚本验证。
- DC-31/40。定时器迁移后恢复管理审计，用四个并发调用者交错发送八个请求。两类原决定 APPLIED 和 CONFLICT 都须返回原回执；换摘要必须返回 409 ID_CONFLICT。重读源与目标的命令和审计行，核对原时间戳与归属。
- 发布门槛。将 `durable-release-cost` 纳入 `release-gates` 的必需任务，缺失、跳过、失败和取消都拒绝通过。对 Delivery、Result、Saga、Objects、Uploads 五个分组做集合校验，防止缩减矩阵后仍显示成功。

本地 macOS ARM64、PostgreSQL 17、Kotlin 2.5.0。使用只监听回环的临时 PostgreSQL 集群，角色需可创建临时库及角色。切勿指向业务环境。下面的命令用于重新执行增量检查，完整分组以同一版本的 Backend CI 为准。

```bash
set -euo pipefail
./gradlew --no-daemon -Pnetonstream.local=false -Pneton.database.driver=postgres \
  :examples:durable-dc03:linkReleaseExecutableMacosArm64
bin=examples/durable-dc03/build/bin/macosArm64/releaseExecutable/durable-dc03.kexe
python3 -B tools/ci/durable_legacy_outbox.py "$bin"
python3 -B tools/ci/durable_timer_migration.py "$bin"
python3 -m unittest discover -s tools/ci -p 'test_*.py'
```

Debug 二进制 SHA-256 为 `d5ee5914d08598e31dca300c9f2bc911b4e9d9da0a426c969d4ebd5901d596c2`。初次 Release 构建出现 KLIB 中间文件缺失，使用同一提交的干净源码重新构建成功，SHA-256 为 `c31024d021c8eba483df4db8d101d72cbc4a650fc82a49754149170475ffdfcb`。两项新增场景在 Debug、Release 上均通过。本机未安装 MinIO 和 AWS CLI，组合成本脚本执行到 MinIO 启动时中止。对象存储与完整成本采用上列 Linux 记录；主机调时未执行。

### 本地回归结果

| 范围 | 结果 |
|---|---|
| 15 个 macOS ARM64 模块与 JVM KSP | 1,101 项通过，0 失败、0 跳过。包含 Durable 12、Saga 27、数据库 118、Redis 32、KSP 88。真实数据库和 Redis 报告的执行标记校验通过 |
| CI 工具 | 115 项通过，含发布必需任务和 Durable 分组校验 |
| Durable 契约命令 | HTTP 组 5、Delivery 22（含一次权威检查）、Result 7、Saga 13，合计 47 条成功。命令数与单元测试数分别统计 |
| DC-45 PostgreSQL | 故障脚本结束后独立运行 Release 的 `--paired-postgres`，九组各四轮，协议往返检查通过 |

每轮 128 个请求、并发 16。未安装 schema 和已安装的普通写入均为 384 次 SQL、0 次 gate、0 次 reader。JOIN 的 SQL 次数中位数为 1,289，batch 与 batch-join 均为 3,977；切换 slot admission 前后次数相同。此处不比较吞吐收益。

以上是本轮本地结果与相同框架源码的既有 Linux 结果。新增 CI 必选任务及测试脚本仍须在合入后的远端工作流复验；不将历史结果追记为新工作流的运行结果。


## 2026-12-18 · DC-11 接收进程待定位

[首轮 Linux Release](https://github.com/netonframework/neton/actions/runs/50111694495/job/154510089893) 在断网恢复后仅收到 1/25 条回执。加入进程诊断后，[接收进程退出码为 -11](https://github.com/netonframework/neton/actions/runs/50120419648/job/154540827742)，即 SIGSEGV。[同提交重跑](https://github.com/netonframework/neton/actions/runs/50120419648/job/154565504182) 完成 DC-45 和 300 秒 SQL 时钟用例。macOS Release 本地亦通过。间歇性崩溃尚未定位，保留发布风险。继续用同一协议锁和 25 条交付复现，核对接收进程退出码、原生调用栈、账本 75/25、重试次数和回执。真实主机调时仍独立待验。

## 最终工作流记录

框架 `840a3202` 后追加 `01a6873b`，补齐 HEAD 保活测试的单名额释放等待和接收进程退出诊断。[Backend CI 第三轮](https://github.com/netonframework/neton/actions/runs/50120419648/attempts/3) 汇总 34/34 通过，包含 Durable 六组、Release 成本、ABI、签名、三平台候选应用和发布门禁。前两轮存在 Maven Central 429、接收端异常退出以及 macOS ARM64 托管容量不足，后续按失败任务和依赖重跑。文档 `e146cc3` 的 [Pages](https://github.com/netonframework/netonframework.github.io/actions/runs/50111711726) 与 [密钥扫描](https://github.com/netonframework/netonframework.github.io/actions/runs/50111711639) 通过。以上 CI 不覆盖随后本地添加的 RC-07～11 探针。
