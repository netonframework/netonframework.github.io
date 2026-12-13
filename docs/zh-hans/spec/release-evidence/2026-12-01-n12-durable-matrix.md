# Durable / Saga DC-01～54 验收台账

对照 1.2.0 TODO spec 的故障矩阵。本表不是发布声明：现有证据来自 macOS 原生 Neton 与真实 PostgreSQL，不能替代同一候选版本的 Linux、Windows 及发布级性能验收。「部分」表示已有实测覆盖的子场景，仍不能通过整行门槛；「待验」没有对应的端到端证据。

DC-18/28/29/30/31/39/40/42/47/54（`ef2f8f9d`，基线 `48042da4`，Kotlin 2.5.0，macOS ARM64 debug 应用 `1b18e4fef72eb61af3de0d387151cf1fa993e9b3d69a1bf83dc1f04d5170df66`，非签名候选）：13 组本机回归通过，含 Native、真实 Neton HTTP、独立 PostgreSQL 和 MinIO。单独 EVENT、注册、QUERY、CALLBACK、人工恢复、迟到交付证据与 RESULT 在延迟替换激活回执时拒绝确认，恢复后原键可用；原迟到场景 5 次、额外故障场景 6 次同信封，业务均仅生效一次。Async Inbox 嵌套 JOIN 重放复核原回执、别名、预留和终态，允许并发正常完成。Saga 归档迁移后通过原键与 UUID 核验管理审计，登记丢失或清单损坏不报成功。复跑 8192 条恢复历史迁移、整池 RESULT、两跳与外部载荷联合交接。不替代其他存储驱动或同一签名候选验收。

DC-28/31/33/36/38/39/40/41/42/54（`4f34e1dd`，基线 `4b25f54f`，Kotlin 2.5.0，macOS ARM64 debug 应用 `6550e58afb03e482e9b72a4871a3b867975fe38d106a4d818662d3b4433f1f94`，非签名候选）：13 组本机回归通过，含 Native、真实 Neton HTTP、独立 PostgreSQL、MinIO。冻结及切换后旧库拒绝原命令与异参重放；计时器激活回执被延迟替换整笔回滚，owner 漂移不误报未找到。固定和动态命令域均验恢复登记缺失不得补造，归档重放核对终态和载荷清单，恢复后原键与审计可查。普通与受管入口在延迟触发器写入排空标记时挂接均回滚，原键可重试。复跑分片取消、直传及分片删除崩溃、整池 RESULT 和多资源交接。未替代 Linux、Windows、生产适配及发布级性能证据。

DC-18/29/35/39/40/41/42/46/47/48/49/50/52/54（`080a1f12`，基线 `c9b78813`，macOS ARM64 debug 应用 `dcbad8745a762373f3ed69ac1b2ee063ac4acd255595e6343a9ef21d40976d3b`，非签名候选）：13 组本机回归通过，含 Native 测试及真实 Neton HTTP、独立 PostgreSQL、MinIO。延迟触发器替换迁移令牌、租期或检查点整笔回滚；退休和激活证明漂移被拒，丢响应后原计划查回。Inbox 分组重试核对原退休回执及批次连续性，别名失配不回退；Saga JOIN 提交前容量或重放证据漂移回滚。复跑计时器、整池 RESULT、外部载荷交接、连续两跳和人工恢复，原键和审计可查。不覆盖其他存储驱动、所有写入口或统一候选。

DC-17/18/28/33/38/39/41/45/54（`c9b78813`，基线 `d2180439`，macOS ARM64 debug `428f4002df414b399fb48d5f137538b19f82305a19977bc7a110b2ee10a8f089`，非签名候选）：同一应用二进制 12 组本机回归通过。真实 Neton HTTP、独立 PostgreSQL、MinIO；普通批量与嵌套 JOIN 在末条核验跨首条接收期限时业务、键和消息全回滚，原键可恢复。V079 启用和未启用两种模式，未用预留或未确认子消息阻止清理，子消息回执被替换或删除、已计费槽位被重分配时回滚，正常压缩仍保留原身份和名额。普通载荷拒绝 UUID 别名挂接、读取、解绑及回收；直传和分片的原版本删除后强杀、迟到分片完成、重启按原删除证明结算，较新版本未被误删。另验多目标、回调、旧 Outbox、8192 条迁移和联合排空。DC-45 成本脚本通过，非发布级 A/B。前一基线 Linux Durable HTTP 作业 `151165576701` 已通过，非本次提交的跨平台结论。

DC-05/17/31/39/41/42/47/49/54（`d2180439`，基线 `e04a6a9a`，macOS ARM64 debug `be43f5a778175e78bc0c989f15e2203a73023b2b32b2e812af4a2563a21f2d90`，非签名候选）：11 组回归通过。真实 Neton HTTP、独立 PostgreSQL、MinIO：整组 Saga 退休等待成员锁有界，延迟改写排空期限回滚，退休后替换恢复审计不能取得证明或开放目标，修复后原计划查回并恢复。异步 Inbox 领取被跳过、过期均回滚，失权后不写 RESULT，JOIN 两条记录和业务更新以 PostgreSQL 事务号核对。管理命令审计时间被替换时整体回滚，原键重放无需预留 INSERT；8192 条 Outbox 迁移保留审计，人工恢复与迟到证据两种次序只生效一次。另验计时器与 Inbox 迁移、取消排空和竞争、前向切换、恢复容量及载荷联合迁移。未替代统一候选、全平台及性能门槛。

DC-05/13/18/26/27/31/39/41/42/49（`84ddbdf2`，基线 `b143b880`，macOS ARM64 debug `3f0b3102c6c84bcac17810355c58f7ada23f2aa60120b55217f1bbf6890df17e`，非签名候选）：11 组本机回归通过。真实 Neton HTTP 与独立 PostgreSQL 验证延迟触发器使补偿领取过期时不发送、不消耗代次；恢复预算或审计被改写时 503，工作流和回执回滚，原键恢复仅一次。计时器领取和触发锁等待有界，旧租约不能借回调续命，迁移保留原锁错误及较短宿主期限。旧 Outbox 切换时拒绝错配路由、载荷或摘要，恢复原数据后查回原键。另跑串行 Saga 原生 15 项、人工恢复、取消排空、前向切换、取消竞争、恢复容量及 MinIO 联合排空。上一版 Linux Durable HTTP 作业 `151159889506` 已通过；`e04a6a9a` 的命令行示例按需配置严格构建和原生 smoke 通过，全仓配置仍因 `examples:service-basic` 的 Gradle Project 依赖弃用失败；未改 Service，不计为全仓通过。

DC-18/28/29/35/40/41/45/47/51（`b143b880`，基线 `f02c2a42`，macOS ARM64 debug `d8833b0571c76382b2c8634538ec5223b7be69381164e1124209074661ff0edf`，非签名候选）：真实 Neton HTTP、独立 PostgreSQL 和 MinIO，最终 11 组命令通过。串行 Saga 原生 15 项及三库两跳：未归档终态输入漂移、缺保留行、意图摘要集合不全或多项拒绝查回和重复入队；损坏归档不能冻结，修复后原计划继续。整池 Inbox 的成员、池标记、快照及游标不匹配拒绝接收和读取，修复后原键及别名回执不变。载荷发布与查回复用清单编码，槽位改名、回执替换及 GET 期间改名再改回均不确认。前序 Linux CI `49137928247` 的 DC-45 预期 128 次门访问实得 256；修复后原成本脚本在本机两种模式 JOIN、batch、batch-join 均为 128/128，无表和普通 SQL 均为 384，延迟触发器写入 writer 仍回滚。锁核验开销及跨平台性能仍须统一候选实测。

DC-05/18/23/28/33/38/39/40/41/54（`f02c2a42`，基线 `9241a497`，macOS ARM64 debug `53bdd7e26cca5a9274d0225956364876eed23f66082d8d4418a0c9f4a65f5527`，非签名候选）：真实 Neton HTTP、独立 PostgreSQL、MinIO 共 17 组命令通过。分批归档遇已脱敏同组成员回执被改写整批回滚，忙成员仍跳过；人工重投提交前 writer 换代撤销命令、审计及投递更新，原键可重试。RESULT 确认和重试遇恢复隔离、伪造审计、输入漂移或跳过更新不误释放占额，原回执重放仅生效一次；复测租约跨期、并发结果、损坏信封、满额扫尾、两跳共享池和联合排空。分片 PART/Abort 的迟到回执和取消后静止证明均不推进状态，独立连接核验原上传，真实 MinIO 仅一次 Abort。前序 `9241a497` Backend CI `49137104110` 中 postgres-contracts 因 Gradle 弃用失败，不计统一候选通过。

DC-05/11/18/21/30/33/38/39/41/49/54（`9241a497`，基线 `98e4f3e2`，macOS ARM64 debug `9f78366307bcd9c28e2aebd7dc5ab8097b78027464b2b41754f46e2eefe24771`，非签名候选）：真实 Neton HTTP、独立 PostgreSQL 和 MinIO，最终构建 22 组命令通过。EVENT 领取、确认及 QUERY 交接、轮询改写 writer 回滚（含触发器返回零行），重启沿用原信封与回执。串行 Saga 延迟撤销或替换许可回滚，原占额保留，租约到期只查不发；两跳迁移、原键审计、归档退款恢复、备份隔离、多资源排空和 60 秒断网时钟偏移通过。Inbox 嵌套超时与停机后由接替者提交一次。另跑同轮 RESULT 全脚本及 MinIO 直传及分片取消 DELETE，后者原生测试二进制与最终构建相同，静止证明前不确认，恢复只核查原版本。前序 `98e4f3e2` CI `49135867868` 的 durable-http-contracts 成功，postgres-contracts 与 Linux Core 因 Gradle 弃用失败，依赖基线 HTTP 429；不计为统一验收。

DC-31/39/40/41/47/51（`98e4f3e2`，macOS ARM64 debug `31b98c5a640f085a244c8aa86a0d5303aba5bd398e1f1c67487503be2a11e144`，非签名候选）：真实 Neton HTTP、独立 PostgreSQL 与 MinIO，15 组命令退出成功。Whole Saga 通过序列见证 8 类提交前漂移实际触发，成员、回执、取消审计、状态、队列、定时器及迟到结果随整组激活回滚，原计划重试并仅消费一次；另过三服务 17 场景、前向切换和多成员回归。串行 Saga 15 项原生及 V023 本地无 V012 取消复测通过；已迁移目标缺恢复证据表、取消或归档错挂证据不确认。三库两跳 RESULT 按原键查回，缺失或替换审计不返回未找到且不能再迁移。载荷 owner 发布延迟篡改保留期或引用会回滚，重启按原计划恢复。前序 `98236e4b` 的 Backend CI `49134380518` 中 durable-http-contracts 成功，postgres-contracts 因 Gradle 弃用门槛失败，不能作为本轮统一验收。

DC-18/31/33/38/39/40/54（`98236e4b`，macOS ARM64 debug `5847094b8200649d63f5b02aef0ead82c850d0249163fea4f08c83d9d977b3b1`，非签名候选）：真实 Neton HTTP、独立 PostgreSQL 与 MinIO。定时器管理命令按原键查回迁移前的决策与 UTC 微秒时间，拒绝旧库、错证明和撤权，非有限时间使首笔决定整体回滚。串行 Saga 人工恢复时审计扰动补偿名额回滚，重启重放仍只有一份名额；Saga 原生 15 项、Inbox 原生 4+1 项通过。Async Inbox 嵌套写入提交前复核 RESULT 预留，超额及提前生成回滚；256 边界别名不重复计费，4096 混合生产者、共享池迁移与审计恢复通过。直传与分片均验证延迟恢复引用阻止删除结案、重启按原证明恢复、一次 DELETE 且新版完好。另复验定时器备份隔离、Outbox 复制；不外推到其他入口及跨平台。

DC-29/35/40/41/54（`d6d2319d`，基线 `152f1a04`，macOS ARM64 debug，非统一候选）：真实 Neton HTTP、独立 PostgreSQL 与 MinIO。`2c4e0bd820e319dcb98cbac5f82bae65b270c82069b1802e93e7bdce561e1374` 验证联合排空、版本切换、恢复审计与 RESULT 迁移（并发触及 PostgreSQL 连接上限后原样单独重跑通过）。旧夹具误要求普通 detach 删除内部迁移 pin；仅修正夹具，`efb4ce5714b51bdc24da7ba17a17d73e1a99d03ce6389165d4d65344ec28962a` 复验六组：拒绝普通解绑、注入丢 pin 不读对象、恢复后摘要隔离；owner 交接与排空；Inbox 分组中断按原证明接续；Saga 同事务启动、业务启动后再迁移；Outbox 多目标与 QUERY/EVENT 同事务回滚、原键撤权复核。未覆盖所有存储入口，维持部分。

DC-05/12/14/17/21/26/28/30/33/38/39/41/49/51（`152f1a04`，基线 `53480d02`，macOS ARM64 debug `59b90be49a09e65a997f225604e23a380c3048bcd4a5d2562a552f6f69023838`，非统一候选）：同构建 17 组通过，真实 Neton HTTP、独立 PostgreSQL 与 MinIO。`durable_async_inbox`（含 4 项 Native）和 rejection 验证锁等待、停机、缩短租约及终态写入期间变更不误确认，原回执重启仅一次生效；串行 Saga worker-fencing、recovery-proof、15 项 Native 验证扣款后取消、查询 404、迟到成功只发起一次退款意图及延迟结算跨排空截止。RESULT pending/leased、迁移 proof 和 joint-drain with Saga 验证证据与 owner 接续。普通载荷、drain、直传及分片版本验证取消续租、同 token 复用、延迟失权和回收前恢复引用不删除。`durable_dc30_http_fanout`（含 2 项 Native）、Outbox `expired_delivery_window`、keyed、backup 验证压缩被跳过或回执延迟改写时整批回滚，锁住一个目标时另一目标先压缩，解锁后补齐且不重发。不代表其余去重身份或签名候选已验。

DC-18/21/28/31/32/33/38/39/40/41/42/51/54（`53480d02`，基线 `d1d8fac2`，macOS ARM64 debug `3b742f6f7f211cf99fcf03c75ae2b657335b43d006758c94e6fc4915b439af99`，非统一候选）：同构建复跑 15 组，真实 Neton HTTP、独立 PostgreSQL 与 MinIO。`durable_control`、`durable_timer_migration` 验证维护锁忙时仍可查询、本地退役和备用库拒绝误报缺失、延迟改写 owner/租约/审计引发整笔回滚后原键恢复。串行 Saga Native 15 项、recovery-proof、next-hop 验证归档和恢复命令域丢失、审计迁移中断及原键/回执查询；RESULT pending/leased 和迁移 proof、pool move、group successor 验证迟到证明不覆盖原决定、终态缺少投递不误报空队列、原占额与审计接续。普通、直传版本、分片版本、分片 Native、joint-drain with Saga 验证延迟删除引用回滚、精确版本删除、强杀恢复后 MinIO 原上传 ID 消失、原计划接管和 owner 解绑。未替代通用全入口或跨平台签名候选验收。

DC-05/13/18/21/27/39/40/41/44/47/49/51/54（`ec316fef`，macOS ARM64 debug `70781e2ad5ad3cd4c5f16b1b15b5468e0f48a23241b766424a8d665e7f52c7ba`，非统一候选）：12 组通过，真实 Neton HTTP、独立 PostgreSQL 与 MinIO。`durable_legacy_outbox`、`durable_keyed_outbox` 验证单订阅显式切换、封存后拒绝改写和追加、原事件查询、隔离拒绝、业务回滚、重启和并发重放；不自动接管 DomainEventStore。串行 Saga Native 15 项及 next-hop、drain-evidence、worker-fencing 验证退役快照、迟到 RESULT 与旧 worker；`durable_result_pool`、move、group mixed-continuations 验证原作用域和共享额度、占额与丢 ACK 恢复；`durable_frozen_version_copy` 普通及 mixed、`durable_payload_joint_drain --with-saga` 验证失权上传不能发布、原计划恢复及 owner 解绑。不是全入口或跨平台发布验收。

DC-18/28/29/30/31/39/40/41/42/45/54（`c21bedd6`，基线 `7a17681b`，macOS ARM64 debug `f7f823fdcc9fb957c10bd4bfa2cfd679c4d456777d5d96ce1a51aebdd5cf6be6`，非统一候选）：同一构建 15 组。真实 Neton HTTP、独立 PostgreSQL、MinIO。`durable_async_inbox`（含 4 项 Native）验证同步 Inbox 显式准备、原回执和别名、嵌套 JOIN、能力失效与回滚；`durable_keyed_outbox`、QUERY `verify_intent`、CALLBACK 及 EVENT 多目标（含 2 项 Native）验证延迟改写与重放时替换消息 ID 拒绝、原键可查。RESULT 的 pending、leased、跨库 proof 三组验证按原回执和命令键查回、锁等待撤权与错参冲突；`durable_result_pool_move`、`durable_outbox_continuation` 验证满池迁移与预留。串行 Saga 15 项 Native、恢复证据、业务表两跳及 `durable_payload_joint_drain --with-saga` 验证归档等待期间意图消失、恢复后继改写、迟到冲突破坏原结果时整笔回滚，跨库保留原审计。`durable_cost` 独立 PostgreSQL 128 请求、并发 16，普通与 V079 单 JOIN 各 1033 次 SQL，八事件批量及嵌套批量各 3721，无表与普通请求各 384；不是发布级 A/B 或跨平台验收。

DC-05/14/18/23/26/30/33/38/39/40/41/42/47/51/54（`0f50ab75`，macOS ARM64 debug `85cd889bf7d3eb5012c79ac1beaf661010ccf3c9813e8734f8db6be0b10ddc96`，非统一候选）：真实 Neton HTTP、独立 PostgreSQL、MinIO。`durable_async_inbox` 及 4 项 Native 验证 `db.transaction(inbox)` 同事务入队、外层回滚、能力逃逸拒绝、延迟改写回滚、替换 worker 单次生效、原始和排空缩短租约的成功与拒绝。旧版 `d2a2411b` 可复现延迟改写后 RESULT 错误保留 LEASED 或 CONFIRMED；修复后普通与延迟触发器两组领取、结算均回滚，原回执重试一次生效。EVENT、QUERY 延迟跨期限回滚、Outbox 排空、RESULT 满池清扫与跨库审计分组通过（EVENT、QUERY 完整脚本在修正 Inbox 缩短租约前运行）。串行 Saga 15 项 Native、恢复证据、业务表两跳及 `durable_payload_joint_drain --with-saga` 验证激活末尾改写业务表导致整批回滚、重启接续原计划与命令键；外部关闭、分片强杀恢复及 owner 绑定通过，MinIO 独立核对原上传 ID 消失。未覆盖全部存储入口或统一签名候选。

DC-05/11/18/21/29/30/31/35/36/39/40/41/47/54（`d2a2411b`，macOS ARM64 debug `1ca1d9d70e59b0cf8efd0f36b2396246736155fe92436492fa534745e59383ed`，非统一候选）：真实 Neton HTTP、独立 PostgreSQL 与 MinIO，本轮 12 组回归通过。`durable_control`、`durable_timer_migration` 验证原命令键查回成功与冲突决定、重鉴权、重复插入触发器副作用和延迟篡改回滚，迟到激活不得替换原计划。`durable_dc30_http_fanout`（含 2 项 Native）验证分组锚点脱落不误报成功。`durable_outbox_dispatch`、`durable_query_command`、`durable_outbox_drain` 覆盖发送与轮询续租、失权、取消、60 秒断网及停机排空。`durable_callback_fanout`、`durable_outbox_evidence` 覆盖备份隔离、最后恢复名额与切换后原审计；串行 Saga 15 项 Native、恢复证据、带业务表连续两跳及 `durable_payload_joint_drain --with-saga` 验证原键接续、旧库停写、单次生效和 owner 交接。不替代其他存储入口、跨平台和发布性能验收。

DC-18/28/29/31/39/41/45/47/54（`fbbf8516`，macOS ARM64 debug `454202541bb5b8ac8f5391cf45711c28e98d32244ec1756b33a340d7d5608f65`，非统一候选）：真实 Neton HTTP、独立 PostgreSQL、MinIO；串行 Saga 15 项 Native 和 `--recovery-proof-only` 两种命令域验证归档中启动身份、恢复证据及审计漂移滚回；Inbox Native 4 项及 `durable_additional_authority` 本地/S3 通过。独立 transaction-authority 2 项及 `durable_outbox_evidence` 验证仅凭命令键接续原审计、损坏不误判缺失。`durable_outbox_continuation`、迁移普通/恢复/混合冻结 Saga 组及 `durable_payload_joint_drain --with-saga` 验证退出时预留绑定与已消费状态不可回退、目标视图错列阻止退役、重启后子效果一次。`durable_cost` 在原计时之外对独立临时集群逐连接统计往返并核对 ReadyForQuery，预热后每种串行四次：无表/普通各 5，状态 7，单 JOIN 11、八事件批量和嵌套 JOIN 各 39，V079 分别为 10、31、31。另有各 32 请求并发 16 的观测；不据此推断发布性能。

DC-18/21/29/33/38/39/41/42/45/51/54（`76140d99`，macOS ARM64 debug `40bac3b0ae2ce098f1adcd95c34123645ea5ab55dbd4874c4091fe0c06e3ce1a`，非签名候选）：在 `6e14c035` 基线上重建，真实 Neton HTTP、独立 PostgreSQL、MinIO。`serial_saga_runtime` 的 Native 15 项、业务表下一跳、恢复证据回归通过；退役快照、依赖版本、定时器或回执身份异常拒绝查回，恢复原证据后原命令键与 UUID 审计一致。`durable_result_pool`、`durable_result_pool_move`、`durable_result_pool_group --mixed-continuations`、`durable_payload_joint_drain --with-saga` 通过：满池错保护和非空目标拒绝，重启、多跳、混合载荷与后续投递原名额接续，子效果一次。`durable_keyed_outbox`、`durable_cost` 通过：触发器写后跳过提交键、调用者捕获失败仍整笔回滚；共享门有两个并发锁等待者。`durable_payload_version`、`durable_payload_delete_recovery` 通过：可选 V083 由独立操作员见证后才批量释放对应直传探针，过期证明无效，V082 回执丢失整笔回滚，恢复备份隔离；释放不代替 DELETE 证明，直传及分片均只删原版本一次。未替代生产外部撤权、全平台验证或发布级性能 A/B。

DC-18/29/31/39/41/42/54（`c3949c58`，macOS ARM64 debug `ded02f4f102b09f18e86e97f26502dc65f1d484d54ff3ba116ba081031ba95ca`，非统一候选）：V023 为原命令域登记动作，不改原键。真实 Neton HTTP 与独立 PostgreSQL 验证目标未升级时不启动排空，升级后同一计划继续；未声明动态域时整行恢复证据丢失会阻止退役，切换后按回执 UUID 或原命令键均不误报成功。旧格式须在固定计划声明历史域。串行 Saga 新旧格式恢复、下一跳和 15 个 Native 数据库测试通过。`durable_timer_migration.py`、`durable_async_inbox.py`（含 4 个 Native）、`durable_result_pool.py`、`durable_query_command.py`、`durable_callback_fanout.py`、`durable_outbox_evidence.py` 通过：定时器触发及管理命令同事务 JOIN、错误 worker 不越过 RESULT 预留、结算复核超租约回滚、迁移后原回执及迟到对账；`durable_payload_joint_drain.py --with-saga` 含 MinIO owner 交接通过。未覆盖任意存储驱动或签名候选全平台与性能门槛。

DC-18/23/29/31/33/38/39/41/54（`7cc12963`，macOS ARM64 debug，非统一候选）：真实 Neton HTTP、独立 PostgreSQL 和 MinIO 验证迁移后经原计划接收迟到 RESULT、丢响应后同键重试、原审计与新管理决策、失权停写；RESULT 共享池准入、耗尽、确认和证据恢复校验名额，故障回滚；分片探针须独立静止证据才释放，不能代替版本删除证明。`durable_result_outbox.py` 分组、`durable_result_pool.py`、`durable_callback_fanout.py`、`durable_outbox_evidence.py`、`durable_payload_delete_recovery.py`、`durable_payload_joint_drain.py --with-saga`、串行 Saga 人工恢复与 15 个 Native 数据库测试通过。V013 未记录动作类型，未列入计划的动态命令域若整行恢复证据缺失，单靠回执 ID 仍不可区分动作。未覆盖全部驱动、生产外部撤权或跨平台发布级性能。

DC-28/DC-39（`3d28ab1e`，macOS ARM64 debug，非统一候选）：真实 Neton HTTP、独立 PostgreSQL 在管理审计 INSERT 后分别改写输入、发送载荷、输入摘要、载荷摘要和结果，五种均返回 409 FENCED，原摘要未变、无新增审计、原命令查无回执。解除注入后同键经历审计前强杀、提交丢响应和跨库中断，重启仍返回原决策。`serial_saga_runtime.py` 人工恢复、容量竞争、备份隔离及下一跳等分组及 `durable_payload_joint_drain.py --with-saga`（含 MinIO owner 交接和回收）通过。未覆盖其他归档类型或统一签名候选。

DC-05/14/18/23/54（`61164bb8`，macOS ARM64，非统一候选）：真实 Neton HTTP + PostgreSQL 验证终态写入后 RESULT 报文、计划投递时间、发送期限或确认状态被改写均回滚业务与队列，保留原 RECEIVED 和追踪，重启后只生效一次。领取时改写原退避时间或失败原因不发请求、不释放共享名额。截止测试改由实际 sink 配置 5 秒期限并核对落库值，行锁阻塞匹配 ACK 至过期后仍为 NEEDS_ATTENTION、只发一次。`durable_result_outbox.py` 全场景分组、`durable_result_pool.py`、`durable_result_pool_move.py` 和 PostgreSQL + MinIO `durable_payload_joint_drain.py --with-saga` 通过。未替代统一签名候选 Linux、Windows 或发布级 A/B。

DC-18/21/30/54、N12-05（`d02c17ef`，macOS ARM64，非统一候选）：真实 Neton HTTP + PostgreSQL 先复现父子预留写入返回后业务触发器改写父消息追踪仍返回 200。事务桥现于最外层业务块返回后复核新信封及命令目标；V055 单独及叠加 V079 均拒绝该改写，业务、父键、预留和消息整笔回滚。另验嵌套 JOIN 后改消息 ID、扇出成员预算、QUERY 报文或 CALLBACK 追踪均不提交，原键可重试。`durable_keyed_outbox`、`durable_outbox_continuation`、`durable_dc30_http_fanout`（含两项原生测试）、`durable_outbox_trace`、`durable_outbox_continuation_move --with-restore`、`durable_query_command`、`durable_callback_fanout` 和 PostgreSQL + MinIO `durable_payload_joint_drain --with-saga` 均通过。未验证所有存储驱动、跨平台或发布级 A/B。

DC-12/18/28/39/40/41（`bf0bda80`，macOS ARM64，非统一候选）：真实 Neton HTTP + 独立 PostgreSQL 两跳迁移。修复前未登记业务表的实例仍可读取归档回执；修复后缺登记、错池或池绑定漂移均拒绝归档、取消、恢复回执，恢复绑定后原回执可查。第二次切库后锁住业务行并发删除，归档等待后拒绝，输入与版本不变且无命令残留；恢复业务行后原命令只归档一次，启动键和前代审计仍可查。15 项原生 PostgreSQL 测试、六种迟到 RESULT 顺序、自动接管、备份隔离、MinIO 联合迁移和三进程持续满载（74 个补偿流程）通过。未覆盖所有存储驱动及统一候选跨平台与性能验收。

DC-18/35/39/40/41/54（`ff36e279`，macOS ARM64，非统一候选）：真实 Neton HTTP、独立 PostgreSQL 两跳切换和 MinIO 联合切库验证运行时、迁移计划及权威读取使用同一份本地登记。缺检查点的已绑定键、缺业务行、错预留队列及池绑定漂移返回 Unknown，真实缺键才返回 NotFound；池不符时审计不可作权威证明，写入、派发、RESULT 受阻。未登记的旧实例不能接管，普通新启动漏业务行整笔回滚，第三库缺行不能领取补偿或占用 worker，修复后原键、原审计可查且库存只释放一次。核对登记行存在性，不证明任意业务值。分组执行串行 Saga 默认场景、六种排空顺序、15 项原生 PostgreSQL 测试及 `durable_payload_joint_drain.py --with-saga` 通过；三进程满载 60 秒完成 74 个补偿流程。未替代同签名候选跨平台与发布级性能验收。

N12-05/DC-05/18/23/49（`8236917c`，macOS ARM64，非统一候选）：真实 Neton HTTP 与独立 PostgreSQL `serial_saga_runtime.py --worker-fencing-only` 注入领取后丢失许可，领取回滚且无外发；真实扣款丢回包后分别错写尝试数、下次查询时间、trace 和操作，四次均回滚，四次重启只查原扣款，沿用原 trace 和不同 span，未二次扣款。`--drain-evidence-only` 验证旧端丢弃、替换或错误关联证据均不返回 RECORDED，修复后六种排空顺序均按原计划恢复。分组回归串行 Saga 默认场景、15 项原生 PostgreSQL 测试及 `durable_payload_joint_drain.py --with-saga` 通过，三进程持续 60 秒完成 80 个补偿流程。未替代统一签名候选。

N12-05/DC-18/23/49（`60c58c89`，macOS ARM64，非统一候选）：`serial_saga_runtime.py --transition-integrity-only` 真实 Neton HTTP、独立 PostgreSQL 参与方依次完成预留、扣款、拒绝发货、退款和释放，每次派发后丢回包。五次 RESULT 结算共注入 22 次追踪、成功标记、后继尝试数或预留错写，全部拒绝且检查点、意图、占用快照不变；另验 RESULT 与补偿领取时错队列不能释放名额或发送。每步重启后原结果首次 APPLIED、再投 DUPLICATE，原键不变，五次投递同一 trace 且 span 独立，各业务一次。分组回归默认串行 Saga、15 项原生 PostgreSQL 测试、六种迟到结果顺序和 `durable_payload_joint_drain.py --with-saga` 通过；三进程满载 60 秒完成 78 个补偿流程。不替代同一签名候选跨平台和发布级 A/B。

N12-05/DC-18/20/54（`c8534023`，macOS ARM64，非统一候选）：`serial_saga_runtime.py --enlisted-start-only` 在业务行插入后分别改写 trace、清空关联、替换启动键、替换操作、改写尝试次数、删除预留及改写 lane。七次真实 HTTP 失败均无业务行、启动键、检查点、意图和预留，无外发。恢复后同键提交，重启并用不同 trace 重放不改原关联；实际投递仅一次，沿用首次 trace 和独立新 span。分组执行串行 Saga 默认场景、15 项原生 PostgreSQL 测试、六种迟到 RESULT 顺序及 `durable_payload_joint_drain.py --with-saga` 通过；三进程满载 60 秒完成 81 个补偿流程。未替代跨平台和发布级 A/B。

DC-18/21/39/54（`d2257b11`，macOS ARM64，非统一候选）：`durable_payload_joint_drain.py --with-saga` 真实 Neton HTTP、独立 PostgreSQL 与 MinIO 切换后再用事务入口建立待领取工作。真实 pg_dump/pg_restore 分别注入业务行缺失、外键缺失、预留丢失、队列错写及池绑定改变，五种恢复均回滚，不发布新代次；正常恢复时原业务行、审计证明和预留保持，原键、新键、直接业务更新和发送均拒绝。另验旧备份、并发恢复及归档后人工恢复审计隔离。只核对登记范围内的行覆盖及 V021 待领取占用，不以备份内容代替独立业务对账。

DC-18/39/40/41/54（`0eb70cb4`，macOS ARM64，非统一候选）：真实 Neton HTTP、独立 PostgreSQL 与 MinIO 的 `durable_payload_joint_drain.py --with-saga` 已从并发 `enqueueStart` 开始，在同一计划接续本地业务行、Saga、预留、审计及外部参与方、Inbox、Outbox、载荷和计时器证明。清单不符拒绝准备，目标缺外键不排空，源缺行不退休，目标触发器吞行时激活整笔回滚；原计划重试、激活提交丢回包后重启，旧库拒写，原键、金额和审计可查。另验三库两跳拒绝删表计划、补偿只释放一次。15 项原生 PostgreSQL 测试、备份恢复隔离、五类排空锁竞争及三进程持续 60 秒 80 个补偿流程通过。只支持本地显式登记的 public 不可变表（最多 8 张，saga_id 主键外键，每个启动一行，沿用总行数和字节界限），不代表任意业务表自动迁移或跨库原子开放。

DC-18/20/54（`a5f381f9`，macOS ARM64，非统一候选）：`serial_saga_runtime.py --enlisted-start-only` 真实 Neton HTTP + PostgreSQL 验证 `db.transaction(runtime)` / `enqueueStart`。无事务、未准备外层、子协程及嵌套独立 start 被拒；显式回滚及捕获键冲突后继续写均不留业务行、键、检查点、意图或占用；阻塞业务表时独立连接五表均不可见，提交后各一行。满额拒绝新键，重启后两种入口返回原 ID，库存只预留一次。另分组回归串行 Saga、15 项原生 PostgreSQL 测试、三进程持续 60 秒满载完成 80 个补偿流程；隔离磁盘耗尽启动/领取/退款/归档及 `durable_payload_joint_drain.py --with-saga` 联合 MinIO 迁移通过。后两组为既有入口回归，不代表新业务表自动参与跨库迁移，未替代统一候选。

DC-15/20/42/54（`4262082a`，macOS ARM64，非统一候选）：真实 Neton HTTP + 独立 PostgreSQL `durable_receipt_boundary.py` 在同步 Inbox 插入后及业务 SQL 后分别替换回执 ID、删除回执、篡改摘要。独立接收和嵌套 JOIN 共 12 种组合均返回 503 UNKNOWN；序列见证外层捕获后继续写入，最终回执、账本和后续写入均回滚。恢复后原键只生效一次，重启查得原回执。`durable_async_inbox.py` 含两项原生 InboxTransactionPostgresTest、`durable_inbox_migration.py`、`durable_inbox_backup.py` 通过。未替代其他写入口或统一候选验收。

DC-05/14/18/21/25/26/35（`8fa5dc04`，macOS ARM64，非统一候选）：真实 Neton HTTP + 独立 PostgreSQL `durable_async_inbox.py` 验证别名误指另一笔已完成消息时查询与重投均为 503 UNKNOWN，修复后原回执不变。直接申请短租约和领取提交时缩短租约各覆盖成功与拒绝，终态 UPDATE 跨过有效截止时业务、回传意图和终态均回滚，重启仅原回执完成。`durable_inbox_migration.py` 验证同步和异步目标库原消息调用 ID、摘要或期限变化时权威查询均为 Unknown，拒绝别名重放，修复后原回执可查。`durable_inbox_backup.py` 与 `durable_result_pool.py` 备份隔离、共享预留、停机和追踪回归通过。未替代统一候选验收。

N12-05/DC-14/18/23/30/50（`0ff9d669`，macOS ARM64，非统一候选）：真实 Neton HTTP + 独立 PostgreSQL `durable_result_outbox.py` 定向运行普通、预留及 CALLBACK 迁移。预留路径首次插入后丢失追踪或替换父 span、普通路径提前写入虚假终态，均实测 503 UNKNOWN、无 Inbox/RESULT 残留及业务效果；重试后源端停止投递，目标沿用原回执。预留及 CALLBACK 丢确认重启后沿用原 trace、不同尝试使用独立 span，未重复执行业务。`durable_result_pool.py` 全部场景通过，含别名重放、停机、备份隔离及追踪错写回滚。未替代统一候选验收。

DC-18/21/23/39/40/41/50（`c8bb6fdb`，macOS ARM64，非统一候选）：真实 Neton HTTP + 独立 PostgreSQL `durable_result_pool.py` 验证跳过占用、替换操作、改写期限、禁用容量保护均返回 503，未留下 Inbox、RESULT、占用或业务效果。恢复后两作用域争用唯一名额，别名与原键共用原占用，丢 ACK 重启和追踪错写回滚通过。`durable_result_outbox.py` 定向验证非共享绑定期限错写拒绝、按原键重试跨库接续及共享池耗尽清理。`durable_result_pool_move.py` 全部场景通过，含三库两跳、租约中确认、原审计保留、损坏快照回滚及恢复隔离。未替代统一候选验收。

DC-05/18/23（`46cfe15a`，macOS ARM64，非统一候选）：真实 Neton HTTP + 独立 PostgreSQL `durable_result_outbox.py` 定向验证截止已过和共享池尝试耗尽两条清理路径。分别注入跳过更新、误写 CONFIRMED、篡改 wire，均告警并回滚原行；移除故障后重启只进入 NEEDS_ATTENTION，未再次发送，原业务仅一次。V057/V075 单名额池在故障和恢复后均保留原回执占用。另验客户端与 worker 超时的八次上限、租约中迟到证明、跨库审计接续。共享池清理用例预置第八次尝试，未将其计作八次真实发送。

DC-18/21/23/39/41/49/51（`eb6a36fb`，macOS ARM64，非统一候选）：真实 Neton HTTP + 独立 PostgreSQL `serial_saga_runtime.py` 验证通道错写、租约延长回滚，投递前许可被替换不发请求，业务提交后替换许可则旧 ACK 不结算也不释放新许可，重启按原键查询。三进程持续饱和 60 秒完成 78 个补偿流程，每步仅一次业务效果；排空后迟到 RESULT 六种场景均仅推进一次。15 项原生测试及独立磁盘耗尽恢复通过。`durable_payload_joint_drain.py --with-saga` 联合 MinIO 验证业务表、Inbox、Outbox、载荷与计时器回执共同约束激活，重启后旧库拒写，原键和依赖审计保留，载荷 owner 可解除绑定。未替代跨平台和发布级性能验收。

DC-18/21/30/31/39/50（`d46c1e20`，macOS ARM64，非统一候选）：真实 Neton HTTP + 独立 PostgreSQL `durable_outbox_evidence.py` 验证人工重投被跳过、预算或调度时间错写、审计写入后载荷漂移均返回 503，投递整行回滚且不留命令键或审计。原键重试、迟到证明两种顺序、满额最后一个恢复名额及 8192 条跨库接续通过。`durable_dc30_http_fanout.py` 验证三目标缺员不准入、修复后只改变指定成员，重放沿用原审计；`durable_outbox_backup.py` 旧版与 V079 隔离通过。`durable_disk_full.py` 定向 `run_event_recovery` 实测管理审计表 53100，HTTP 503 并告警，释放空间重启后原消息仅一次交接、一次业务效果。未替代其他管理入口和统一候选验收。

DC-05/11/18/21/40（`435f8904`，macOS ARM64，非统一候选）：真实 Neton HTTP + PostgreSQL `durable_outbox_trace.py` 验证 EVENT 领取 token 替换、租约延长均不发送；接收方已提交后延长租约不能确认，重试时间错写回滚，重启沿用原信封和 trace、每次独立 span、业务仅一次。`durable_outbox_dispatch.py` 原测试在结算内改写第二次退避，触发新保护；改为仅在提交后匹配原预定时间再暂停，完整重跑保留 25 条、并发 2、退避区间、60 秒断网、SQL 时钟 ±1 小时和混合过期积压断言。排空、备份（含 V079）、跨库预留接续与恢复隔离、`run_event_dispatch` 领取及结算实盘耗尽均通过。未替代主机时钟偏移、跨平台和统一候选验收。

DC-21/31/40/41/47/54（`737ab9f4`，macOS ARM64，非统一候选）：`TimerMove(includeCommands=true)` 显式接管同名专用管理作用域。真实 Neton HTTP、独立 PostgreSQL `durable_timer_migration.py` 验证源退休及目标待命拒绝新命令，强杀导入不留半份审计，同计划恢复保留 APPLIED/CONFLICT 原回执与决定时间，异作用域同键不随迁；缺失或错误证明拒绝路由，重放不进入业务，新命令提交后丢响应、重启仍仅一次排程。额外完整命令与审计注入阻断激活及退休库恢复。默认关闭时另验旧计划与双数组快照仍可激活。`durable_payload_joint_drain.py --with-saga` 连同管理历史、计时器、Inbox/Outbox、MinIO 交接通过；`durable_control.py`、实盘耗尽 `run_timer_writes` 通过。未覆盖任意业务表、其他管理命令类型或统一候选。

DC-21/40/41/47/54（`33f7c996`，macOS ARM64，非统一候选）：独立 PostgreSQL 上 `durable_timer_migration.py` 验证预留计划错写、跳过释放、退休回执替换、退休后历史漂移、激活时源或目标回执替换、激活后历史漂移七处均回滚，逐表核对 owner、计时器及切换证据。强杀导入后原计划恢复，旧令牌失效，真实 HTTP 丢响应后原键可查，仅目标写入。`durable_control.py` 与 `durable_payload_joint_drain.py --with-saga` 通过，含恢复库隔离、跨库 Saga 原扣款与审计、MinIO 载荷交接和计时器依赖。其余迁移入口和统一候选仍待验。

DC-18/28/32/37/54（`c69f71bb`，macOS ARM64，非统一候选）：真实 Neton HTTP 与 PostgreSQL `durable_control.py`、`durable_disk_full.py` 定向 `run_timer_writes` 验证 owner 重建、排程插入、领取、续租、释放、触发、代次推进、循环触发与管理取消九处错写及实盘 53100，失败均保留原计时器、业务、命令与审计，磁盘耗尽返回 503 并告警，恢复后原身份只生效一次。`durable_timer_migration.py` 及 `durable_payload_joint_drain.py --with-saga` 通过，含跨库中断原计划接续、过期 token 拒绝、回执查证、MinIO 与 Saga 多资源屏障。

DC-05/14/18/23/26/39、N12-05（`6ff577ca`，macOS ARM64，非统一候选）：Async Inbox 领取核对原输入与租约，成功及拒绝提交前复核输入、终态和 owner 释放；RESULT 从领取到确认核对原业务决定、绑定及追踪，结算复核预定重试时刻。真实 Neton HTTP + PostgreSQL 下 `durable_result_outbox.py` 入口全部场景分五组通过，含新增的 Inbox 三类错写、RESULT 领取后或确认时业务结果错写、重试时间错写、并发变更阻断旧 ACK；原键恢复不重复生效，重投原 trace 使用独立 span。迟到证明用例在提交后暂停 worker，不改写调度。修复隔离与正常确认共用语句的 22P03 绑定问题后，独立 PostgreSQL 连续八轮坏信封后健康消息首次确认且无数据库 ERROR。`durable_inbox_migration.py`、六项 RESULT 实盘耗尽及 `durable_result_pool_group.py --reclaim-middle`（含 MinIO、两跳、审计与原预留）通过。仅 SQL 分行后重建并复测 Inbox 三类错写和迁移。未代替统一候选及性能门槛。

DC-18/21/39/50（`f7e8d428`，macOS ARM64，非统一候选）：真实 Neton HTTP 接收方提交后扣住 ACK 并强杀发送方，独立 PostgreSQL 从 LEASED 归档恢复到封存库。`durable_disk_full.py` 定向执行 `run_event_reconciliation`：在线及隔离对账写入均实测隔离表空间 ENOSPC、SQLSTATE 53100、明确告警及 HTTP 503，失败未改回执和尝试次数；释放空间重启后按原操作键先 APPLIED 再 ALREADY_APPLIED，原回执只结算一次，业务 7/1，备用代次保持不可写。另定向通过 `run_payload_reference`（MinIO 引用、读取租约与续租释放实盘故障），完整通过 `durable_outbox_backup.py`、`durable_outbox_evidence.py`，含人工恢复与证据两种顺序、8192 条满载迁移丢末批响应后原审计接续。未计作完整磁盘矩阵或跨平台结论。

DC-21/40/47/50/51（`8e38a746`，macOS ARM64，非统一候选）：Inbox、Outbox、载荷恢复在封存事务内核对批次版本连续性、前后游标和本地切换回执；Inbox/Outbox 同步封存载荷绑定和原键映射。`durable_outbox_continuation_move.py --with-restore` 实测缺映射表、批次起点错误、版本跳号、末游标漂移和激活摘要不符均回滚，原备用库代次及空提交表不变，正常归档再次恢复后两代均不可投递。`durable_inbox_backup.py`、`durable_inbox_migration.py`、`durable_outbox_backup.py`、`durable_external_payload_migration.py` 和 `durable_result_pool_group.py --reclaim-middle` 通过；真实 Neton HTTP、独立 PostgreSQL 与 MinIO 验证旧写者隔离、分组重启原键查回及审计保留、直传与分片闭合后迁移、恢复槽位及后台追踪。仅证明本地一致性，不能据此认定备份最新或恢复写权限。

DC-34/44/46/47/48/50/53（`5fcb496f`，macOS ARM64，非统一候选）：真实 Neton HTTP 与独立 PostgreSQL 在通用批次提交中分别改写游标、控制令牌、回执 ID、外部幂等键、载荷大小，均拒绝并回滚，原核验、映射及 STAGED 对象保留。退休清单或激活引用的退休 ID 被替换时仍 FROZEN，无新回执或开放效果。已准入持锁批次跨租约到期可提交，接管后旧令牌被拒，原键重放只返回原绑定。强杀、丢响应、重建目标、RESULT 对账与审计迁移、多目标 Outbox HTTP 和两例原生、PostgreSQL/MinIO `--reclaim-middle` 两跳联合迁移均通过。未覆盖其他存储驱动或统一候选。

DC-18/23/39/41/47/50/51、N12-05（`8ba463f0`，macOS ARM64，非统一候选）：普通 Inbox 与 Outbox 在首次激活事务切换阶段后复核实际数据，Outbox 以目标预留关联已安装的业务视图而非导入暂存表。AFTER 触发器分别改写终态与续接业务正文，均实测拒绝激活且回执、开放和安装结果回滚；同计划恢复、丢响应后重启原键查回。真实 HTTP、独立 PostgreSQL 与 MinIO 的混合载荷 Saga 组、`--reclaim-middle` 两跳、独立预留备份、多目标 HTTP 和原生两例、RESULT 迟到对账与审计迁移、Durable 原生测试和本地 DC-45 成本检查通过，不替代统一候选或发布级 A/B。

DC-18/39/41/47/51、N12-05（`64adc614`，macOS ARM64，非统一候选）：真实 HTTP、独立 PostgreSQL 和 MinIO 的 `durable_result_pool_group.py --reclaim-middle` 通过。激活阶段更新后的触发器清空追踪，序列确认已执行；整池激活拒绝并回滚，目标保持 FROZEN，无激活回执、开放作用域或新名额，权威查询未知。原计划重试并丢弃响应后重启接续，两跳中间库部分回收、三库预留一次兑现、Saga 最后开放、原审计和两个追踪根可查。独立整池切换四场景与 Durable 原生回归通过。

DC-23/35/39/50、N12-05（`9e7da139`，macOS ARM64，非统一候选）：RESULT 单条状态在同一快照核对原 Inbox 和可选审计。真实 Neton HTTP 与独立 PostgreSQL 七组回归：无 V047 的普通确认、跨库及绑定预留切换后改写消息身份，或人工确认迁移后破坏信封或审计时，单条状态返回 503 UNKNOWN；还原后原回执状态一致。损坏待处理项仍可诊断，不阻塞下一笔。待重试、在途对账、重启和追踪隔离复验通过。该核对针对单条状态，不将队列汇总计数视作独立交付证明。

DC-18/23/39、N12-05（`55a8f3dc`，macOS ARM64，非统一候选）：真实 Neton HTTP 与独立 PostgreSQL 在 RESULT 人工对账读取远端证明期间改写父 span，迟到证明返回 409，未写审计、未释放共享名额；确认后触发器清空追踪时返回 503，原追踪、待发状态和名额一起回滚。待重试及在途租约两条路径恢复后，原键并发对账与重启重放均只留原决策和一次业务效果。跨库切换、证明请求与日志隔离、Inbox 备份与容量边界回归通过。

DC-18/21/39/40/41（`3c6019b2`，macOS ARM64，非统一候选）：真实 Neton HTTP 与独立 PostgreSQL 的 pg_dump/pg_restore 验证未入池 RESULT。待发项的期限、操作 ID、消息 ID、结果、状态漂移及队列行缺失均拒绝恢复，原隔离代次 11 和完整队列不变。按作用域分别达到 256 未结清或 4096 保留记录时隔离检查成功（测试主动回滚），再给原待执行 Inbox 绑定一份 RESULT 预留则拒绝并回滚。已封存库不投递、不返回权威回执。共享池四组真实回归通过，含满额迁移、两跳接续、旧租约 ACK 前结算和审计保留。未据此推断备份新鲜度或跨平台通过。

DC-12/28/30/35/39/50（`602dab38`，macOS ARM64，非统一候选）：Outbox 清理在选取和更新时均核验分组。真实 PostgreSQL 原生用例验证修改保留期未同步摘要时清理 0 条；匹配的过期组先清理 1 条，剩余正文漂移时保留，恢复后仅清理最后 1 条。真实 Neton HTTP 三目标切换、后台清理失败重试、回执与人工恢复两种顺序、末个恢复槽、8192 条迁移丢失末次响应及激活后原审计查询均通过。

DC-21/29/30/35/47、N12-05（`3d25ea2f`，macOS ARM64，非统一候选）：真实 Neton HTTP、独立 PostgreSQL 三目标 EVENT 同时丢失一个非锚点成员及其提交键时，剩余两项拒绝领取、原键查询返回未知、拒绝重提及生成迁移清单，独立消息仍只交付一次。恢复记录后跨库切换、目标重启重提交均保留原调用、三组操作和消息 ID。原生两例、pg_dump/restore、复制、追踪、成本与 PostgreSQL/MinIO 混合续接回归通过。新三目标及以上组用内部 v2 成员键保留数量；历史 v1 全部正文已清除后无法反证原始成员数，不计为该场景通过。

DC-21/29/30/35/47、N12-05（`e838eb51`，macOS ARM64，非统一候选）：真实 Neton HTTP、独立 PostgreSQL 验证双目标 EVENT 的追踪不一致时，两成员均不领取，后续独立事件仍交付一次；组状态、单成员状态、对账与原键查证不误报成功。修复后原键查回原成员。冻结源的追踪、载荷、schema 或派生键漂移阻断 manifest；目标 VERIFIED 后追踪漂移拒绝激活，修复后按原计划激活。pg_dump/pg_restore 的 13 组损坏归档均回滚，部分压缩与 V029 之前归档保留隔离。`durable_dc30_http_fanout.py`（含两项原生测试）、`durable_outbox_backup.py`、`durable_outbox_copy.py`、`durable_keyed_outbox.py`、`durable_outbox_trace.py`、`durable_cost.py`、`durable_result_pool_group.py --mixed-continuations`（含 MinIO）、Durable 原生和数据库必测报告通过。组内一致性检查不等于从原摘要还原任意多目标名单，尚无三目标丢失单成员后的完整性证据。

DC-17/18/21/30/45/54、N12-05（`26f869b4`，macOS ARM64，非统一候选）：真实 Neton HTTP、独立 PostgreSQL 验证 V079 外键绑定错列时拒写、原键仍可查，修复后可用原键写入；pg_dump/pg_restore 的 10 组错误外键和残缺结构均回滚，正常 V079 与旧配置恢复保持隔离。普通与共享容量模式下 INSERT 跨接收截止不留新键或业务写入；多目标写入对单成员重放额度、业务回调改写追踪均整组回滚，按原键恢复，跨库与重启只补缺失回执。`durable_cost.py`、`durable_keyed_outbox.py`、`durable_outbox_backup.py`、`durable_outbox_continuation.py` 及其迁移恢复、`durable_outbox_trace.py`、`durable_dc30_http_fanout.py`（含 Saga 两项原生测试）、`durable_result_pool_group.py --mixed-continuations`（含 MinIO）、Durable 原生及数据库必测报告通过。前版 `11d5d10a` 的 PostgreSQL、发布依赖基线及 Durable 分组已通过，Linux x64/ARM64 传输作业遇 Central 429；不代替同候选跨平台与发布级 A/B。

DC-18/29/45/54、N12-05（`11d5d10a`，macOS ARM64，非统一候选）：普通 EVENT 与预留写入复用落库复核。`durable_keyed_outbox.py` 以真实 HTTP、PostgreSQL 在普通和 V079 两种配置下分别走 submit 与捕获异常的 JOIN，12 组 AFTER 改写载荷、追踪或重放预算均拒绝，业务和键不残留、容量不泄漏，撤销故障后按原键提交与重查仅一条事件。`durable_outbox_continuation.py`、`durable_outbox_trace.py`、混合冻结版本 Saga 与 MinIO 联合迁移、`durable_cost.py`、Durable 原生和数据库必测报告通过。新增落库读的发布级开销仍待同候选 A/B。前版 `e969d393` CI 49089420082 的 Linux Durable 主任务和五组通过；依赖基线和 PostgreSQL 遇 Central 429，本机在线基线遇 TLS EOF。PostgreSQL 专用缓存冷启动时尝试复用 Linux 共享缓存，未改校验来源和门槛，待 CI 复验。

DC-18/21/39/41/50/51、N12-05（`e969d393`，macOS ARM64，非统一候选）：真实 Neton HTTP、独立 PostgreSQL 和 MinIO 联合迁移。V055 与 V079 下父预留及子业务回调 AFTER 触发器改写追踪均拒绝并回滚，按原键重试只生效一次；无追踪父任务不采纳兑现请求的追踪。已兑现子任务的 span 漂移阻断 manifest，追踪丢失阻断 pg_dump/pg_restore 接管并保留原备用库。`durable_outbox_continuation.py`、`durable_outbox_continuation_move.py`（恢复、活跃 Saga、混合冻结版本三种模式）、`durable_outbox_trace.py`、Durable 原生测试和数据库必测报告通过；原计划恢复后审计可查、Saga 最后启用，两次投递尝试仅一份回执和一次业务效果。前版 `40aa367b` 的 Linux Durable 和双端参考构建通过，PostgreSQL 作业依赖解析遇 429，不能算通过。

DC-21/33/38/41（`f03c6fe1`、`40aa367b`，macOS ARM64，非统一候选）：V082 对 owner 绑定的直传关闭、校验和精确删除探测，在独立确认执行器排空后按原租户、owner、上传摘要、探测令牌与删除尝试解除并同事务审计。真实 Neton HTTP、PostgreSQL、MinIO 验证清理失败回滚、错误身份或排空锁竞争拒绝、漏审计回滚、重复解除无效；pg_dump/pg_restore 的隔离库保留原审计但不能解除探测，原库重新查证后只删除原版本一次。`durable_payload_version.py`、`durable_payload_delete_recovery.py`、`durable_external_payload_migration.py`、原生数据库必测报告及 42 项 CI 脚本测试通过。独立排空证据仍由部署方提供。上一版 `a8ed2651` CI 49084114780 Linux Durable 主任务和五组通过，参考构建和 PostgreSQL 作业在解析依赖时遇 Maven Central 429；已分离两作业 Gradle 缓存键，未改源或门槛，待远端复验。

DC-21/33/38/41/51/54（`a8ed2651`，macOS ARM64，非统一候选）：真实 Neton HTTP、独立 PostgreSQL 和 MinIO 注入探测记录删除失败，确认完成查证保留 COMPLETING、过期 Part 保留原尝试和空证明且未发送 Abort；V081 无独立证据或 nonce 不匹配不能解除，精确解除后按原版本恢复，Complete 和 Abort 不重复。以 PostgreSQL 事务 ID 验证直传关闭、直传与分片暂存、精确删除结算与探测清理同事务。V081 仅适用于版本化分片，不替代生产侧排空证明。原生 Durable 测试和 `durable_multipart_version.py`、`durable_multipart_part_recovery.py`、`durable_multipart_lifecycle.py`、`durable_payload_version.py`、`durable_payload_delete_recovery.py`、`durable_payload_drain.py`、`durable_external_payload_migration.py` 通过。上一版 CI 49082436641 Linux x64 及 Windows 传输已通过，在线依赖基线及 Linux 参考构建遇 Maven Central 429，GitHub 拒绝手动重跑；不计整体通过。

DC-21/33/38/41/49/51（`0a903ddf`，macOS ARM64，非统一候选）：V065 分片生命周期恢复把静止证明、状态迁移与探测记录删除合并提交。真实 Neton HTTP、独立 PostgreSQL 16.9 和 MinIO 注入拒绝删除，验证 ABORTING 保留、无错误回执，重启不重复 Abort。V080 仅允许依据独立提供的原探测排空证据解除匹配阻塞，错误租户、错误令牌、缺证明、恢复隔离与重复解除均拒绝；解除后仍须后台核对原上传确实不存在。原生 Durable 测试及完整 `run-durable-object-contracts.sh` 通过，含 Saga 六种迟到 RESULT 时序、备份隔离、混合载荷、预留容量和多跳回收。上一版 `65f65618` CI 49078940523 Linux objects 停在 ABORTING，未留数据库快照，不能断言唯一原因；Linux x64 传输解析依赖六次遭 Maven Central 429。新提交仍需远端复验。

DC-05/18/21/23/30/39/41、N12-05（`65f65618`，macOS ARM64，非统一候选）：真实 Neton HTTP 与独立 PostgreSQL 验证在途 QUERY 追踪改写时原 ACK 不交接，重投返回同一回执；终态插入触发器改写轮询尝试次数时终态与改写同事务回滚，重启只查原回执、业务只执行一次。RESULT 租约被延长 100ms 后旧 ACK 不能确认，重新领取按原报文确认一次；合法缩短租约及过期拒绝仍通过。Durable 原生测试及 `durable_query_command.py`、`durable_result_outbox.py`、`durable_result_pool.py`、`durable_result_pool_move.py`、`durable_dc30_sender_results.py`、`durable_dc30_http_fanout.py` 全通过。上一提交 `6afb571e` 的 Backend CI 49076703285 Linux Durable 主任务与五组通过，但 Linux x64 传输稳定性解析依赖连续六次遇 Maven Central 429，工作流排队期间 GitHub 拒绝单项重跑；不计 CI 通过。

DC-05/18/21/23/30/39/40/41、N12-05（`6afb571e`，macOS ARM64，非统一候选）：真实 Neton HTTP 与独立 PostgreSQL 验证 QUERY 发送领取改写追踪、轮询领取替换回执均回滚，故障阶段不发对应请求，恢复后原回执完成、仅一次发送和入账；RESULT 丢 ACK 后再领取改写尝试次数或追踪均回滚，无新增发送，原名额仍占用，恢复后按原报文确认。三库连续迁移初跑退役遇到 503 BUSY，改用既有屏障确定性等待旧进程两路扫描，保留同一进程切换前后拒写和退役 200 断言。最终 Durable 原生测试及 `durable_query_command.py`、`durable_result_outbox.py`、`durable_result_pool.py`、`durable_result_pool_move.py` 全部通过，含备份隔离、审计接续及容量恢复。上一提交 `1fc5727f` Backend CI 49073880150 的 Linux Durable 主任务和五分组通过，不代表完整 CI 或本次候选通过。

DC-05/11/18/21/30/39/50、N12-05（`1fc5727f`，macOS ARM64，非统一候选）：真实 Neton HTTP 与独立 PostgreSQL 验证 EVENT 领取前后触发器改写载荷或追踪时事务回滚，仍为 READY、零尝试、无网络投递。交接清空追踪、替换载荷、增大重投额度及把待重试改为隔离均回滚；重启按原信封和追踪根仅生效一次。最终构建通过 Durable 原生测试、`durable_outbox_trace.py`、`durable_outbox_dispatch.py`、`durable_outbox_evidence.py`、`durable_outbox_backup.py` 和 `durable_dc30_http_fanout.py`，覆盖 60 秒断网及 SQL 时钟偏移、备份隔离、恢复名额和 8192 条跨库迁移审计。新增 PostgreSQL 指纹成本未做发布级 A/B。上一提交 `b10bd697` Backend CI 49071406345 Linux Durable 主任务与五分组通过，不代表整条 CI 通过。

DC-05/18/21/23/39/41、N12-05（`b10bd697`，macOS ARM64，非统一候选）：真实 Neton HTTP、独立 PostgreSQL 复现人工恢复丢审计仍返回 200；修复后遗漏或替换审计均返回 503 UNKNOWN，确认与共享名额释放回滚。自动回传在事务内核对信封字节摘要、期限、作用域、尝试次数、失败原因和 Inbox 追踪；实测信封追加空格、名额已删除后改写次数或追踪均不确认，竞争作用域仍拒绝，重启按原信封只释放一次。最终构建通过 Durable 原生测试、`durable_result_pool.py`、`durable_result_pool_move.py`、普通信封错写及等待/在途/跨库人工恢复，含两跳原审计查证与恢复库隔离。上一提交 `cd9ae80b` Backend CI 49068745677 的 Linux Durable 主任务和五组分片通过，非全流程结论。

DC-05/21/30/41、N12-05（`cd9ae80b`，macOS ARM64，非统一候选）：QUERY 后台交接与轮询在事务内逐项核对预期 dispatch JSON、原 trace/parent 及有效期限。真实 Neton HTTP 和独立 PostgreSQL 注入交接回执错写、追踪字段同时清空、轮询次数改写，均回滚；原租约到期按原信封取得同一回执，轮询进程重启只查询不重发，业务仅生效一次。原生 Durable 测试及 `durable_query_command.py` 全部 17 个场景分三组通过，包括超时、取消、切换与恢复库双代次隔离。上一提交 `97fd587d` Backend CI 49066224052 的 Linux Durable 主任务、五组分片与发布依赖基线通过，非全流程结论。

DC-12/28/32/54（`97fd587d`，macOS ARM64，非统一候选）：`fireWhen` 资格拒绝、旧版本或旧 owner 和独立 `retire` 拒绝均回滚前置回调的本地写入。真实 Neton HTTP 双实例及 PostgreSQL 在拒绝、强杀、重建及归档竞争中核对计数，只有两次成功归档与一次成功触发留下对应写入。Durable 原生 6 项、`durable_control.py`、`durable_timer_migration.py`、`durable_saga.py` 全部 17 个 Checkout 场景通过。上一提交 `e023a077` Linux Backend CI 49063931648 的 Durable 主任务和五组分片全部成功，含 DC-45 与 MinIO 联合迁移；依赖基线 HTTP 429，本机在线复核通过不替代远端，也不计入统一候选。

DC-18/21/39/41/45/51/54（`e023a077`，macOS ARM64，非统一候选）：修复 Linux 49059687324 联合计时器准备时未设置宿主 150ms/900ms 限制的问题，独立与联合入口共用设置和清理，保留原断言。用打包校验后解包的同一原生程序、真实 Neton HTTP、独立 PostgreSQL 和 MinIO 跑通 `durable_timer_migration.py`、`durable_payload_joint_drain.py --with-saga`、`durable_result_pool_group.py --reclaim-middle`、`durable_payload_read_cost.py`，覆盖中断同计划恢复、旧写入隔离、原键及审计、单次效果、第三库回收和 16 个有效读者。另强制屏障报错确认保留失败并只附数量及状态。49060767114 Durable 超时，Linux KSP 与 PostgreSQL 依赖下载 429；Backend CI 改为校验同一归档后五组并行必过，逐项核对 52 条命令未删减，Linux 重跑及 DC-45 偶发失败仍待确认。

DC-18/26/31/36/39/41/42/47（`8219f97c`，macOS ARM64 debug，SHA-256 `f684ee306cc68acd839382d999308b000429e19b65d6cb5a61f9267e20937fef`）：真实 Neton HTTP 三服务、独立 PostgreSQL，`durable_saga.py` 的 17 个场景及 `saga_cancel_drain.py` 通过。旧版续租在写入内超期仍返回 RENEWED；修复后续租、交接、重试、处置审计越过原租约和交接跨排空截止均回滚，重启按原回执查证、库存仅释放一次。人工恢复在记录锁、审计插入或查询等待中撤权不返回决定、不增额度；锁超时明确 503。目标漏写处置审计、漏写冲突决定或改写证据都回滚整体激活，同计划恢复后原键可查。另 `e380bad3` Linux Backend CI 49058630917 的 Durable HTTP crash and receipt contracts 步骤成功（含 DC-45），不代表全工作流或统一候选通过。

DC-18/21/25/29/39/41/42（`c55c0710`，macOS ARM64 debug，SHA-256 `ac778c8e14ffde36b5cbb7ed9eec2b00907e3d5c78cb945c32c9f2e3b9024e21`）：真实 Neton HTTP 与 PostgreSQL 的 `saga_start_keys.py` 通过，启动键表锁阻塞既有键和缺键读取、创建均有界返回 503 UNKNOWN，队列受阻明确返回 503 GATE_BUSY；无残留启动键、状态或意图，释放后原键仅创建一次。`saga_forward_cutover.py` 三组及通用 `serial_saga_runtime.py` 的 pool_race、backup、migrate+next_hop、capacity_pressure、nested_trace 通过，非统一候选。此前 `2f8b87fc` 的 Linux PostgreSQL 任务 150905934153 在下载 sqlx4k-postgres 1.18.0 时遇 Maven 429，未执行测试。

DC-14/21/26/32/42/54（`60694470`，macOS ARM64 debug，SHA-256 `bf08cc33035254acb7d8d53b2f7ae877627d0f85c2449876ca03e86f2ed65b89`）：真实 Neton HTTP 与 PostgreSQL 触发器内跨原租约，旧版 Inbox 误提交成功、旧定时器续租返回 200，修复后 `durable_async_inbox.py` 含两项原生 PostgreSQL 桥测试、`durable_control.py`、`durable_timer_migration.py` 通过。成功与拒绝均回滚至 RECEIVED，无业务和终态意图残留，重启沿用原回执。迟到续租、释放、触发及后继生成全部回滚，接管后原代只推进一次；定时器跨库中断恢复、备份隔离和原键查询通过。提取共用时钟检查及定时器修复前的 Inbox 构建（SHA-256 `f63011aa8726b7a32e01aef576dee327fa63d3186edfeaff068d808a57b5c9ce`）另跑通完整 `durable_result_outbox.py`，含预留、跨库、追踪与对账竞争。非统一候选。

DC-18/21/39/40/41/42/51（`2f8b87fc`，macOS ARM64 debug，SHA-256 `03f6462ac157724741dd81b08724314fce3d0edc4cd9c8cb71141d8df82d4dc7`）：真实 Neton HTTP、独立 PostgreSQL、MinIO。`durable_outbox_backup.py` 旧模式与 V079 均通过，名额表、登记触发器、双向外键或空闲/已占名额损坏均回滚，恢复代不重投。`durable_result_pool_group.py --reclaim-middle` 通过：两跳原计划恢复、中间库后继及名额封存，V055 预留兑换前后中间库 4、最终库 5 个名额，子效果一次，原回执、审计、部分回收后剩余对象迁移和两条追踪根四次发送均核对。仅本机关键路径，非统一候选。

DC-45（`e380bad3`，macOS ARM64 debug）：HTTP/1 断连观察取消后关闭早于读操作退出，确定性用例复现，Linux 适配器延后关闭已取消的读，主动停机仍可唤醒活跃读者。345 项 HTTP 测试通过，含包装流 128 次 TCP 与真实 Neton 16 并发共 256 次短连接；本机 `durable_cost.py` 九组各 128 次并发 16、最后一席和热点读者通过。上版 Linux 49057987584 构建前 Maven 429，未执行 DC-45；本次仅对齐构建前 429 重试上限，5 项 CI 脚本测试通过。Linux 重置根因与修复效果待实测，非统一候选。

DC-18/21/29/41/45/54（`397aed0d`，macOS ARM64 debug，SHA-256 `1881af048ea677c965ab44b359eb70c08d7f57e4266f6f0671f1dcbd69ee6191`）：V079 普通 EVENT 共享 writer 行，4096 个提交键以双向外键约束本库名额，复合写与 V055 保留独占保护。真实 Neton HTTP 与 PostgreSQL 两进程屏障通过同键同回执、异参冲突、最后一席、批量部分回滚、停用登记触发器不误提交、退休等待后拒绝。`durable_keyed_outbox.py`、`durable_outbox_copy.py`、`durable_outbox_continuation.py` 通过，含新旧库模式切换、恢复隔离和预留。`durable_cost.py` 保留原六组及 MinIO，加测共享三组，每组 128 次并发 16；共享 batch-join 128 次 gate、2688 次 SQL，WAL 1542523 字节，不宣称发布性能达标。上版 `41d0b970` Linux 49057285920 在 no-schema 请求 48 连接重置（进程存活，4 个 io_uring 描述符，connectionFaults=0），根因未定。

DC-45（`41d0b970`，macOS ARM64 debug，SHA-256 `1c560b5be30c8dde54c30302f9411a645c8779d6ddc85971394d09b43facd5db`）：数据库原生测试及 `durable_cost.py` 真实 HTTP、PostgreSQL 16、MinIO 通过。六组各 128 次、并发 16，sqlx4k 的 size/idle 差值采样峰值均为 10/10；普通事务和未装表均 384 次 SQL、零 gate/reader。计时区外独占 writer 行，确认状态请求阻塞、放锁后原键成功，pg_locks.waitstart 采样最大 20007 µs。batch-join 128 次门控、2688 次 SQL，峰值 9 个等待者，最大观测等待 132901 µs。采样为下界，非全量等待；SQL 次数不替代协议往返，不据此评判发布性能或 Linux 断连。

DC-05/11/18/21/23/26/39/41/45/49/51、N12-05（`71f8c02d`，macOS ARM64 debug，SHA-256 `c43d00f42b0ccb68a4c98b40fff0ee0346b33f9a2838a7fff7b99384f5a3fd20`）：旧版 PostgreSQL 触发器内越过排空或租约截止仍生成后继，过期 RESULT 也能隔离坏信封。修复后真实 Neton HTTP、独立 PostgreSQL 的 `serial_saga_runtime.py` 五种 settlement_lock 和 backup 通过：过期推进及后继额度回滚，原令牌释放，原计划切库、原键和回执接续，reserve 仅一次。`durable_result_outbox.py` 全脚本通过，坏信封由第三次领取隔离，仅一次告警；`durable_result_pool_group.py --reclaim-middle` 两跳 MinIO 回收、恢复隔离、预留、原审计和投递追踪通过。`durable_cost.py` 本机六组各 128 次并发 16 及热点读者通过；上版 `53a7de2b` Linux Backend CI 49056095777 的 DC-45 status 请求 78 断管，进程未退出，未定位根因，新增驱动及连接错误计数待 Linux 复核。不替代统一签名候选或发布级 A/B。

DC-05/18/21/26/30/39/41/51、N12-05（`53a7de2b`，macOS ARM64 debug，SHA-256 `3b173455454d2ceea7e10f0bb12f10238a836e59f004378f69aa716c8707ad9f`）：旧版 EVENT、QUERY、RESULT 都能在 ACK 更新期间越过原租约后错误确认。真实 PostgreSQL 的 AFTER UPDATE 屏障和非事务序列见证后，新版均回滚并按原信封、原回执接管，业务只执行一次。另复现空 RESULT 扫描占用 V057 接收锁，现先判定有到期工作再取锁，锁内复核不变。`durable_outbox_dispatch.py`、`durable_query_command.py`、`durable_result_outbox.py`、`durable_result_pool.py`、`durable_result_pool_group.py --reclaim-middle` 和原生测试通过，含真实 HTTP、独立 PostgreSQL 和 MinIO，两跳迁移保留预留、原键、审计，两条原始追踪和四个发送 span 对应。上一提交的 Linux x64 transport 子任务遇 Maven Central 429，非统一候选。

DC-21/23/26/30/39/41/49（`e099dba2`，macOS ARM64 debug，SHA-256 `4bd82b5816e5d01530d4d0889ae0d08d6217444111342189d430756ad06f5216`）：真实 Neton HTTP 与独立 PostgreSQL。旧版 AFTER INSERT 改写失败原因后仍 ACK 原 RESULT；`durable_dc30_sender_results.py` 验证改写终态或冲突摘要返回 503 UNKNOWN 且无残留。非事务序列见证截止前已插入，触发器等待跨过排空期限后回滚，重复排空不延长截止，切换后按原键结算、业务一次。`durable_query_command.py`、`durable_callback_fanout.py` 含备份隔离及追踪、Durable 原生测试及 `durable_cost.py` 含 MinIO 本机通过。DC-45 Linux 工作流 49052651576、49052932172 的 Durable HTTP 子任务分别在普通写和状态组断连，已加诊断，未降并发、未增加重试；Linux 未通过，非统一候选。

DC-31/36/39/50/54（`be52154f`，macOS ARM64 debug，SHA-256 `480d07d19da9eea4c16852b20d62f27625a8457b827ad8cd5bd41b17697fbff6`）：真实 Neton HTTP、独立 PostgreSQL。旧版首次取消在审计被替换为 CONFLICT 后仍返回 200 APPLIED；修复后 `durable_control.py` 验证单独改审计、同时改写命令与审计、COMMIT 时触发 V077 拒绝均返回 503 UNKNOWN，无残留决定或计时器变更；原键重试一次提交，重放不再更新 owner。`durable_outbox_evidence.py` 验证 V078 拒绝错误恢复原因后原隔离状态、尝试额度和冲突证据不变，无残留审计；两种迟到回执顺序、8,192 条记录迁移丢最终响应及激活后原审计查回通过。Durable 原生测试、数据库编译 ABI 和 API/ABI 策略检查通过。非统一候选。

DC-18/54（`4a3382df`，macOS ARM64，`durable_outbox_continuation.py`）：四个真实 Neton HTTP 进程共享独立 PostgreSQL。总容量 5、恢复预留 2、已有一个父任务及其预留。跨命名空间普通生产者分别直接及嵌套 JOIN 提交八条；非事务序列证实两次都已插入两条事件才触及限制，HTTP 409 后业务行、信封和提交键全回滚，另一实例逐键查无记录。之后两实例竞争余下预留仅一方成功，普通名额用尽后两条恢复均能兑现，丢响应重启后按原键查回，没有重复效果。不替代统一候选。

DC-45（`a44413d2`，macOS ARM64 debug，SHA-256 `6020535893d077428cb92d6c6ae1b9ca07e04fcb66073f32e0906c09a739d661`）：`durable_cost.py` 在独立 PostgreSQL 16 上每组 128 次真实 Neton HTTP、并发 16。无表和已装表的普通事务各 384 次 SQL、零 Durable SQL；状态与单条 JOIN 各 128 次控制查询、零 reader。直接批量和嵌套 JOIN 各 1,024 条原键与回执逐条匹配，各 128 次控制查询、2,688 次 SQL，语句 WAL 1,083,304 / 1,099,088 字节，p99 264.92 / 264.26 ms，62.47 / 63.34 请求每秒；均采到最多 10 个连接、9 个锁等待者。停写拒绝后原键重试成功。四实例共读一个 MinIO 对象，16 个独立有界租约、第 17 个拒绝、摘引用后回收受阻、全部内容核对并释放后回收成功。`durable_keyed_outbox.py` 通过。仅本地诊断，非发布性能结论。

N12-05、DC-18/23/30/39/41/51（`f3e34959`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、MinIO）：`durable_query_command.py` 在 worker 注入无关 HTTP 和带用户信息的日志上下文，先重启处理首个已提交消息，再交替处理旧版无追踪和另一条有追踪消息。三次业务效果各一次，HTTP 和日志 span 对应，父 span 来自首次接收，旧消息不借用 worker 身份。`durable_result_outbox.py` 全套、`durable_callback_fanout.py`、`durable_outbox_copy.py` 及 `durable_result_pool_group.py --reclaim-middle` 通过，包括容量预留、撤权、两次切换及重投的两条原始链路与四个独立发送 span。HTTP、Durable 原生测试、HTTP 编译 ABI 及 API/ABI 策略检查通过。非统一候选。

DC-21/31/32/47（`cbddd8f6`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL）：`durable_timer_migration.py` 实测冻结前活跃 owner 错配不撤销两份租约、不产生退休凭据；重算摘要后导入错代快照仍回滚，原计划可继续激活。真实 pg_dump/pg_restore 注入退休快照漂移、活跃代次不匹配及缺审计决定，数据和封存标记整批回滚。两侧正常归档重复恢复后保留原管理回执，HTTP 原键查询和重放均返回 503 UNKNOWN，无法删改历史。`durable_control.py`、`durable_outbox_evidence.py`（含 8,192 条满载跨库迁移）及 Durable/Saga 原生测试通过。非统一候选。

DC-21/32/42/54（`1cd8fb3f`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL）：`durable_control.py` 验证普通外层事务直接创建、调度、取消和归档被拒，未进入 owner 回调。`fireAndSchedule` 在后继插入触发器处强杀进程，重启后原租约、世代和业务计数未变；触发器注入插入期间租约失效也整体回滚。原领取凭据有效时重试仅一次生效，旧凭据再调返回 409。`durable_timer_migration.py` 验证切换后路由仅在目标库提交旧代 FIRED 与新代 SCHEDULED，原库无新增；源、目标备份隔离、150ms 锁超时及 900ms 语句超时保持通过。事务权威与 Durable/Saga 原生测试通过，非统一候选。

DC-18/31/39/47/50（`33d79d72`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL）：`durable_outbox_evidence.py` 实测源端拒绝缺失或错配额度、尝试数越界和审计摘要漂移。重算页摘要后，损坏的决策摘要、与 APPLIED 不符但局部合法的次数和额度均返回 409，数据、批次回执、游标及 manifest 版本均未前进。核验后目标漂移拒绝激活，无激活回执且不可写；修复后原计划继续，原键可查。8,192 条满载迁移末批丢响应重试通过。另回归 `durable_outbox_copy.py`、`durable_outbox_continuation_move.py --with-restore` 及 `durable_result_pool_group.py --reclaim-middle`，真实 MinIO 联合迁移、读租约回收、两条原始追踪链和四次独立发送 span 通过。非统一候选。

DC-18/21/31/39、N12-05（`bdcdd460`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、真实 pg_dump / pg_restore）：`durable_outbox_backup.py` 新增恢复历史归档。缺业务审计表、重投额度清零或增加、尝试次数前移或回退、缺业务审计、原因错配、缺通用审计共八种故障均回滚，代次与原数据不变。完整归档保持 APPLIED、CONFLICT、原提交键、trace 和服务端 span；两代进程都不派发、不提供权威决定，在线端原键仍可查。独立非所有者账号不能改写审计、提交键、重试额度、追踪或扇出身份；独立回执对账及二次封存仍通过。另验 QUERY/CALLBACK 隔离、已花费与待兑换预留迁移、12 次网络尝试的超时取消及重启追踪。非统一候选。

DC-18/31/36/39/50（`66fd4994`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL，fixture SHA-256 `bb97c62a1acacce833616c1106f76988b44d577553caaa67252f41f048020105`）：人工重投提交后不读响应强杀，重启按原命令只读查回同一回执，并发迟到证据只确认原投递。跨库激活前 UNKNOWN，激活后能查回 APPLIED 和 CONFLICT；旧库业务审计缺失或错配时，原键本地读取、重放、路由读取均不交付决定，未发行键仍可区分。V078 拒绝损坏历史、错作用域、错摘要、缺审计、改写、删除及清空；满载 4096 条操作和 4096 条恢复历史跨库、末批丢响应通过。同构建复验管理命令、定时器桥与串行 Saga 手工归档恢复；独立 PostgreSQL 事务权威测试通过。不是统一签名候选。

DC-18/31/36/39/41/42/50（`b28b817e`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL）：V077 拒绝安装到缺失或冲突审计的旧库，未留半套约束；正常升级后拒绝未定案占位、缺失或错配审计、改键、改判、删除和清空。通用管理命令查询与重放遇审计损坏不返回决定，审计锁受阻时已知键和未知键均有界返回 UNKNOWN，解锁后恢复区分。`durable_control.py`、`saga_forward_cutover.py`、串行 Saga 手工归档恢复及两跳迁移通过；`durable_outbox_evidence.py` 实测满载 4096 条操作和 4096 条恢复历史迁移、末批丢响应、审计漂移拒绝激活、恢复原键不重复生效。未替代其他业务专属审计或统一候选验收。

DC-18/21/31/39/41/42/51、N12-05（`09aa910f`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL 和 MinIO）：`durable_result_pool_move.py` 四组通过。在途 RESULT 的独立证据结算提交后不读响应并强杀，重启与两次整池迁移后按原回执和命令 ID 找回同一决定；未开放、退役及恢复库不提供权威结果。V076 在源和第三库拒绝改写、删除和清空已确认历史。另验 V047 旧数据操作人不匹配报冲突、损坏证据返回 UNKNOWN。`durable_result_pool_group.py --reclaim-middle` 同组两跳通过：中间库部分回收、第三库读取租约保护、预留只兑换一次；锁等待时状态、审计和命令查询均为 UNKNOWN，普通确认不产生人工决定，两条原始 trace 的四次网络尝试与日志逐一对应。未替代统一候选验收。

DC-05/18/21/39/41、N12-05（`f11996a5`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL）：已尝试的 RESULT 在 PENDING 或 LEASED 可由独立发送方原始证据确认。首次 ACK 丢失后阻塞查证，新尝试接管则旧决定被拒；并发恢复只生成同一审计，清除租约，迟到匹配 ACK 不改写，重启后原键可查，业务只入账一次，原 trace 与各次独立 span 对应。V075 拦截名额删除未生效的确认；持锁期间无半提交，释放后原池名额归还。整池带审计两跳与恢复、带预留 Saga 双跳、耗尽后证据结算和原生 Durable/Saga 测试通过。非统一候选。

DC-18/21/35/39/42/54（`46063535`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、真实 MinIO）：同步、嵌套与异步 Inbox 持锁超时无 ACK、无入账，放锁原键重试一次生效；异步入口保留更短的数据库限额。分别阻塞源退休、目标激活和对象绑定查询，期限内返回 UNKNOWN 且不访问 MinIO。修正独立闭合载荷重启时未携带原 profile 的配置，缺失或错配仍拒读。整池 RESULT 一跳及带 Outbox 预留的两跳中同时阻塞状态与审计，均 UNKNOWN，放锁恢复 PENDING 与 NOT_FOUND，预留不变。带真实审计的两跳、备份隔离、后台投递追踪、完整外部载荷迁移和原生 Durable/Saga 测试通过。非统一候选。

DC-33/41/51（`8df05860`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、三套真实 MinIO）：V074 与 `--reclaim-middle` 验证首跳激活后一个管理型对象合法解绑并回收，次跳只迁移余下活跃对象；原批次审计留在中间库，第三库无该批次，漏报活跃绑定的库存被 PostgreSQL 拒绝。完整 `--regroup-mixed` 同样通过，覆盖备份隔离、预留兑换一次和 RESULT 追踪。仅覆盖非空库存，不代表统一候选。

DC-33/51（`1433fe4d`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、三套真实 MinIO）：`--regroup-mixed` 两跳后逐个验证第三库 owner 与 GET 租约分别阻止回收，解绑后在途读取返回 `UNKNOWN`，租约释放后仅删除第三库副本，中间库原对象仍在。重启重放激活返回原回执，无新对象请求、无引用复活，激活、批次与绑定审计逐行一致。完整联合用例通过，新增 CI 必检标记；未计入跨平台候选。

DC-18/21/33/38/39/40/41/51（`36122696`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、三套真实 MinIO）：`--regroup-mixed` 连续两跳同组迁移串行 Saga、带预留 Outbox、整池 RESULT 与完整混合载荷。中间库在途 GET 阻止排空，新读拒绝，释放后按原计划继续；丢失准备和激活响应后重启，第三库按原批次键核对 owner、摘要和内容。旧库拒读，恢复备份不获权威，管理回执仍可查，补偿与预留兑换各一次；两条原 trace 关联四个新网络 span。原生 Durable/Saga 测试与独立 mixed 用例通过。只覆盖前一跳绑定完整的库存，不代表统一候选。

DC-18/21/39/40/41/51（`a3737da6`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、真实 MinIO）：V072 在保留 V056 物理写入代次保护的同时绑定前次激活回执。`durable_result_pool_group.py --regroup-continuations` 已验带已兑换和未兑换预留的 Outbox、共享 RESULT 池和活跃串行 Saga 两次跨库切换。错误前驱不能排空，原键和回执保持，满额拒绝普通写，第三库重复兑换仅一次效果；中间库缺出站预留的备份整体回滚，完整恢复仍隔离。并发实测遇到中间库退役 BUSY 后，改为显式共享锁下断言 503、无回执和占用不变，释放后原计划一次提交，复查同一回执；独立与同组路径均通过。`--mixed-continuations` 已验混合对象、满额预留、RESULT 池、Saga 同组单跳切换及回收。未验外部对象连续两跳或统一签名候选。

DC-18/21/33/38/40/41/51（`228cee3d`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、真实 MinIO）：`durable_result_pool_group.py --regroup` 验证内联事件 Outbox 与整池 RESULT 凭原组完整回执重新组队，活跃串行 Saga 最后切换至第三库；丢响应重启按原计划接续，拒绝替换目标或旧组，原键、审计、预留及投递追踪保留，释放一次。中间库备份篡改成员或整行丢失均回滚，完整恢复无权重投。普通、`--successor`、Outbox 恢复及 Durable/Saga 原生测试通过。另验单跳冻结版本与混合载荷：在途 GET 撤权、事务回滚、目标独立回收，重启重放不复活 owner，源版本与审计不变。未覆盖带预留 Outbox 和外部对象二次同组迁移，非统一签名候选。

DC-18/21/39/40/41（`05c3e58e`，macOS ARM64 原生 HTTP、独立 PostgreSQL）：`durable_result_pool_group.py --successor` 在 Outbox 与 RESULT 整池首次同组激活后，将活跃串行 Saga 和整池迁至第三库。V070 复核原组每个退休与激活回执、清单与组摘要，缺成员、错关联、错组不能接续；插入时丢成员则关闭与控制记录一起回滚。实际 pg_restore 缺回执或错名单不推进代次。V022 保留前次激活证明；丢响应后重启按原计划接续，旧退休证明不能激活第三库，新池未开放前不执行补偿，开放后仅释放一次，原键、审计和两个 RESULT 预留可查。同一 fixture `48c58ebae26d1964f3c6bb1216eeedbe59161a49b7b7ca8c7ae6893473d9b3ef` 另验无 V018 独立 Saga 接续、普通组和双 MinIO 混合组首次迁移。第二跳不含 Outbox 或对象迁移，非统一签名候选。

DC-35/18/21/39/41/51、N12-05（`0d3ed130`，macOS ARM64）：原生 Durable/Saga 测试及真实 HTTP + 独立 PostgreSQL 验证多目标 EVENT、COMMAND 与串行 Saga 等待。首次快照后进入下一轮才提交最后一个 RESULT，丢 ACK 仍读到两个终态；备用库不返回权威成员，切换后保留原 operation，等待撤权不返回成员或结果。Saga 本地及权威等待超时不返缓存，撤权拒绝，恢复补偿后重读原实例。嵌套与无追踪投递隔离，QUERY、CALLBACK 备份隔离和 RESULT 全套通过。`durable_result_pool_group.py --mixed`（双 MinIO，fixture SHA-256 `cb927105ea7420130608b8f2ce43046ab43563bc20a88cbf7c89b81e4baaa5fa`）重验混合组原预留、版本、owner、审计、激活回执和恢复隔离。未覆盖整组二次迁移，非统一签名候选。

DC-13/27/29/35/41/51（`91c5d409`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、真实 MinIO）：完整 durable_payload.py、durable_legacy_outbox.py 及 durable_payload_joint_drain.py --with-saga 通过。旧业务表与载荷目录同事务撤权；旧 Outbox 复制及激活在返回后提交前强杀，竞争控制者拒绝，原计划恢复后旧代次无投递。修复联合迁移验收重启未配置原激活组摘要导致的 503，普通和 owner 绑定两种读路径缺失、错误摘要均拒绝，正确摘要读回原对象；未放宽生产校验。仅覆盖一次性测试环境，非生产撤权证明或统一候选。

DC-21/31/39/49（`d70e1eca`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、MinIO）：激活后按原命令类型、域、操作者和命令键读取取消、恢复和归档决定，无需回执 ID。错误类型不命中；备用、退休或还原隔离库不提供权威决定。移除登记曾误报 404，修复后缺登记和缺审计均为 503 Unknown。manual、migrate、迟到 RESULT 两种先后顺序与 result_pool_group --mixed 通过；包含中断后原计划恢复、原键可查、无重复执行。

N12-05、DC-18/33/38/41/51/54（`233eeb7a`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、MinIO）：复现嵌套投递中未追踪流程错误继承外层 traceparent；修复后首次发送和查询均隔离，外层关联恢复，完整 serial_saga_runtime.py 通过（持续竞争三进程完成 81 条补偿）。multipart_lifecycle 与 multipart_version 验证 Abort 503、查证反复失败仍回收另 10 个上传，强杀重启不盲重放，保留原未决上传和在用对象；原版本回收不删替代版本。outbox_continuation 与 reservation_capacity 验证子键已占时父事务回滚、满载两实例并发兑换原 ID 仅一次业务效果。--with-mixed-frozen-saga-group 联合迁移通过，协调器最后开放。非发布级性能证明。

DC-29/30/42/54（`1a59f53f`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL）：本地与权威 Outbox 共用的 `EnlistedSenderCommands.register` 接入预备事务。真实切换后验证原计划重放不重执行业务、缺证明或停写不回退、子协程及逃逸拒绝、嵌套 JOIN 后外层回滚不留键、登记与双 CALLBACK 及业务效果同提交、丢响应重启按原键查回且异参冲突。callback_fanout、dc30_sender_results、dc30_http_fanout、query_command 完整通过，含 QUERY/CALLBACK 备份隔离；不代表任意驱动或全部写入口已验。

DC-14/18/23/42/54（`62c11d98`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL）：普通 RESULT 队列 256/4096 满载时，sink 捕获入队异常原先均误提交 `7|1`，修复后均为 `0|0`，释放名额后原回执重试仅一次业务效果和一次回传。原生同步/异步 Inbox 两测通过，含同事务捕获错误后再次成功入队仍整体回滚。完整 result_outbox、result_pool、rejection、inbox_migration 与包含双 MinIO 的 result_pool_group --mixed 通过；非统一签名候选。

N12-05/DC-23/39（`7169cd82`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、真实 MinIO）：旧 RESULT 日志在无持久 trace 时混入启动协程请求与用户字段，白名单拒绝重启后全部 7 条记录。改为仅取本次投递 span，worker 与客户端超时分别复跑，7 条结果和无 trace 字段均符合预期。启用持久 trace 后，人工查证不携带投递或操作者上下文，独立诊断仅含结果和耗时，日志器抛错不影响证明读取。丢确认、撤权与并发结算后按原键跨库，审计重放不重复查证或投递。另回归 CALLBACK、ASYNC、Inbox 备份、共享池三库和混合 Saga 组。非统一候选验收。

DC-18/21/39/41（`00afcb8c`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL）：旧脚本对丢失全部共享 RESULT 占用的归档仍封存成功。现恢复事务内核对绑定、占用、池容量与成员、迁移清单及审计。三库接续后对同一隔离库分别注入未确认投递丢失、占用丢失、上限漂移、成员丢失、后继快照错配、审计操作 ID 错配、审计 ID 缺失，均命中对应拒绝，原第 1 代及证据逐行不变；完整归档重试推进至第 2 代，仍拒绝权威查询。另验 V057 丢 ACK 的原占用保留、V059 激活后已释放的占用不被旧清单重建，普通 Inbox 备份、共享池双库/三库、活跃 Saga 与 Outbox 和两套 MinIO 混合迁移均通过。仅证明所测归档内部一致性及隔离，不证明备份最新，不自动解封，不替代统一候选。

DC-18/21/29/39/41（`a25d45aa`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL）：`durable_result_pool_move.py` 保留双库及三库原用例，另验带 V047 决策的三库接续。发送方真实落库、扣住 ACK 后强杀接收方，夹具将原租约置为待处理，按发送方证据结算。两次切换共迁移一条已审计、两条未结清记录，只保留两个原占用。旧证明、错组及隔离恢复库不可查；新路由逐次返回原审计。同作用域第三库 worker 处理新键，只有新键占用并释放名额，旧投递仍 CONFIRMED、尝试一次。并行回归 `durable_result_pool_group.py --mixed`（含真实 MinIO、活跃 Saga、Outbox、共享 RESULT 池）通过；非统一候选结论。

DC-23/29/39（`f58d4e46`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL）：V047 RESULT 可在本地及固定 Inbox 迁移路由按原回执只读查询审计，不重放管理命令。真实 HTTP 先验未授权 401、未决策 404，双请求并发结算后读取原审计。跨库后旧库 503、目标重启保留同一审计；错版本、门忙不返回决定，读取退役证明时撤权拒绝。分别改动操作 ID、预期尝试次数和审计 ID 格式，查询和原命令重放均 503；恢复记录后仍返回原审计，业务一次、原发送一次。另回归 CALLBACK 丢 ACK 跨库与 Inbox 迁移、恢复隔离。仅为本机子场景，不替代统一候选。

DC-14/18/39/40/41/48/50（`70d94c08`，macOS ARM64）：独立 PostgreSQL 上单作用域 COMMITTED、ASYNC Inbox 在仅占位、复制完但未验、撤销核验、游标错位、任一端摘要漂移时拒绝退役，源无退役回执、两侧仍封闭；错组读取和通用批次退役均拒绝。恢复原数据按原计划切换，待处理消息仅执行一次，激活后重试退役不访问目标。真实 Neton HTTP 完整 `durable_result_outbox.py` 通过，包括 256/4096 满载、并发预留、丢 ACK、原 trace、损坏证据隔离和切换后并发重放保留原审计。另回归权威查询、Outbox 复制、共享池三库接续及 `durable_result_pool_group.py --mixed`（活跃 Saga、Outbox、共享 RESULT 池、两套 MinIO），不替代签名候选验收。

N12-05、DC-14/18/40/41/48/51（`42e9171a`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、真实 MinIO）：旧构建在共享 RESULT 池目标核验被撤销后仍返回 200 并退役。现目标独占迁移锁内复核当前版本、全成员清单与所需占用，源退役事务内核对原配置、成员、清单和实际占用。撤销核验、目标锁忙、任一端待处理回执的 trace 漂移、仅计划退役均返回 409，源 FROZEN、零退役回执、两个原占用不变。按原计划重验后切换，激活后重试退役仍返回原回执；三库接续同样拒绝仅计划退役。组迁移错组不得退役，含 Outbox、混合载荷、活跃 Saga 的组合实测已执行业务只重投 RESULT，另一条 RECEIVED 在目标沿用原 trace 执行一次，业务 span 与发送 span 分离。首次接收偶发 503 后改用库内屏障固定后台首次扫描时序，未加重试或放宽 202；独立及并行复跑通过。另回归共享池、Inbox 迁移及 Outbox 复制。非跨库原子提交，未替代签名候选验收。

N12-05、DC-05/14/18/23/30/41（`e14a4634`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL）：V037 可选本地业务追踪，异步 Inbox、QUERY、CALLBACK 在事务内以首条已提交接收记录的 trace 绑定 LogContext，每次业务尝试分配独立 span，不携带用户或请求 ID。成功与拒绝路径取消后回滚，重启保留原预留，业务尝试、接收和 RESULT 网络尝试 span 不重复；RESULT 丢回执跨库重投未重执业务。QUERY 收到不同 trace 的重复请求后强杀重启仍用首条 trace；同一 worker 再消费旧入口的无追踪记录未串用上下文。回归 async_inbox、inbox_migration、query_command、result_outbox、result_pool 和 result_pool_move，含未启用旧表、满载及三库切换。仅日志关联，不改变传播授权或幂等身份，不替代签名候选验收。

DC-18/21（`37974fef`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL）：复现原封存脚本接受已占五个名额但容量被改为四的归档。V055 已配置池在代次变更前核对父消息、子键、操作 ID、摘要和容量；V056 已激活目标还核对原迁入预留与接收配置。缩减容量、扩大容量、已兑换子键错配、未兑换迁入预留丢失，四例均在恢复事务内拒绝，原备用库代次及空提交表不变。原第 8 代归档封存至第 9 代，再从封存库独立恢复至第 10 代，迁入记录逐行相同；两库分别用第 8～9、8～10 代运行时实测不能兑换、不能权威查询、后台已轮询但零发送尝试和零接收效果。另回归普通备份对账、预留并发和 Outbox 跨库复制。仅检查归档内部一致性，不证明归档最新，不开放恢复库，不替代签名候选。

DC-18/21/40/48/50/52（`06acb78a`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、真实 MinIO）：复现 `80c414ed` 在目标尚未收页且接收凭据表不可用时错误返回 200 并退役。现由源库独占闸门内比对排空前固定的完整接收凭据。缺表返回 409、源仍为 FROZEN 且零退役回执；目标就绪后只返回计划也无法退役。修复目标后按原计划完成，激活丢响应重启后源退役重试返回原回执。独立、备份隔离、闭合/版本化/混合载荷 Saga 组、旧无投影脚本、多目标结果、普通复制及 8192 条满载审计迁移均通过。仅为本机证据，不替代签名候选验收。

DC-18/40/48/50/52（`80c414ed`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、真实 MinIO）：旧构建在 V056 目标一页未收时仍返回源退役回执。修复后有 V056 目标接收凭据时，预留查询在目标独占迁移闸门内复核关闭的写入端、已验证版本、实际 manifest 和投影视图。零页、复制后未核验、视图缺失或只读、残留业务记录、消息内容漂移、闸门繁忙均返回 409，源为 FROZEN 且无退役回执；恢复原条件后按原计划切换。独立切换、备份隔离、闭合/版本化/混合载荷 Saga 组、旧版无投影脚本均通过。普通 Outbox 仍可退役后续传；另验多目标结果、复制和 8192 条记录的满载审计迁移。预检不执行应用安装器，激活仍需重验与原子回读，不保证跨库原子开放。非签名候选证据。

DC-18/21/40/41/50/54（`35fe5005`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、真实 MinIO）：替代 `31e6546f` 手工预填目标业务表的夹具。V056 可选 `public.nd_outbox_continuation_state_v1` 视图将已兑换、待兑换预留对应的工作流与本地执行记录纳入原 manifest 和分页；每笔限 4096 字节 JSONB 文本。源缺行或超限拒绝清单，校验后改值拒绝退役。超限批次拒绝且控制表不变；业务页提交丢响应后强杀重启，按原页查回同一回执，激活前目标业务表为空。目标缺视图或安装时改值，写入端保持关闭，业务两表、预留、容量配置和激活回执均无残留。修复后按原计划激活，丢响应重启后原数据逐行相同。独立切换、备份隔离、闭合载荷组、版本化载荷组及混合组通过，另以旧脚本回归无视图迁移。仅限受同一写入闸门保护的显式投影，不承诺任意表自动复制；未替代签名候选验收。

N12-05、DC-18/40/41/54（`f054aa60`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、真实 MinIO）：旧实现把兑换请求的另一条 trace 写进子消息。现从已校验的原父事件同次读取持久 trace 和 span，父事件无追踪时保留原有请求上下文行为。独立迁移、闭合载荷组、版本化载荷组及混合组均验证已兑换与待兑换预留切换后保持原关联；在接收库业务与回执提交后、HTTP 返回前强杀发送进程，原租约到期后新进程重投。两次发送 span 不同，与接收端记录逐一匹配，消息和回执不变，5 条消息仅生效 5 次。另验备份封存、普通预留回滚、追踪关闭、超时和取消回归。仅本机证据，未替代同一签名候选验收。

DC-18/21/40/54（`31e6546f`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、真实 MinIO）：V055 父子预留接入 `db.transaction(authority, scope)`，沿用已核验的目标写入端和原事务。实测普通配额已满时原父键查回、新父键拒绝；错组或缺组不能兑换组内预留，恢复库不能查证或兑换。将旧事务的路由对象带到同库同写入端新事务被拒；首次兑换业务写入后抛错、外层捕获，仍整笔回滚。按原父标识再次兑换，提交丢响应后强杀重启，原子键查回预留的同一 ID，重试无第二次业务效果。独立恢复、闭合外部载荷组、版本化载荷组和混合组均通过；后三组含活跃串行 Saga 最后开放、审计恢复和后台追踪。另验本地预留、HTTP fan-out 和 CALLBACK 回归。业务表由夹具单独准备，非任意业务表自动迁移；不替代发布级验收。

DC-35/40/41/51（`905c1870`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、双 MinIO）：旧二进制传错激活组仍返回 PENDING。修复后 Inbox/RESULT、Outbox 和外部载荷权威路由区分独立迁移与部署固定的组摘要；缺组或错组不能以历史回执取得权威。组内已存在的原键、错组缺失键均 UNKNOWN；Outbox 错组提交拒绝，正确组查该键 NOT_FOUND、查原键返回原 operation。闭合外部载荷激活提交丢响应后重启，缺组和错组读取 UNKNOWN，原组按 owner 取回原内容。另验独立 RESULT A→B→C、混合载荷与 RESULT 池、Outbox、活跃串行 Saga 同组恢复、备份隔离、投递追踪与容量释放，及 Inbox、Outbox 复制、CALLBACK 和 HTTP fan-out 回归。仅本机证据，不代表组内单成员可独立再次迁移或已通过签名候选验收。

DC-18/21/40/41/50（`78d5bbfd`，macOS ARM64 原生 Neton HTTP）：V069 独立 RESULT 池 A→B→C，三套 PostgreSQL、三个作用域（含空成员）、两笔满额占用。B 关闭其中一个成员失败时整笔回滚，无新控制记录，原三成员仍开放。重试冻结后丢响应并杀控制进程，按原激活回执重建控制器得到同一计划，换 offer 拒绝；原路由 UNKNOWN，A、B 拒写。C 凭 B 退役证明激活，按原回执和原消息交接，A/B/C 业务次数分别 1/0/1，两个原占用仅在 C 确认释放。B 的 pg_dump/pg_restore 比对两轮证据并验证隔离。另验 V059 两库、共享池停机及双 MinIO 混合载荷、Outbox、Saga 同组切换。fixture SHA-256 `6c4b2e70910d0cb71f9ce25648c4dce632b5d20ee766a9a98a40454580064c9c`。不允许仅凭组内单成员激活证明再次冻结。

DC-18/21/50/54（`4f0c6491`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、双 MinIO）：旧版在预留键被改写、切换后父事件缺失时均误返 200。修复后改写预留键或将父事件改为扇出成员均返回 503，提交、信封、预留和业务表均为空；普通名额满载时改写子载荷也返回 503，不占用预留、不执行业务。目标库缺父事件时拒绝兑换，还原后以原子任务 ID 兑换，重复请求无第二次效果。满载竞争、恢复隔离与跨库切换、原键事务、复制、追踪、HTTP 扇出、混合载荷与 RESULT 池及 Saga 联合迁移 7 组通过。fixture SHA-256 `400f3fcb444a7f565883de116b5426537c0cf8e49e588799892e933f66b40c83`。限于 PostgreSQL 逻辑名额，不代表磁盘预留或跨平台统一验收。

DC-11/30/35（`f7283dea`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、双 MinIO）：将发送方计划完整性校验接入后台发送和轮询的领取事务。实测先交接一条 QUERY 并停止 worker，再破坏该计划和另一待发送计划的提交摘要。旧版隔离 0 条；修复后两条均为 NEEDS_ATTENTION / PLAN_INTEGRITY，无租约和 token，尝试数分别保持 1 和 0，原回执不变，提交后收到两次告警。HTTP 转发前记录到的只有正常命令，进程重启后仅轮询正常命令。完整 QUERY、CALLBACK 扇出、发送方结果、HTTP 扇出及混合载荷与 RESULT 池、Outbox、Saga 联合迁移 5 组通过。fixture SHA-256 `a7634994fd8fca74019f4c0716e41ccdbbe6771f0c1d140488a1d50647ffaa09`。不自动修复损坏计划，不替代跨平台及发布级性能验收。

DC-29/30/35/40/50（`09c525c3`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、双 MinIO）：补上上一轮仅凭原键不核验目标集合的缺口。旧构建两目标缺一仍返回原 ID；修复后缺一或等量替换消息 ID，原键与结果状态均 UNKNOWN。CALLBACK 挂接后只改金额，原键 UNKNOWN，还原后仍为原 ID；冻结后移除一个 QUERY 目标，manifest 返回 409，还原后摘要不变。复用原注册摘要，未新增存储。原键、Outbox 复制、发送方结果、HTTP 扇出、CALLBACK、QUERY、混合载荷与 RESULT 池及 Saga 联合迁移 7 组通过，包含取消、超时、追踪与恢复隔离。fixture SHA-256 `3e1515cd75ea942f0f0719470752ae48455042d0b01ed885dc9b5796f7554670`。未计入统一签名候选。

DC-29/30/35/40/50（`245b692f`，macOS ARM64 原生 Neton HTTP、独立 PostgreSQL、双 MinIO）：修复前移除历史信封后仍返回操作 ID；一键缺信封、另一键同时有信封和结果计划时总数相抵，仍生成迁移摘要。修复后孤键查询 UNKNOWN、同请求重放 503，业务/键/信封保持 `1|1|0`；还原原信封后按原 ID 重放仍为 `1|1|1`。混叠清单返回 409，还原后摘要一致。合法纯结果计划切换前后按键查回原 ID；两目标缺一时带原请求重新注册返回 503，仅凭键不证明目标集合完整。另验状态、预留、HTTP 与 CALLBACK 多目标、追踪、备份隔离及 RESULT 池、Outbox、混合载荷与活跃 Saga 联合迁移。10 组通过，未替代统一签名候选。fixture SHA-256 `dadffcc75ad673dd76b2085e3650f8d62df95af5963d757b4817f162bde94762`。

DC-29/33/38/54（`c4b7543d`，macOS 原生 Neton HTTP、独立 PostgreSQL、MinIO）：用 BEFORE 触发器跳过实际行写入，修复前复现业务/提交键/信封为 `1|1|0`、载荷状态/引用数为 `LIVE|0`。修复后即使业务捕获 Outbox 准入异常，仍回滚到 `0|0|0`，原键可重新提交。普通、版本化直传、版本化分片分别跳过引用插入和 LIVE 更新，均拒绝并保持 `STAGED|0`；解除故障后可按原句柄挂接，版本化重放及精确回收通过。另验续租、上传容量、Outbox 追踪与预留、双 MinIO 联合切换。此轮防止新写入不完整，不自动修复历史数据。fixture SHA-256 `73c52708112bc9911790516f00accfd395070be6fd1cd6028d1319271f29e7cb`。

DC-20/42/54（`6486b379`，macOS 原生 Neton HTTP、PostgreSQL、MinIO）：同步 Inbox 效果、已准备 Outbox 和载荷引用的嵌套 JOIN 写入失败，即使调用者捕获异常继续执行，仍在最外层 COMMIT 前按原错误回滚；业务、原键、回执、信封和引用均无残留，原键可重试。未准入的过期请求仍可单独处理。另通过异步 Inbox、双 MinIO 联合切换、数据库 112 项原生测试及三种数据库驱动的 ABI 检查；不代表 MySQL/SQLite 已完成 Durable 实库验收。fixture SHA-256 `f69eb3560ac0842e5dac06b64ad098ea11290a9a55229eee654a3dd98e8be842`。

DC-05/14/18/23（`e515f2a5`，macOS 原生 Neton HTTP、独立 PostgreSQL）：在记账后取消 Inbox worker，即使处理器吞掉取消返回成功或抛业务拒绝，仍回滚业务，保留原 RECEIVED、结果绑定和既有决定租约；真实数据库原生测试另验 RESULT 已入事务而 sink 吞取消时全部回滚。重启按原键完成，再于远端提交后取消 RESULT worker，原租约到期后仅重投原回执，trace 不变、span 更新，业务只生效一次。两个作用域共享最后一个名额，取消、别名重放、重启和丢 ACK 均不退名额，原确认后才允许另一原键进入。另通过 RESULT 跨库与双 MinIO 联合切换。fixture SHA-256 `159dcffb48f7009c3c55d98184489cdce20227d56c4dd3bc7cc3452a2af2b68a`。

DC-18/21/41（`6aa5541c`，macOS 原生 Neton HTTP、独立 PostgreSQL、双 MinIO）：V021 在首次启动或固定迁移计划时按 namespace、tenant、caller 原子绑定容量池，含明确的无池模式。实测空轮询不绑定，启用与禁用池并发首次启动仅一个成功，错误配置不能领取或抢占迁移计划；重启后丢失历史绑定拒写，恢复原绑定后只投递一次。V020 备用库按原计划回填，恢复库封存新表。升级须停旧写端，无计划的历史作用域须核对并补录原绑定，不从空队列推断。另验三进程持续 60 秒完成 81 个补偿流程、实盘耗尽回滚、归档及联合跨库迁移、15 个原生测试。未覆盖其他存储驱动及统一候选。

DC-18/35/39/41（`4db635b8`，macOS 原生 Neton HTTP、独立 PostgreSQL、双 MinIO）：激活响应丢失并重启后，同代次但不配容量池或改用另一池的运行时可查原启动键，启动、领取、取消、人工恢复均 409，RESULT 返回 503 RETRY_AUTHORITY；无新键、命令回执、容量配置、待办变化或额外投递。原配置仍可查询审计并继续原操作。普通切换与 RESULT 池、Outbox、混合载荷联合切换均通过；另验六种迟到顺序、归档迁移、备份隔离、满载恢复及 15 个原生测试。此约束来自已落库的迁移计划，不覆盖尚无计划的作用域。

DC-18（`127ccba6`，macOS 原生 Neton HTTP + PostgreSQL）：实测修复前满额过期任务阻塞原补偿查询并返回 503；修复后仍拒绝超额转换，但可查询原操作，未到期租约不挡其他到期任务。三个进程持续竞争 60 秒，81 个流程全部完成补偿，每个流程五个参与方效果各一次；错配及丢回执按原操作查询，三类待办和 worker 最终均归零。另通过六种迟到证据顺序、双 MinIO 联合迁移和 15 个原生测试。非发布级性能证据。

`f1153004`（DC-05/11/18/49）：macOS ARM64 fixture SHA-256 `29023cf482c76073b99ce1f50a7284e47ea07d2c565afe5a845f0244d7473561`。真实 Neton HTTP、独立 PostgreSQL。旧实现复现库存回执等待检查点锁跨排空截止后，源库仍创建扣款意图。修复后分别阻塞检查点和意图，租约仍有效时跨截止，源库释放 worker、拒绝推进，按原身份补交证据；原计划重试冻结及目标激活后只应用一次，原启动键仍可查。截止前对照组保留有效结算和 RESULT 预留，不再派发。串行 Saga 全套、15 项原生测试、六种迟到证据顺序和双 MinIO 混合组通过。Outbox 在 4096 键满载、25 条各两次真实断连后保留测试设置的下一轮期限，重启两实例四 worker，发送库 SQL 时钟偏移 -1h，持续 60 秒断网轮询，零额外请求、无确认；恢复网络并跳至 +1h，不改原期限，25 条各一次业务效果、并发峰值 2。无偏移及混合到期积压回归通过。不是主机时钟实测或统一签名候选验收。

`0074261c`（DC-05/18/42/47、N12-05）：RESULT 发包前在有界事务内重新核对 Inbox 权威和原租约，HTTP 不持数据库锁；RESULT 和 QUERY 启动探测也限时。真实 PostgreSQL 在领取提交后、发前复核前取得 Inbox 独占迁移锁，观察到复核拒绝后通过 Neton HTTP 取消并等待 worker 退出，原租约仍有效、无发包、无远端结果。释放并推进租约过期后重启，第二次领取只发送一次原始字节，原回执确认、业务仅一次。完整 RESULT 与 QUERY 脚本通过，含两实例竞争预留、256/4096 行满载、取消、跨库追踪及审计；双 MinIO 混合组也通过。macOS ARM64 fixture SHA-256 `99648e94f9804fc1d401730c2c0317ae7f2b2111d420719bfa49cb161149adb7`。本次直接验证发前锁竞争，不保证发包后能撤销网络效果，不替代其他迁移入口或统一候选。

`d6171afc`（DC-05/11/42、N12-05）：Outbox 启动探测、领取、发前复核、结算均使用事务内限时。真实 PostgreSQL 在接收方已提交后对首笔确认写入注入 30 秒睡眠，观察到 PgSleep 后在 10 秒内退出并报告 worker 失败，原行 NOWAIT 可锁、原租约有效、无回执；重启推进过期后逐字节核对重投信封和原回执，业务只生效一次。触发器核对重投领取及结算保留宿主 750/4000/12000 ms 较短限制。满载断网恢复、混合积压、过期旧 worker、排空、备份隔离、追踪超时及取消回归通过。macOS ARM64 fixture SHA-256 `5ee58acffec2fe380b77547b2c58bd39361f3d838bb5c9154424a0c685f1f170`，非统一候选验收。

`9fedf169`（DC-21/35/38/54）：macOS ARM64 同一 fixture、真实 PostgreSQL 和 MinIO。恢复隔离标记也由 ALWAYS 触发器封写。串行 Saga 重复恢复后 epoch 仍单调，已归档迁移备份含标记共 13 表拒写；计时器退休源和激活目标各重复恢复，DELETE/TRUNCATE 标记失败，待办不变，原目标事务桥丢响应按原键查证；载荷副本在 replica 模式仍拒绝删除和清空标记，旧引用、直传及分片句柄不能读写对象，原服务仍能完成上传。仅为本机关键路径回归。

`418b5832`（DC-21/28/39）：macOS ARM64 真实 Neton HTTP、独立 PostgreSQL。已人工恢复、归档并经中断重试激活的目标库再次 pg_dump 到隔离库；逐表检查 12 张表的 ALWAYS 语句触发器，DELETE 均由隔离规则拒绝。恢复副本拒绝启动、调度、归档、人工恢复和迟到 RESULT，不发起权威取证；原审计、归档摘要和恢复证明仍可只读核对，在线库按原键返回启动与两种管理回执，无额外派发。缺失 V015 worker 表时整次恢复回滚；重复恢复、旧 epoch、并发恢复及双 MinIO 混合组回归通过。共享管理表一并封写，仅用于独立恢复库。fixture SHA-256 `e40ce9465259dd70561c33dac95dd379b28f6c7014f4d3e69145c23feec9194a`，非统一候选验收。

`6aef7e2c`（DC-12/18/28/31/39）：真实 Neton HTTP 与独立 PostgreSQL。两进程复现人工恢复持有检查点、归档并发进入；归档冲突且保留待办，恢复丢响应重启后按原键查证。归档锁定 intent 后重新核对保护期限，等待时延长期限不能清理。审计写入前强杀、隔离表空间真实写满（数据库日志核对审计表路径、53100、HTTP 503 与告警）均未残留归档命令或清理结果；释放空间重启只提交一次。提交后丢响应仍可查，逐项核对原输入及意图摘要。已归档流程迁移在导入审计时强杀，目标保持 STANDBY，无启动键、归档或审计残留；换计划拒绝，原计划恢复后查回原启动键、人工恢复证明、归档与冲突回执和审计，旧库拒写、不重发。另通过 15 项原生测试、计时器及前向 Checkout 切换和双 MinIO 混合组回归。macOS ARM64 fixture SHA-256 `e40ce9465259dd70561c33dac95dd379b28f6c7014f4d3e69145c23feec9194a`。非统一候选验收。

`552e08b2`（DC-18/DC-42，部分）：串行 Saga 容量锁获取后仍保留事务局部等待上限（锁 2 秒、语句 10 秒、事务内空闲 15 秒，宿主更短值优先）。三类名额同时占满时，取消命令等待普通流程行锁，返回 503、没有审计或名额变更；保持该行上锁，另一 Neton 进程已可推进退款。解锁后重试原取消键只提交一次，回执可查。Checkout 普通入队和带待办的迁移恢复使用 `PostgresRecoveryQueueGate.admitAndWrite`，在受限锁等待内计数并写入。实测准入后 INSERT 受阻，启动键和状态一起回滚，容量锁释放；随后原键仅生效一次。真实 HTTP 与独立 PostgreSQL 验证双实例满载排空、前向跨库切换和原审计，macOS ARM64 fixture SHA-256 `e98f7bf3d199263d142fe64fe514a0dcf77d12bb3e24d720c427c0797edbc2b0`。串行 Saga 独立回归（含六种迟到 RESULT 顺序、备份回退与 15 项原生测试）使用 Checkout 接桥前的程序 `058873a7fee47f92e07c4b1de5173008bcd664caa8b511255661c7702a48de3e`。不据此推断无限期公平性或统一候选结论。

`cb305595`（DC-05/DC-18/DC-21/DC-42、N12-05）：RESULT 后台领取、隔离与结算事务限制锁、语句和事务内空闲等待，不延长宿主短限额。真实 Neton HTTP、独立 PostgreSQL 与两套 MinIO 联合迁移：恢复库保留原占用但不投递；激活后两成员满载，A 收到匹配 ACK 后结算行被锁，B 仍独立释放名额。A 报警时原租约有效、占用保留，强杀后使租约过期，重启仅重投原信封；两侧业务次数不增加，原回执可查。两条原追踪根、四个互异网络 span，目标三次尝试与进程日志对应。另验租约先于锁等待到期，解锁前再次确认仍在等待，旧 ACK 不结算。普通组、混合组和完整 RESULT 回归通过；不代表长时间公平性或跨平台验收。macOS ARM64 fixture SHA-256 `ac5a9a7ad2bb9d3cc7033c869bda448c76e4402ff1e859c408b78397d68c99f5`。

`b5def8b7`（DC-42，部分）：真实 Neton HTTP、独立 PostgreSQL 与 MinIO。载荷申请与引用写入在宿主无限期时分别执行 5/5/15 秒与 5/8/15 秒上限（锁/语句/事务内空闲），更短的 250/1500/3500 毫秒保持不变。插入引用后、提交前锁住业务行，HTTP 返回 503，目录回滚至 STAGED 且无引用；解锁后按原键绑定成功。RESULT 池预留、批次复制、激活及 Saga 目标预留在写入点核验 750/4000/12000 毫秒宿主值。混合资源组迁移、恢复库隔离、后台追踪、计时器、按键 Outbox、Inbox 迁移、批次原子性和载荷排空回归通过。macOS ARM64 fixture SHA-256 `984fafad0e941319386b30bec4479d58fb78442d011d73ba4b14c49ce93897d3`。事务局部上限不是跨语句总期限。

`aef0889e`（DC-41/DC-51/DC-54）：普通目录和迁移目标的引用写入统一使用 `db.transaction(catalog)`；裸事务、错实例 JOIN 和并行子协程被拒绝，同实例 JOIN 随外层回滚。真实 Neton HTTP、PostgreSQL 与 MinIO 验证：无 V027 时普通目录仍可提交和回滚；安装 V027 后，即使实例未启用排空，引用事务也在 owner 锁前取得同租户闸门，排空后不能增删引用。原生直传与分片测试通过，分片 Abort 回复后强杀、重启恢复由 MinIO 独立核验。外部迁移、原批次槽位读取、活跃 Saga 联合切换和恢复库隔离回归通过。macOS ARM64 HTTP fixture SHA-256 `31e0e1ae214ac0f1182f44e3cb0f49e2b2a4ae34d78ed1038c8c24d4d3cc23cf`。此项只约束引用写入，不代表未配置的其他 I/O 已参与排空。

`08af84fc`（DC-18/DC-21/DC-23/DC-40、N12-05）：真实 Neton HTTP、独立 PostgreSQL 上，`durable_result_pool_group.py` 两成员与 `--mixed` 三成员（含两套 MinIO）均分别备份待激活和已激活的目标，恢复到空库并在导入事务内封存。V057/V059 六表逐一拒绝 INSERT、UPDATE、DELETE、TRUNCATE，原清单、批次、名额和回执留存；恢复实例拒绝复制、开放和权威确认，未观察到重投或业务生效。原目标满池仍拒绝新键，原 ACK 才释放名额。两个作用域首次接受的 trace 和父 span 跨库保留，重投与首次投递共三个不同网络 span，目标日志与报文相符。macOS ARM64 fixture SHA-256 `c596f75963a8241ef906c735e1653b6b8545d8c9b06d549b2916c00fa1e074b7`。仅覆盖按既定流程封存的恢复库，非统一签名候选。

`0f267eca`（DC-18/DC-21/DC-35/DC-39/DC-40/DC-41/DC-51）：`durable_result_pool_group.py --mixed` 通过真实 Neton HTTP、独立 PostgreSQL 和两套 MinIO 将整池 RESULT、事件 Outbox、混合载荷（托管键、直传和分片精确版本）绑定到活跃串行 Saga 同一组。删减成员不能固定清单，部分开放不能启动协调器。激活回复丢失后按原计划恢复，原对象绑定、owner、命令键及成员审计仍可查；备份不能取得写权。通过 PostgreSQL 确认目标四个 worker 阻塞后，满池拒绝新键，原回执可查，放行后不重复执行业务，原 ACK 释放名额。两成员与三成员用例在同一 macOS ARM64 fixture SHA-256 `32aa9f549e25ab8b2c7417b0192a94d4c0284e93c7a59002bd077067eb9f07f2` 上通过。未验同池二次迁移或统一签名候选。

`9f0e3945`（DC-18/DC-35/DC-39/DC-40/DC-41）：`durable_result_pool_group.py` 使用真实 Neton HTTP 和独立 PostgreSQL 16.9，把共享 RESULT 整池与事件 Outbox 作为活跃串行 Saga 的同组依赖。错组、单独开放、缺少对端退役证明均被拒绝。激活提交后丢回复并强杀，重启且对端不可达时查回原激活回执；三个作用域（含空成员）、两个原名额一起开放，原回执查询由 UNKNOWN 到 PENDING 再到 CONFIRMED。旧库拒写，原报文重投，两笔业务各执行一次，原 ACK 才释放名额。协调器最后开放并持久审计各成员回执。macOS ARM64 fixture SHA-256 `5b3239ea3119c7e5d1c6b9da658462b6dd68bf3f2b433709f7393a8bae8d8545`。不含同池二次迁移或同组 MinIO 验收，不替代统一签名候选。

`7301ae7`（DC-21/DC-35/DC-41/DC-44/DC-50/DC-51/DC-53）：V066/V067 把一个托管不可变键与 owner 直传、受控分片的精确版本纳入同一冻结清单，与 Outbox 和活跃 Saga 同组。真实 Neton HTTP、独立 PostgreSQL 16.9 与两套 MinIO `9e49d5e` 验证：缺少或错配隔离证明不能发布；精确版本 GET 失败不可回退到最新版本；漏复制托管对象不能封存或退役。批次及激活回复丢失后，重启查回原绑定、owner 和回执，不重复制、不重复执行，Saga 最后开放。备份隔离和旧版精确清单回归通过。macOS ARM64 fixture SHA-256 `1fe734e55fc725e150fed932df75b1e5c4de00e4fea0eebbbd7bc3da4fef811a` 的完整对象与 Saga 门槛通过。统一签名候选及 A→B→C 多跳权威续接仍待验。

`6109657`（DC-33/DC-38/DC-41/DC-50）：V065 在真实 Neton HTTP、PostgreSQL 16.9 与 MinIO `9e49d5e` 验证分片 Create / Abort 已到达存储但回复丢失。没有原执行端的独立静止证明、出现多个上传 ID 或只收到普通 404 都不结算；后台重启后只查原操作，不重发 Create / Abort。经证明从未创建的预约可关闭，不生成虚假上传 ID。未知 PART 仍保守关闭，生产侧需接入可信证明，不宣称通用 AWS/IAM 适配。macOS ARM64 fixture SHA-256 `a3f112d9478fb5fe94fb125dd06560dabee95091f707ebd9615653ce38c76275` 的完整对象与 Saga 门槛通过；联合切换确定性注入源和目标控制租约过期，接管后原 RESULT 只结算一次。存储原生测试 66 项通过。上一轮 [Backend CI](https://github.com/netonframework/neton/actions/runs/48931614691) 的 Linux Durable HTTP 门槛通过，汇总未过：补齐了数据库 ABI 的两个既有签名（三个驱动均通过严格 ABI 校验）；Linux 参考构建三次收到 Maven Central 429，未运行，单作业重跑未获接受。[新一轮 Linux PostgreSQL](https://github.com/netonframework/neton/actions/runs/49016326545/job/150767217734) 同样在 Maven Central 下载阶段收到 429，未执行验收。统一签名候选仍待验。

`a051926`（DC-33/DC-38）：V068 对每次受跟踪的分片 PUT 持久化独立尝试 ID。真实 Neton HTTP、PostgreSQL 16.9 与 MinIO 验证：未到期、缺证明、错误尝试或分片号均不能触发 Abort；正确静止证明与原上传的 Abort 声明原子提交。Abort 成功但回复丢失并重启后，只查证原上传 ID 并结算，不重发 PUT 或 Abort。双进程用例中，旧进程仍活着，成功 Part 回复在原上传关闭后才送达，返回 409，不生成回执或重开上传；正常复用分片号仍使用新尝试 ID。macOS ARM64 fixture SHA-256 `9b813157666475697436471a7f20339f939d1e74c76d14116178534ff758b7d5` 的完整对象和 Saga 门槛、旧版 broker 回归通过。此证据只覆盖启用 V068 的私有 broker，不替代统一签名候选。

| ID | 状态 | 已有证据或下一项缺口 |
|---|---|---|
| DC-01 | 本机通过 | 生产者在提交前后被杀；业务与 Outbox 状态被独立连接核对。 |
| DC-02 | 本机通过 | 自动 Neton HTTP relay 已验接收提交后发送进程被杀、错配回执不确认；另在发送进程存活时由代理在接收提交后直接断开，同一进程重试原信封并拿到匹配回执，业务只生效一次。 |
| DC-03 | 本机通过 | 并发重复、提交后回执丢失、订阅者隔离与重启。 |
| DC-04 | 本机通过 | 两个独立鉴权的 Neton 进程共享 PostgreSQL，以相同消息键和调用键并发接收：不同租户各自落一次业务及独立原回执和别名回执，重启后仍可查；错凭据、跨租户信封和同键异输入均拒绝。过期后只返回已提交原回执，未见过期键不执行。 |
| DC-05 | 部分 | 两个真实 Neton Outbox worker 验证旧回执不能改写新租约，接收方只生效一次。RESULT 结算和 QUERY 命令交接已验等待行锁跨租约到期，旧 ACK 不确认，新尝试只重投原信封。QUERY 已验超时后重投、取消保留原租约且到期后重启接管，原回执与 trace 不变。排空截止后拒绝旧 worker；读取进程强杀后仅回收过期 reader。已验 Async Inbox 处理及 RESULT 入事务后取消、共享预留与后台回传停机恢复。EVENT、QUERY、RESULT 在结算 UPDATE 内跨过原租约均回滚，接管沿用原回执。QUERY 交接和轮询已验回执、追踪或尝试次数错写时回滚并按原身份恢复。EVENT 领取和结算已验信封、追踪及预算错写时回滚并按原键重启。其他入口的停机竞争仍待验。 |
| DC-06 | 本机通过 | 三个真实 Neton 服务和独立 PostgreSQL：库存占用、支付成功分别在提交后丢失回执，协调器保持原状态且未确认。进程重启后用原键查得匹配的权威结果；同一信封重投返回原回执，库存与支付各只生效一次。保留原有支付拒绝后的补偿验收。 |
| DC-07 | 本机通过 | 补偿失败回滚、结果丢失、重启与耗尽转人工并保留审计。 |
| DC-08 | 本机通过 | Checkout 验证取消后迟到的库存占用只由匹配的权威结果触发释放。通用串行 Saga 验证扣款已提交但响应丢失时取消；自动 worker 只按原键查证。退款已提交后强杀协调器，重启只查原退款，随后只释放一次库存；取消原回执可查，迟到扣款结果不改终态。 |
| DC-09 | 本机通过 | 固定 CQRS 投影使用分区隔离毒消息、schema 不兼容和缺口；不签发成功回执、不跳过版本，其他分区继续运行。只有权威重建覆盖被隔离版本后可切换，旧隔离记录保留。 |
| DC-10 | 本机通过 | Checkout 和通用串行 Saga 均固定流程版本；只加载 v2 时 v1 不派发、不应用迟到结果，v2 独立完成。重新加载 v1 后保留原启动键，通用流程用原回执结算并完成反向补偿；不声明运行中热替换流程定义。 |
| DC-11 | 部分 | 已验补偿退避和并发上限。两个 Outbox 实例、四个 worker 在 4096 个保留键满额及 25 条消息同时到期时经历两轮断网：新键拒绝，原键仍可查，接收方无假成功。用 PostgreSQL 控制持久期限，两个实例重启并实际轮询但不提前发送；到期后最多两笔并发，25 条各生效一次。QUERY 命令已验耗尽记录被锁时仍可交接健康命令，解锁后原记录进入人工处置，不对外发送。RESULT 的坏信封或原绑定错配已验为先隔离、零网络重投，健康结果继续确认。新增 66 条真实到期积压与 2 条活消息混跑：有界清扫，不重发，锁住旧头不阻塞健康消息。已验持续 60 秒断网轮询叠加发送库 SQL 时钟前后偏移；更长断网及实际主机时钟偏移组合待验。 |
| DC-12 | 部分 | 已验人工恢复授权、活动 timer owner 禁止归档。单目标 Outbox 保留期内及未知结果不清理；过期已确认载荷清理也不释放原幂等键。通用串行 Saga 已验终态和重放期限联合拦截，归档后保留启动键、结果、原回执和审计。不代表统一候选通过。 |
| DC-13 | 部分 | 同库、单订阅、最多 128 条规范化旧记录的显式切换。已验 PostgreSQL 撤销旧角色写权、导入前校验和隔离、激活回滚与同计划重试、双代次 Neton worker 只有目标可投递；原消息键保留、业务只生效一次。复制和激活提交前中断已验回滚及原计划接续；接收进程更换配置后拒绝原发送方，激活后复活旧代次仍零投递。不是通用 DomainEventStore 迁移；实际旧库/旧运输凭证的外部撤销仍由部署方提供证据。 |
| DC-14 | 本机通过 | 本地事务型异步 Inbox：持久 `RECEIVED` 提交后、业务执行前强杀；两实例并发重投仍返回同一 202，恢复时业务只生效一次。业务写入后但结果提交前强杀，业务和结果一起回滚；再次重启无需重投即可处理，完成后按原键查到稳定结果。 |
| DC-15 | 本机通过 | 权威查询找回丢失回执；无事务、提前取回执、另一数据库事务和同库不同连接池均被拒。独立连接核对两库未产生业务或 Inbox 写入。 |
| DC-16 | 本机通过 | 通用串行 Saga 已验取消、RESULT 回调、接管查询和过期 worker 四方并发，两种次序都只接纳一次权威结果并抵达补偿终态。已认证回调的矛盾由当前权威库留下有界标记，迁移及归档保留；过期 worker 不推进也不写标记，只向宿主报告脱敏的丢弃原因。最终统一候选待验。 |
| DC-17 | 部分 | Checkout 已验查询 404 或身份错配不授权重发；通用串行 Saga 已验领取提交时过期不发出请求，原调用查到 404 仍保持未知且不补发。单目标 Outbox 截止后只对账不重发；同步与异步 Inbox 在插入等待时越过接收截止不留新记录，已提交的原回执仍可查。统一候选及其余流程组合待验。 |
| DC-18 | 部分 | 多个真实 Neton Checkout 协调实例共享 PostgreSQL，普通名额并发竞争只接受一个；不同容量配置的实例被拒绝，失败键无残留。两类恢复可使用预留；两个自动 worker 从三类工作满额状态并发排空，原信封不变，拒绝的原键在排空后可重试。独立 PostgreSQL 表空间实测 `53100`：接收方 503 并告警，无业务提交或成功回执；发送方保持 UNKNOWN，释放空间及重启后按原键重投，只生效一次并保存匹配回执。另实测 Outbox 写入物理耗尽，框架暂停类型映射为 503，业务、键和信封全部回滚；恢复后原键只提交一次。RESULT 队列实盘耗尽时后台单独告警，Inbox 保持原 RECEIVED、两侧无终态和业务写入；腾出空间后同一 worker 自动按原回执完成。通用串行 Saga 已验普通 worker 满载时，已持久化的后续步骤使用恢复名额，丢回执后只查原键。已实测 QUERY 领取、交接落库和轮询结算的物理耗尽：领取失败不发请求，原交接未确认时重启后仅重投原信封，已交接只查询原结果。固定作用域的普通 Async Inbox 也可在接受时预留 RESULT 名额；触及总记录或未结清上限均不接受新键，已预留的工作仍可完成。预留绑定写入实测物理耗尽：接受返回 503 并告警，未留 Inbox 或 RESULT；释放空间重启后原键与绑定只完成一次。两个普通 Async Inbox 实例争用最后一个未结清名额时只接受一个；拒绝方在名额释放后仍能用原键完成。通用 Outbox 的精确父子预留已验证跨命名空间上限、事务回滚和原键重启；同一预留已验随固定计划和写入权跨库接续，目标满额仍可兑换未消费原键；备份恢复已验同事务推进代次并隔离原预留；另已验不同 Async Inbox 作用域在同一 PostgreSQL 共享待确认 RESULT 池，丢确认重启不退名额，原确认不依赖准入闸门。V059 已验整池成员、上限和原占用随一次 PostgreSQL 切换接续。V072 已验满额 Outbox 与 RESULT 池随 Saga 连续两跳保留原预留，混合载荷同组单跳也已通过。各类资源的单位仍独立。通用串行 Saga 已验三进程持续 60 秒竞争、满载过期不阻塞既有补偿查询；通用存储驱动及更长时间跨平台调度仍待验。 |
| DC-19 | 本机通过 | 真实 MinIO 验证暂存失败的孤儿可回收、未绑定对象不能附加。活引用下对象物理缺失及摘要不符均返回不可用并持久隔离；重启及对象重新出现不会解除隔离，不再读取、不重新附加、不自动回收，无权限 owner 不得知隔离原因。 |
| DC-20 | 本机通过 | 嵌套 JOIN 返回后持锁停住外层，独立连接查不到回执、业务和待投事件；外层回滚后也查不到。同步 Inbox 的插入等待越过截止时，即使外层捕获过期并提交自己的记录，也不提交过期回执或重复执行业务。 |
| DC-21 | 本机通过 | `pg_restore` 与代次推进、禁止发送一起提交；封存失败则归档恢复一起回滚。独立非所有者应用账号不能解除封存。两代 worker 都不能领取归档恢复后的 EVENT 或 COMMAND，也不会自动轮询 QUERY；已认证的迟到 CALLBACK RESULT 不获确认。已结算的 Inbox RESULT 保留原审计，但隔离库拒绝返回权威审计，也不向原发送方查证。EVENT 恢复库只接受独立原接收端的匹配持久回执，读取和结算都在获锁后复核授权与封存；缺失、错配、迟到证明均不触发重投。重启后重复对账不重复写入，版本化载荷组在就绪与激活两个阶段的 PostgreSQL 归档均已实测封存：保留原证明和 owner，不能返回权威激活、开放目标或读对象。Outbox 人工恢复的原决定、审计、尝试额度和追踪已验同事务核验及封存，损坏归档不推进代次。定时器退休快照、活跃 owner 和管理决定均在恢复时核验；封存后管理原键不可作为权威回执。无自动解封，不覆盖绕过流程的数据库克隆。 |
| DC-22 | 本机通过 | Checkout 真实三服务 HTTP 与独立 PostgreSQL 锁屏障验证两种提交顺序：成功先提交则取消冲突；取消先提交则迟到支付成功进入人工处置，结果证据和 Inbox 回执同事务写入，不自动补偿。重启后原键、审计和回执可查，重复投递不再执行。 |
| DC-23 | 部分 | Checkout 三服务及 Async Inbox 的 V032 worker 均验证 RESULT 丢确认、重启和同一结果重投，不重复推进且不发确认的确认。V032 回传记录随 Inbox 原子复制，目标 worker 已在真实 HTTP 上接续原回传，源不再派发。RESULT 回传队列和原调用方终态库均实测物理耗尽：无假确认，释放空间后按原回执恢复且不重执行业务。统一候选验证待做。 |
| DC-24 | 本机通过 | PostgreSQL 独立见证业务 SQL 已执行却回滚；扣住独立 `FAILED` 事务时，第二实例实际轮询，仍返回原 `RECEIVED` 且不执行。强杀第一实例并推进旧租约截止后，两实例只产生一个持久 `FAILED`，账目不变。 |
| DC-25 | 本机通过 | Saga `startKey` 同键并发仅创建一条；同步 Inbox 两实例并发接收相同 invocation、不同 `messageId`，业务只生效一次，重启后按各自消息找回回执。异步 Inbox 在 worker 提交前接收新 `messageId` 仍为 `RECEIVED`，强杀重启共享唯一成功结果，明确失败也共享终态。两种 Inbox 均拒绝异输入。 |
| DC-26 | 本机通过 | Checkout 三服务中 RESULT 先于 ACK 提交；旧 worker 完成与续租均被 PostgreSQL 锁挡到租约过期，两者均拒绝且不改原终态。通用串行 Saga 已用两个真实 Neton 协调实例和 PostgreSQL 验证接管只查原调用、矛盾旧回执不改进度、退款及后续补偿只生效一次。统一候选待验。 |
| DC-27 | 部分 | V023 提交前强杀和显式回滚均不会启用载荷 worker。PostgreSQL 撤权等已获准写入排空，排队请求、旧连接和重连在切换后均被拒；残留 `PUBLIC` 列权限会使撤权整笔回滚。重新提交 V023 后按原 key 与 owner 读回真实 MinIO 对象。另验显式清单内普通业务表的排空中断、遗留列权限回滚、改名与 V023 同事务回滚及重试，保留原键和 owner；MinIO 轮换后旧 PUT/DELETE 被拒，新服务可读原对象并挂接新对象。未覆盖任意业务模式及生产外部撤权。 |
| DC-28 | 部分 | MinIO 强杀后只回收过期 reader；双实例验证定时器归档与触发两种顺序，旧身份保留。单目标 Outbox 清理前强杀整笔回滚，重试后只去除已确认载荷、保留原键、摘要、回执及待对账载荷；压缩标记随批次复制。通用串行 Saga 已验活动恢复与归档竞争、重放期限变化、摘要及去重键跨库保留。其他去重身份归档仍待验。 |
| DC-29 | 部分 | 有界单目标 Outbox 的权威状态、写入和原提交键查证已接入固定计划路由。同步/异步 Inbox 可按原键查回执，外部载荷可按原批次和 slot 查已迁移对象。证明缺失或读门不可用时返回 Unknown，不回退旧库，也不重放。未扩展到任意业务存储驱动。 |
| DC-30 | 本机通过 | 两个真实 Async Inbox 消费者各有独立回执；发送侧固定目标，查询与认证推送共用终态结算；`EVENT/NONE` 不等待业务结果。V032 自动回传及 `COMMAND/QUERY` 自动交接、查询结算、跨库接续已有实测。`COMMAND/CALLBACK` 已验独立派发、明确拒绝、错凭据、乱序、原回传重投，以及收发两侧分别跨库。统一候选仍待验。 |
| DC-31 | 部分 | `SagaCancellation` 已复用 Durable 管理命令存储，三服务 Checkout 验证取消丢响应后的原回执查证。补偿恢复可只读查证已接受与确定拒绝的原决定，重复或异参不重执行，重启和跨库后仍可查。未知命令、失权源端和无权限请求不伪造业务决定。通用串行 Saga 已验退款恢复丢响应、并发重试、同键异证据冲突与归档迁移后的原回执。切换后可按取消、恢复、归档的原命令键查回审计及决定，不依赖响应中的回执 ID。RESULT 已验按原回执及恢复命令查回丢失的决定，异参或操作人不匹配报冲突，重启和两跳迁移不重发。单目标 Outbox 已验丢响应强杀、原键重放、异参冲突、跨库查回成功与冲突决定；业务审计缺失或错配不误报未找到。其余管理入口仍需核对。 |
| DC-32 | 本机通过 | 定时器续期、撤销、触发事务强杀、重启重领已实测；三服务 checkout 的 timeout 只持久化查询意图，进程重启后以原键查权威结果，不重发。 |
| DC-33 | 部分 | 真实 MinIO：引用先获锁则回收被拒，`RETIRING` 先提交则拒绝附加；物理删除后强杀，重启后后台自行重试原 key。经 broker 的分片挂接和解绑已验证精确 owner、上传令牌与存储命名空间，以及回滚后防回收；其他 profile 和跨平台门槛仍未验收。 |
| DC-34 | 本机通过 | 真实 Neton HTTP 与独立 PostgreSQL 验证两个旧资源的 ID `42` 映射到不同目标 UUID，保留原外部键，批次回滚不留映射、重放不重复导入。错映射阻止目标开放；源库退休后拒绝写入，目标首次领取提交丢响应，重启按原键返回同一回执；两个资源各只留一条领取记录。限于显式应用适配，不宣称任意业务表自动迁移。 |
| DC-35 | 部分 | 单目标 Outbox 已验同快照状态/回执、域隔离、等待重读、撤权及过期保护；`EVENT/NONE` 不返回业务成功。多目标 Outbox 已验同快照、等待重读、过期和撤权；串行 Saga 本地及权威端已验补偿终态等待、复核和超时；通用串行 Saga 状态和原键经目标 writer 门读取，错证明返回 Unknown，撤权返回 Forbidden。统一候选仍待验。 |
| DC-36 | 本机通过 | 首次同键并发、异参冲突、回执丢失查证及重鉴权均以真实 HTTP/PostgreSQL 验证。查询等待期间撤权不会交付旧结果；新命令在决定前或提交前撤权时，动作、键和审计一并回滚。重新授权后原键只生效一次。V077 在提交时要求决定与审计匹配，保护已提交历史；查询及重放遇旧库缺失或冲突审计不交付决定。 |
| DC-37 | 本机通过 | 续期/重领后旧版本或旧 token 不能推进状态；重建 owner 后复用 generation 不复用 incarnation；取消与触发并发由同一 owner 锁裁决。 |
| DC-38 | 部分 | 已验读租约和每租户 100 条未结清上传门槛。已验证外部 PUT 的可信关闭、经 broker 的 MinIO 分片终止与 owner 绑定；完成申请先核对持久分片回执，错清单不进入未结算状态。重启后的后台任务可复核到期直传并回收已证明闭合的对象，缺证明的对象继续占名额、不阻塞其他对象；分片个别中止失败也不阻塞其他回收。不凭缺失、过期或删除推断静止。通用生产凭据适配和统一候选仍待验。 |
| DC-39 | 部分 | 单目标 Outbox 已验人工重投与迟到权威证据的两种顺序，跨库保留原回执和审计。通用 Saga 已验目标激活并重启后按原回执查审计，未激活、失权或证明不匹配不返回旧库记录。完整 RESULT 的证据结算已验人工命令并发幂等、等待权威证据或数据库行锁时撤权、跨库审计接续与满盘恢复（DC-18），不自动修补损坏信封。按原命令键读取时缺少审计或作用域登记返回 Unknown，不猜测命令不存在。V075 已验等待重试与在途租约的独立证据结算、旧尝试隔离、审计与原池名额原子释放、两跳接续和恢复隔离；人工恢复遗漏或替换审计已验拒绝并回滚共享名额释放；其余管理命令类型未统一纳入。 |
| DC-40 | 部分 | 内联 Outbox 与单作用域同步/异步 Inbox 已验跨库冻结、复制和原标识。Checkout 的 `RESERVING`/`CHARGING` 已验同计划迁移协调器、库存和支付，保留活跃计时器、原 Inbox/Outbox 及已绑定的取消审计。全部源退休后才开放目标，协调器最后开放；未承诺任意业务表自动迁移或跨库原子开放。 |
| DC-41 | 部分 | 活动 Saga claim 排空与迟到 RESULT 已独立验收；Outbox 原租约在截止后不能写回。专用托管载荷迁移已验证业务引用写入、在途 PUT 和 reader 排空、源端 MinIO 凭据轮换与目标激活；原期限重启不变。串行 Saga、Async Inbox/RESULT、内联事件 Outbox、托管载荷、业务预留表和一个活跃计时器作用域已联合验证协调器最后开放、原计划恢复及孤儿回收。另用独立 PostgreSQL 和两套 MinIO 验证闭合外部载荷、带未兑换预留的实际 Outbox 与活跃 Saga 使用同一组；丢响应后原计划恢复，Saga 最后开放、预留只在新库兑换。V064 已将冻结后精确复制的版本化载荷与实物 Outbox 续接纳入同一组，验证第一项开放不能推进 Saga，原组恢复后协调器最后开放。整池 RESULT、事件 Outbox 和混合载荷三成员同组切换已实测，V069 独立池与 V070/V022 分组后整池和活跃 Saga 再迁移、中间库恢复隔离已实测，V071 已实测内联事件 Outbox、整池 RESULT 与串行 Saga 二次同组切换；V072 已实测带预留 Outbox、整池 RESULT 与串行 Saga 二次同组切换；V073 已验完整混合对象库存与带预留 Outbox、整池 RESULT、活跃串行 Saga 连续两跳；V074 补验中间库部分回收后迁移余下活跃对象；其他应用表和统一候选仍待验。 |
| DC-42 | 部分 | 精确 DbContext、事务身份和所属协程、嵌套 JOIN、资源错配、关闭后失效和回滚已验。单连接真池耗尽时第二笔事务不进入事务体；持业务行锁调用载荷读取会先拒绝，不建租约、不进入 MinIO 回调。定时器锁等待有上限，保留更短超时且超时不推进世代；载荷引用超时回滚、原键重试与联合迁移目标保留短限额已验；同步、嵌套、异步 Inbox 写入及跨库退休、激活、载荷绑定、整池 RESULT 状态与审计受阻已验；其余桥接及通用等待组合未验。 |
| DC-43 | 本机通过 | PostgreSQL 读取预约已提交而 HTTP 应答丢失，重启后原 token 只能被原 owner 消费一次；查证前无 GET。续期与回收共锁；在 reader 行锁上等到过期，预约不被消费、续租失败，均不得发起 GET 或返回成功。 |
| DC-44 | 部分 | 真实 PostgreSQL 和 MinIO 中扣住旧 PUT/DELETE：活跃租约不能接管；到期接管保持原计划与冻结，旧控制者不能提交，迟到 I/O 不改写新绑定。PUT 尚未返回时强杀服务，迟到对象无引用；重启后原批次仍未提交，原控制凭据被接管后拒绝，继任者提交原批次一次。证据限于该 PostgreSQL/MinIO 迁移入口，不覆盖其他存储模式。 |
| DC-45 | 部分 | 普通事务、状态、批量 JOIN 和 MinIO 热点读者已实测；已采样驱动层池占用与锁等待时长；V079 普通 EVENT 已验共享门控与同键并发；复合写仍独占。已实测本机同步 PostgreSQL 协议往返，Linux 断连复核及发布级同候选 A/B 未完成。 |
| DC-46 | 本机通过 | 已获共享 gate 的旧批次跨期限仍能提交，接管尝试有界拒绝；接管成功后旧 token 重启仍不能写，新控制者能查原回执。 |
| DC-47 | 部分 | 已实测新批次使旧核验失效、并发激活拒绝和旧控制者不能重核。通用串行 Saga 的迟到结果已按 writer 代次检查，退休源不能接受，激活目标只接受原身份的证据；Outbox 恢复决策与额度在清单和导入时核对，核验后漂移不能激活；双目标 EVENT 已验核验后追踪漂移拒绝激活、恢复后原计划接续。其余迁移入口和统一候选仍待验。 |
| DC-48 | 本机通过 | 两个控制者经真实 Neton HTTP 竞争三套 PostgreSQL 库，只有原计划绑定的目标能打开，另一预留目标拒绝；激活提交后丢回执、重启且控制权过期时仍能按原计划查回，源库不能重开。前置条件是资源已冻结。 |
| DC-49 | 部分 | 目标批次已验独占有界拒绝和禁止升级；通用串行 Saga 的冻结遇持续共享锁返回可重试忙碌，不改阶段、原期限或预留，释放后按原计划继续。Checkout 和通用串行 Saga 均已验排空截止后的 RESULT 证据接续；后者旧端只持久记录、不推进，激活目标本地消费且不重发。已验通用串行 Saga 在途回执等待检查点、意图锁或在写入中跨排空或租约截止后被拒绝推进，截止前仍能保存有效结果。不代表所有迁移入口或统一候选通过。 |
| DC-50 | 本机通过 | 目标库批次数据、固定回执、游标与 manifest 版本原子提交；同 token 并发、提交前强杀、提交后响应丢失、异摘要冲突，以及旧核验无法激活均已验证。跨库目标唯一绑定和生产激活属于独立门槛。 |
| DC-51 | 部分 | 两套 PostgreSQL 与两套真实 MinIO 验证过期控制者不能提交、未绑定的复制对象可回收。管理型源的目标 owner 原子发布、撤权与回收已通过。专用闭合外部源已验证冻结库存复核、独立存储隔离、直传和分片在同一计划发布及重启按原键恢复。该 profile 已与第二个 PostgreSQL 资源共享真实组屏障，组成员不可替换、任一所需证明缺失不激活。已验证活跃串行 Saga 的协调器在同组的闭合载荷和带预留的真实 Outbox 激活后最后开放，并审计同组原回执。V062–V064 已验版本化直传与分片的冻结后精确复制，以及与 Outbox 续接和活跃 Saga 的同组切换。混合管理型和版本化载荷已实测组切换后读中撤权、目标独立回收和审计重放；V073 已验直传、分片和管理型对象转为独立不可变键后连续两跳，旧库停止读取，原批次键、owner、内容和审计接续；统一候选仍待验。 |
| DC-52 | 本机通过 | 原目标按同一计划查回原激活回执。同名新库登记新 incarnation/epoch 并核验 manifest 后，旧退休凭据仍不能激活新库；新库保持 FROZEN，无激活回执或写入开放。 |
| DC-53 | 本机通过 | 真实 Neton HTTP、两套 PostgreSQL 与两套 MinIO 已验批次提交丢响应、用不同物理 key 重试返回首批绑定、孤儿回收。源对象已经删除且两端读取路径被锁时，重启仍只查目标库取回原批次回执和绑定，未重新上传。 |
| DC-54 | 部分 | 有界 Outbox 的公开 `enqueue`、Inbox 与 RESULT 已复用内部事务证明。管理型载荷引用在 `db.transaction(catalog)` 内先取得迁移 gate，再执行 owner 锁及引用写入；经 broker 的分片引用使用 `db.transaction(broker)`，闭合与版本化 profile 已分别验证迁移排空。本地、路由定时器和 Checkout 取消／定时器管理命令已验在业务锁前准备闸门，已有命令绕过闸门查回原回执。普通目录、直传、分片和迁移后 owner 引用已接桥；同步 Inbox 效果、Outbox 和普通载荷引用已验外层捕获嵌套写入失败仍回滚。定时器 owner 的四类直接写拒绝未准备的外层事务；触发及独立归档已验前置检查拒绝后本地写入回滚；其他 Durable 写入口仍需逐项核对。 |

本机入口：`tools/ci/durable_dc03.py`、`tools/ci/durable_receipt_boundary.py`、`tools/ci/durable_saga.py`。同一份 macOS ARM64 debug 二进制（SHA-256 `69f361baefd4fd5e2834d5e2620efa1b96f9888da826dacf6dfdb3a3c0ee620b`）复跑通过 DC-01/DC-03、回执与事务边界、八个 Saga 专项以及 CQRS 投影。节点摘除和 Consul 的独立本机证据见 [N12 本机组合验证](2026-12-01-n12-service-rollout.md)。统一候选验收还须补跨服务追踪和发布级隔离性能对照，不用本机 debug 数据替代。

DC-14 后续增量：`tools/ci/durable_async_inbox.py` 用真实 Neton HTTP 和 PostgreSQL 复现两处强杀，并检查持久化的规范载荷、同一回执及业务账目；该构建的 SHA-256 为 `982d412bfea2e1261e398bb4cc2df7c479cbd60e64520e4d6ad5c8dcdc7017b6`，同时复跑了 DC-01/DC-03、回执边界、八个 Saga 专项和 CQRS。DC-14 新入口已接入 Linux 工作流，但没有本轮 Linux 或 Windows 实跑证据。该模式只支持有界内联载荷和纯本地数据库事务，HTTP 结果采用权威查询；不证明外部副作用、持久结果主动回传、载荷回收、通用失败调度或迁移批次。载荷回收不能只依赖数据库 `RETIRING`：固定对象版本、迟到上传、读取租约和未结清理责任仍须联动验收。

DC-33/DC-38 增量（框架 `a29f31e`）：macOS ARM64 上用 `tools/ci/durable_payload.py` 启动真实 Neton HTTP、PostgreSQL 和隔离 MinIO，以 PostgreSQL 锁控制引用、读、写和删除时序，并通过独立 S3 HEAD 断言对象实际状态。同一构建复跑 DC-14 和回执边界通过。现阶段是固定期限的缓冲读取、不覆盖的专用对象 key 和显式重试；不把一次 DELETE 当作上传已静止的证据，`DELETED` 墓碑仍保留。用例未证明上传授权撤销、分片排空、读取续租、租约提交未知、容量上限或自动重启调度。未执行 DC-50 或同一候选的跨平台发布门槛。

后续增量（框架 `33c0c75`、`8aaefe6`）：同一 macOS ARM64 debug 构建（SHA-256 `3e8a1e19e5ed52d3b00e2c7dc7dedb7db663772b558859f72912ab67b29b9388`）复跑载荷用例、DC-50 和回执边界通过；前一载荷构建另复跑了 DC-14。已确认后台崩溃不丢清理责任，旧路径和 `IN_FLIGHT` 不以单次删除或到期伪造静止；限定证明只适用于框架独占、同步、不可覆盖且不重试的单次 PUT。`tools/ci/durable_migration_batch.py` 在控制行更新前卡住事务，独立连接观察到四类产物均未可见，强杀后仍保持旧状态；再验证回执重放及 manifest 失效。DC-50 已接入 Linux Backend CI，尚无本轮 Linux、Windows 或统一候选性能验收结果。

后续增量（框架 `fe5fae6`、`ddb7d60`）：`tools/ci/durable_control.py` 与 `tools/ci/durable_migration_batch.py` 在 macOS ARM64 debug、真实 Neton HTTP 和隔离 PostgreSQL 上通过；最终夹具 SHA-256 为 `505c02ed49a1ac9c1074844cef52c2e7c3c6d65e60aff56c9c2a80fc8084ad26`。同一夹具复跑 DC-01/DC-03、DC-14、回执边界、MinIO 载荷、迁移、CQRS 和八个 Saga 场景均通过。定时器测试用数据库锁控制触发、管理命令和竞争者，验证提交前没有部分业务效果，提交未知时按原身份查证。接管测试用数据库时钟让旧控制者在已持有共享 gate 时自然过期，没有用客户端时钟推断所有权。场景已接入 Linux Durable job；同一签名候选和发布级性能仍未验收。

基线 `ae1d5af` 的 [Linux Durable job](https://github.com/netonframework/neton/actions/runs/46521709564/job/142211930583) 已检查实跑日志，DC-14、DC-50、Saga 排空迁移和 CQRS 均通过；[外部配置工作流](https://github.com/netonframework/neton/actions/runs/46521709691) 完整通过，含 Linux CFG-01～05、真实 Consul 注册/续租/摘除。旧基线的单 job 通过不是新提交的验收，也不是 Backend CI 汇总通过。

`ddb7d60` 的 Linux [Core](https://github.com/netonframework/neton/actions/runs/46523819576/job/142219392447) 和 [Durable](https://github.com/netonframework/neton/actions/runs/46523819576/job/142219392231) 都在 Gradle 依赖解析阶段停下，测试未执行。前者日志明确为 Maven Central 429；后者只报一组锁定依赖无法解析，未据此推断是 429。`49405ad` 给 Core 复用现有限次、仅任务启动前且明确 429 的重试；没有改变依赖或测试。Durable 继续按原判定门槛重跑。

复核：`ae1d5af` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/46521709564) 完整通过，[签名候选](https://github.com/netonframework/neton/actions/runs/46521709564/job/142211930949) 的暂存、签名校验及消费实际通过，但仍是旧发布清单，不含 Durable/Saga。`49405ad` 的 [Linux Core](https://github.com/netonframework/neton/actions/runs/46524529440/job/142221884453) 与 [Durable](https://github.com/netonframework/neton/actions/runs/46524529440/job/142221888740) 不改门槛重跑通过。

增量 `a35b9b2`（`tools/ci/saga_cancel_drain.py`）与 `d3b7080`（`tools/ci/durable_rejection.py`）在 macOS ARM64 debug 使用真实 Neton HTTP、隔离 PostgreSQL 实跑。后一二进制 SHA-256 为 `47f53ad97daafe2981ad7f547a3a5da341bcce4d9a8c5ad0e6b4b85b3075840c`，复跑了 DC-01/DC-03、DC-14、回执边界、控制与迁移专题及 Saga 新场景；前一构建复跑八个旧 Saga 专项通过。取消与迟到证据只验收固定 checkout，不证明通用流程、付款成功后的退款或完整跨库迁移。签名候选的 Durable/Saga 纳入、跨平台实跑与发布级性能未验收。

增量复核：`a35b9b2` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/46531404223/job/142245975825) 实际输出取消/定时器、截止后 RESULT 和排空迁移通过；`d3b7080` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/46531893458/job/142247695037) 在编译前连续三次遇到 Maven Central 429，未执行 DC-24。旧 run 仍进行中，GitHub 拒绝单 job 重跑；当前令牌的手动 dispatch 请求返回 403。没有放宽依赖或测试门槛。`d3b7080` 同一本机二进制另复跑 MinIO、CQRS 和八个旧 Saga 专项通过。

增量 `4817f8f`：`tools/ci/saga_start_keys.py` 在 macOS ARM64 debug、真实 Neton HTTP 和隔离 PostgreSQL 上通过。启动键、初始状态、首条 Outbox 同事务，提交前强杀三者均无记录；同键并发与提交后丢回执均找回原引用，异输入、异流程版本拒绝。不同调用方使用同键不会访问原 Saga；实际存储错误不返回 `NOT_FOUND`。同一构建（SHA-256 `9a529f03e4582cba455b5745ee0a296a4c54748088726324ceed0c9c5e09e3e2`）复跑 DC-24、Saga 取消/排空和八个旧 Saga 专项全通过。已接入 Linux Durable job；本条不声明签名候选或跨平台实测。

增量 `c52cef4`：`tools/ci/durable_payload.py` 在 macOS ARM64 debug、真实 Neton HTTP、隔离 PostgreSQL 和 MinIO 上完成载荷组（SHA-256 `4df97f38497c0a0044e1e3d65ddc1daae19dd4dcb7da4b241f004fd4d3907f4b`）。用数据库屏障卡住已提交的租约响应并强杀进程；重启只有原 owner/token 能开始一次读，错误 token、错误 owner 与并发重投均未触发第二次 GET。读进程暂停至数据库截止后，再让回收胜出并放行，未发 GET。用独立客户端修改隔离对象后返回错误而非损坏内容；上传后错误暂存令牌留下的孤儿被清理。同一构建通过 DC-14/24、Saga 启动和取消/排空、控制、迁移批次及 CQRS 回归。

`4817f8f` 的 [Linux Durable 专项](https://github.com/netonframework/neton/actions/runs/46535446117/job/142260040353) 已通过；其 [Linux 签名候选应用](https://github.com/netonframework/neton/actions/runs/46535446117/job/142267776459) 在解析 KSP `2.3.14` 插件标记处失败，应用未运行。两个配置仓库从本机都返回该标记；runner 当时的失败原因不能据此定为 429。手动重跑被当前令牌拒绝；未替换版本或仓库，未改变验收门槛。

并行增量：`128922e`/`0e8fcff` 补同步和异步 Inbox invocation 去重，`f25b194` 补迁移批次绑定，`4d62911` 补有界 Outbox。真实 Neton HTTP、隔离 PostgreSQL 验收 DC-25 与 DC-29/DC-34/DC-53/DC-54 的上述子场景，最终 macOS ARM64 debug 二进制 SHA-256 `a6b2ab0a292059e93e6230d0edd47cb78eb11ed1d253091a11836b02f05f819b`。同一二进制共通过 13 组脚本，含 DC-01/DC-03、回执边界、管理命令与定时器、真实 MinIO、三服务 Saga、CQRS。有界 Outbox 限定单目标 `EVENT/NONE` 的本地持久化，不证明自动投递或跨库迁移。全部入口均纳入 Linux Durable 工作流；本机 debug 是实现证据，不替代统一签名候选、Windows Durable 或性能 A/B。

`c52cef4` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/46553809911) 最终未通过：Linux Reference Release 在依赖解析阶段止步，未执行发布门槛；同轮 Windows Reference 通过。失败日志不足以判定为限流，GitHub 拒绝重跑该历史 job。未修改工作流门槛；新提交采用独立的正常 CI。

`128922e` 的[签名候选](https://github.com/netonframework/neton/actions/runs/46602331116/job/142486421800) 归档 `publish.log` 证实 Kotlin Gradle 插件 BOM 从 Maven Central 下载时收到 429，尚无 Gradle task 执行。`5b47194` 给签名暂存和消费构建复用现有限次重试，只接受明确的任务前 Central 429；不改变签名、验包、消费或汇总门槛。

增量 `aceaf52`：macOS ARM64 debug 二进制 SHA-256 `15f186c45db71ccabf2c70908fe6c85866f9e6170068edca1b94f9ffd2d62aaf`。`durable_outbox_dispatch.py` 用真实 Neton HTTP 与两套 PostgreSQL 验证自动领取、持久退避、跨进程共用领取上限、接收后强杀、错误回执拒绝及重启后的原信封交接；业务只执行一次。`durable_migration_batch.py` 用三套独立库跑已冻结资源的单目标切换及丢回执恢复；不替代通用排空、实际跨库复制、对象迁移、权威路由与备份恢复。带真实 PostgreSQL 门槛的 111 个 `neton-database` 测试通过，执行标记已核验。同一二进制的 10 组脚本还覆盖原有 Outbox、Inbox、Durable 控制、真实 MinIO、Saga 和 CQRS。新脚本已接入 Linux Durable job，未声明新候选已通过跨平台或性能门槛。

`d05b7a3` 使用同一二进制补验 DC-02：接收事务提交后代理直接关闭连接，确认发送进程从未退出；第二次送达、回执及业务效果均以两端独立 PostgreSQL 查询确认。

`aceaf52` 和 `d05b7a3` 的 Linux Durable 专项和签名候选均实跑通过；[后者汇总](https://github.com/netonframework/neton/actions/runs/46619956472) 未过，原因是事务桥新增的两个公开符号缺 ABI 基线，以及 Redis 构建任务前 Maven Central 三次 429。`751fb9a` 从实际 Gradle ABI 产物登记 opt-in 注解和 `transactionIdentity()`，没有修改验收规则。

`41f26e5`：`durable_outbox_drain.py` 以真实 Neton HTTP 和独立 PostgreSQL 验证开始排空后拒绝新提交、禁止领取、重复排空不改期限、有效回执按截止时间结算。用独立连接见证接收提交，分别放行截止前、截止后尚未冻结及冻结后的真实回执，确认后两种不覆盖旧身份或未确认记录。macOS ARM64 debug 二进制 SHA-256 `25ffa76e9a64b975e758af8b02e2e12a2070d29a2e8f6f99e60323c0a18095d5`；同时通过自动投递、公开事务桥与三库迁移回归。此变更只覆盖单资源 PostgreSQL Outbox 源端；未证明自动复制、全入口排空、目标接续或候选发布级性能。

`ba755d7`：`durable_outbox_copy.py` 使用真实 Neton HTTP 与独立源库、目标库、接收方 PostgreSQL。冻结快照按 UUID 有界分页；改过的页面、越序页面和被修改的目标记录拒绝。目标先持久提交批次和游标，重启按原批次取回回执。专用源端退休与目标激活重核完整摘要，激活回执丢失后按原计划恢复。目标 activation 前不能领取或提交；之后按原键查询与重投，只生效一次，源库没有重开。macOS ARM64 debug 二进制 SHA-256 `513561d630c6b1cede132deba3b3deeeb3986db6e8fb018d73a1cd6a45938d76`，同一二进制通过七组回归，含真实 MinIO 与三服务 Saga。Gradle PostgreSQL native classpath 实际解析 `sqlx4k:1.18.0`。本场景不包含业务表、外部对象、Inbox/Saga 完整快照和通用路由的跨库迁移，也不替代统一签名候选、跨平台或性能验收。

`1183045`（2026-12-02）：macOS ARM64 编译链接及 `durable_outbox_status.py`、`durable_outbox_evidence.py` 两组真实 Neton HTTP/PostgreSQL 专项通过，二进制 SHA-256 `b63f9d195b52e250461e37a1d9195dc41d019d2384254f3ea6f89d6b2ad7cfdc`。状态从同一 SQL 快照取得，等待不持事务，交付前重鉴权；独立服务查询仅用于补记原身份的可信交接回执，不派发新消息。全量回归与统一候选验收留待功能收尾，本条不声明 Linux、Windows 或性能结果。

`dc1209c`：同一 macOS ARM64 构建（SHA-256 `fee4d3e5b0ff6020bb04443273907801a19d8645e3fe74ea82728edcc2a249f6`）通过 ABI、跨库 Inbox、外部对象跨库复制、权威 Outbox 路由、人工恢复审计与三服务 Saga 专项。对象范围为每批单个有界对象；Inbox 为单一作用域、最多 512 条的内联快照；Saga 为应用定义的单补偿版本化快照。未声明整套迁移、跨库审计历史或统一签名候选验收已完成。

`2e89b95`：同一 macOS ARM64 debug 构建（SHA-256 `a185555932e4e0067496d6392120e39271730b4e89c9feff77136836b8021486`）通过 9 组专项脚本：DC-01/DC-03、Inbox 与多资源屏障、Outbox 复制/权威路由、Outbox 审计、三服务 Saga、Saga 取消/排空、Saga 启动键、迁移批次、Outbox 排空。真实 Neton HTTP 与隔离 PostgreSQL 复核切换及提交丢回执、进程重启、原键与原管理回执查证、旧源关闭及业务一次生效。另以两个独立 PostgreSQL 库验证固定双补偿排空、目标应用失败整笔回滚，以及缺少任一源的退休回执时不允许组内目标开放。固定组配置、原计划和原目标回执用于恢复；不承诺组内目标同时开放。

升级先应用 Durable V019/V020 与 Saga V008。Outbox 复制页和 manifest 改为 v2，源端和目标端使用同一协议版本；已在途的 v1 计划用原版本完成，不把 v2 摘要套到部分导入的 v1 批次。当前证据不覆盖任意业务存储 profile、带实时计时器的通用 Saga 迁移、参与方数据库和 checkout 未绑定的取消审计，也不替代同一签名候选的 Linux、Windows 和发布级性能 A/B。

后续 `122a927`：[原 Linux Durable 作业](https://github.com/netonframework/neton/actions/runs/47202450943/job/144597492885) 编译及 DC-01/DC-03 通过，随后收件端无事务调用因先进入迁移门禁而错误返回 500，后续 Saga 未跑到。已将事务检查移回入口，保留原 409、外层回滚和无部分提交断言。本机已在原产物复现失败、在修复产物通过同一脚本。

macOS ARM64 debug 同一构建（SHA-256 `eea11c844c4b1368848dfe9e2439045b29d50565e0e1631abf2a9c551a3cc114`）验证：独立 PostgreSQL 库以真实锁排空正在提交的计时器；强杀目标后原导入数据和激活回执均不可见，同计划重启后保留到期时间与身份、只发新 token。库存/支付通过真实 Neton HTTP 和独立数据库验证目标预约、激活响应丢失、源不可达后的原计划查回和原业务命令回执，库存只释放一次、支付决定只记录一次。Checkout 原取消命令及冲突保持回执与审计时间，其他 Saga 的审计不随迁。同步/异步 Inbox 原键可查；外部载荷在本地存储及两套 MinIO 上按原批次/slot 验证，返回前重核读取租约、目标门禁及内容摘要。

计时器数据库先应用 Durable V021，再启动支持迁移的 worker；旧 worker 和直接写表者不受新 API 门禁约束，切换前必须停止。计时器迁移不复制应用业务表；部署须在开放定时器前完成相关业务状态迁移。Checkout 快照 v2 新增取消审计，未完成的 v1 切换仍使用原构建。历史上没有绑定 Saga ID 的取消审计不能自动归属。库存与支付是 Checkout 专用方案，不承诺所有参与方同时开放。

`122a927` 的 [Linux Durable/Saga 复跑](https://github.com/netonframework/neton/actions/runs/47205129206/job/144607058355) 已核对实跑日志：收件事务边界、活动计时器、同步/异步 Inbox 和外部载荷权威查询（CI 存储为本地文件）、库存/支付真实 HTTP 切换、三服务 Saga 排空恢复与 CQRS 均通过；不等于整条 Backend CI 或统一签名候选通过。

`901ff1d`：同一 macOS ARM64 debug 构建（SHA-256 `832abc6cd083f6690e8b6a566891e155c21520b167f6d9bc2fb5030a5fce9105`）通过真实 Neton HTTP 与六套独立 PostgreSQL 库的 Checkout 组切换，以及 Saga、取消/排空、启动键、独立计时器、参与方、Durable 控制和收件边界回归。覆盖版本 0 未发送的 `RESERVING`、已提交支付决定但回执迟到的 `CHARGING`。更换参与方清单被拒，支付未退休时两个目标均未开放；目标协调器事务提交前强杀无部分提交，开放后不读 ACK 并重启，源离线时仍按原计划取回回执。新库保留原键、审计时间与到期时间，旧 token 不导入；迟到回执和旧库写入被拒，支付决定与库存释放各只执行一次。先用原构建完成在途 v2 快照，再部署 v3；组切换为固定 Checkout 实证，不替代统一候选的 Windows 或性能验收。

`a300ca7`：macOS ARM64 原生 debug（SHA-256 `4dc9c0ea856de0a3df4aef1b48847932b4c9617ec64ecc800d090a5e3bbe2ec5`）同一构建通过 9 组脚本，含真实 HTTP/PostgreSQL 的 DC-09、DC-10、前向组切换、取消/排空、启动键、迁移批次及真实 MinIO 的 DC-53；数据库独立测试报告含实际池耗尽执行标记 `NETON_POSTGRES_POOL_EXHAUSTION_EXECUTED`。SQLx 池按 `maxConnections` 执行，获取超时可收紧而不超过原有 5 秒上限。这些只是对应实测条目，不替代通用 Saga 与 Durable 完整矩阵。

`6a3cbad` 补 DC-21 和 DC-52；`59d9261` 补 DC-15、DC-18 子场景、锁内载荷读取负例和持久化投递追踪。同一 macOS ARM64 debug 构建（SHA-256 `489654fbd3d1df276c2afd4688f32cefa7e42f1ca5df1cce7bf2f7a3068dcfba`）通过 13 组脚本及 2 项恢复队列单测，涉及真实 HTTP、独立 PostgreSQL、备份恢复及 MinIO。备份须明确执行同事务隔离，详情见框架的恢复说明。升级 Outbox 时先应用 V022；旧队列允许没有追踪信息。未据此宣称 Linux/Windows 全套或发布性能通过。

`0ab99bd`：同一 macOS ARM64 debug 构建（SHA-256 `64cf0a6b071a89accb73b593c6df2751dacaba95ad8c9a0e908e14eb01d55c71`）通过 `durable_disk_full.py`、`saga_cancel_final.py`、`durable_external_payload_migration.py`、`saga_cancel_drain.py` 和 `durable_receipt_boundary.py`，数据库 ABI 校验通过。磁盘用例仅填满只承载测试业务表的临时 32 MiB 卷，不填充宿主机或 WAL 所在卷；独立 PostgreSQL 日志证实 `53100`，接收方 503 不含回执，发送方保持 UNKNOWN。释放空间、重启发送方后仍使用原信封，查询双方持久回执相同，业务只执行一次。这不验证 WAL 盘耗尽或故障期间其他存储 profile 的行为。DC-22 新用例加入 Linux Durable 作业，未将本机证据算作统一签名验收。

`90bd8b6` 未改变 Neton 生产代码；沿用上述二进制复跑 `durable_saga.py` 全部 9 个用例和 `durable_external_payload_migration.py`，确认 DC-06 与 DC-44 新增故障场景。`0ab99bd` 的 [Linux Durable 实跑](https://github.com/netonframework/neton/actions/runs/47273929108/job/144842970981) 已在日志中核实 DC-22 两种提交顺序均通过；不代表同轮所有 Backend CI 或统一候选通过。

`b99051f`：同一 macOS ARM64 debug 构建（SHA-256 `0091c975b560cfac91906a537d28fef5ba24bd7de91614494113f580d5011a1c`）通过真实 MinIO 的载荷完整性、回收/续租及外部迁移、PostgreSQL 回执边界回归。先排空不识别隔离标记的旧载荷工作进程并应用 Durable V023，再启用新读者和回收者。此证据只覆盖 PostgreSQL 载荷目录与该 MinIO 读路径；不提供自动解除隔离，也不据此声明其他适配器或同一签名候选已通过。此前 `90bd8b6` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47275852869) 全绿，包含 Linux DC-06/DC-22 和签名候选，但不替代发布级性能 A/B。

`ea63cd5`：同一 macOS ARM64 debug 构建（SHA-256 `cc9fdd3c05d48611bc62f1948ae32852cc32345fada8cfe412846c1e94b769a5`）通过双租户收件和事务边界、DC-01/DC-03、异步 Inbox、真实磁盘耗尽和三服务 Saga 终态回执复跑。租户由接收进程的已配置鉴权域决定，而非请求自行选择。该验收不等于数据库物理隔离或通用 Saga 引擎认证。`b99051f` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47279399847) 未通过：依赖基线、Linux x64 transport 和 Durable 均因 Maven Central 429 未进入对应验收；未修改检查门槛。

`4e7f6f0`：macOS ARM64 debug（SHA-256 `184605daedf8b1ad631b79c0f90818d9ef4fcfb2fe2b9778da794419e3cf7def`）通过 V023 schema 中断/回滚、真实 MinIO 载荷完整性及迁移、收件事务边界和真实 PostgreSQL 磁盘耗尽。`ea63cd5` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/47282908475/job/144872585274) 日志确认 DC-04 和 DC-23 用例实跑成功；同轮 Linux x64 transport 三次在任务启动前遇 Maven Central 429。`21fe5f7` 仅对此 job 增加有界重试，其他工作流保持原次数；已测真实任务失败与非 Central 错误不会重试，不变更任何验收断言。

`614d5ca`：用上轮同一 macOS ARM64 debug 构建复跑完整载荷套件。DC-27 的 PostgreSQL 撤权测试以独立旧角色连接，通过实际锁等待证明已获准写入先完成；排在撤权后的写入、已打开旧连接和重连均收到 `42501`，重复执行撤权仍安全。真实 HTTP 从 MinIO 读回旧对象。撤权脚本只针对直接数据库权限，不能撤回对象 I/O 或代替对象存储权限撤销。此前 `4e7f6f0` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47286886811) 已全绿，不代表本轮新用例或统一发布性能验收已通过。

`58b29dc`：沿用同一 macOS ARM64 debug 构建通过三服务 Saga 全部 10 个场景，新 DC-26 场景另连续通过 3 次。独立 SQL 见证完成与续租都在 lease 尚未到期时进入锁等待；用 PostgreSQL 时钟确认到期后才解锁，两个旧操作都拒绝，之后重启恢复只发送查询，不重发补偿。`614d5ca` 的 Linux Durable 和签名候选已通过，但 [Backend CI](https://github.com/netonframework/neton/actions/runs/47290952003) 汇总未通过：Linux ARM64 transport 三次因 Maven Central 429 在交叉编译前退出。沿用已测的有界重试处理，不调整门槛。

`5dd0c89`：macOS ARM64 debug（SHA-256 `2ccd45360ab9c94164d7586c9ac7053e67c17f4915ac99811b656cf1bfc4fb95`）通过同一构建的完整载荷、MinIO 外部迁移和回执边界三组脚本。过期 reader 分批回收独立于对象 GC，不在持有 reader 锁时再取 payload 锁；V024 提供按租户和到期时间扫描的索引。`58b29dc` 的 Linux Durable 和两端 transport 均通过；[Linux 应用候选](https://github.com/netonframework/neton/actions/runs/47295018195/job/144919102472) 在解析 KSP 2.3.14 时失败，macOS 和 Windows 同门槛通过，Linux 应用候选仍须复跑。

`2573aa0`：macOS ARM64 debug（SHA-256 `693e8ace9a3e2910c5ec36a4b1a10055a89abdd077d5e8dea6627e78c7ceb9e1`）通过完整载荷、MinIO 外部迁移和批次切换。普通上传与迁移复制共用数据库准入；满或忙时拒绝签发新键。只证明该每租户准入门槛，不包含全局预算、存量解绑带来的额外清理责任和发布性能。`5dd0c89` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47299349587) 中 Linux、Windows、macOS 签名应用候选全部通过；Linux x64 transport、Durable、Linux ARM64 KSP 因 Maven Central 429 未完成对应验证，汇总仍红。

`38db052`：同一 macOS ARM64 debug 构建（SHA-256 `ffede5e0db501ff83893f7287356bbf35fdc8e0a07934f80ea7355ef07d61a31`）通过完整载荷、MinIO 外部迁移和批次切换。用 SQL 构造临界有效租约数，两个真实服务争最后一席；普通读取没有绕过预算，租约过期可恢复容量，持锁续租期间另一实例不能新建租约。部署应用 V025 并排空旧读进程后才能依赖共享上限。`2573aa0` 的 Linux Durable 已通过；[Linux reference release](https://github.com/netonframework/neton/actions/runs/47304013295/job/144942328187) 日志确认是构建任务启动前的 Maven Central 429，已接入原有的仅限流重试，reference 两次构建及 smoke 门槛不变。

`98d9c55`：同一 macOS ARM64 debug 构建（SHA-256 `cb03f58fcec61dc5e9be2f61ee75ed50b41dd042bb1d17d4e8dbbd5a5c3c7c1b`）通过自动投递、键和事务桥、排空、投递追踪及备份回退五组脚本。DC-11 新用例用 PostgreSQL 语句级见证确认另外两个 worker 在发送槽占满时仍轮询，真实断开后重投原信封，恢复后只产生原业务效果。上一轮 `38db052` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47308840461) 全绿，不替代本轮测试结果或统一发布性能验收。

`39c4cb6`：同一 macOS ARM64 debug 构建（SHA-256 `d1a3d799c34cb064c6466ddbefe7751b628163798aa221bb79b6af40f06c01f8`）通过权威回执及迁移审计、投递、键与事务桥、状态查询四组脚本。DC-17 使用 PostgreSQL 时钟观察投递截止，伺服代理分别丢掉已提交回执和未到达接收端的请求。重启后只允许有效保留期内的匹配回执对账，404 不变成成功，锁住匹配回执并推进保留期边界后拒绝写回；没有新投递、没有重复业务。`98d9c55` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47313460720) 全绿，Linux 已实际跑到新增的 DC-11。

`15d992f`：同一 macOS ARM64 debug 构建（SHA-256 `08b9c9b4eaf5239eed646bc6872f14cf1c8031841a72af656d3df2fae01c92bb`）通过 Durable 控制、定时器迁移、Saga 取消排空和 Outbox 权威回执四组脚本。定时器归档及重建采用先锁业务记录再锁 timer owner，业务归档与旧身份失效原子提交，不新增 schema；只验证定时器 owner，不声明通用业务清理完成。`39c4cb6` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47318615187) 中 Linux Durable 已通过，依赖基线、Linux ARM64 transport 和 Linux x64 KSP 均查到 Maven Central 429，汇总未通过。

`1c62d65`：同一 macOS ARM64 debug 构建（SHA-256 `8d285e43ad4a4d0695f9fab6dd2482f3a3699e8ff296e7a1cadd33eabdc5fb18`）通过权威回执、迁移复制、键与事务桥、状态查询和备份隔离。上线前先应用 V026 并更新 Outbox 读取与迁移参与方；旧在途计划用原构建完成后再启用限量清理。本轮未释放幂等键预算。此前 `15d992f` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47322774371) Linux Durable 已通过，依赖基线和 Linux x64 transport 因 Maven Central 429 未通过。

`788b3f7`：macOS ARM64 debug（SHA-256 `a098fc5d1dd42902d7d0f546b87fa946e2673f98c858ee5fdb1776e9af11537f`）通过权威回执/后台清理、自动投递、跨库复制和备份隔离四组脚本。两个真实 Neton 清理 worker 在首笔 PostgreSQL 更新失败后恢复，独立计数看到两次尝试、一次提交；未知载荷与身份不丢，常态不启用后台任务。`1c62d65` 的 Linux Durable 已通过；[Linux reference release](https://github.com/netonframework/neton/actions/runs/47327394627/job/145021964355) 三次因 Maven Central 429 未开始构建，未改验收门槛。

`77f766e`：同一 macOS ARM64 debug 构建（SHA-256 `67b044180390160449685a5b9959632b41df9a73045b195a7dda7de0675f5253`）通过真实 Neton HTTP、独立 PostgreSQL 的备份隔离与回执对账、普通回执、排空和跨库复制。验收在正回执返回前用数据库控制暂停封存触发器，确认证明不入库；重新封存后按原消息身份补记，重启仍可查到同一回执，无重投或解封。`788b3f7` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47331483068) Linux Durable 和签名候选已通过，但依赖基线因 Maven Central HTTP 429 失败，汇总未通过。本轮没有降低门槛，也不替代统一候选验收。

`167f0af`：未改框架二进制，以同一构建运行 `saga_recovery_capacity.py` 与 `durable_disk_full.py` 均通过。PostgreSQL 锁确定两个 HTTP 请求同时处于竞争窗口，释放后仅一笔占普通名额；恢复任务跨实例使用两个预留。磁盘耗尽路径再次确认暂停、告警、不误确认和同键一次生效。双实例用例仍由现有 Linux Durable 工作流执行。上一轮 `77f766e` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47336394546) 已通过 Linux Durable、依赖基线和签名候选构建；不替代统一候选验收。

`c596f04`：未改框架二进制，使用同一构建复跑 `durable_outbox_drain.py`。接收方先提交，独立 PostgreSQL 连接确认回执；用测试数据库推进旧租约截止并让第二个 Neton 实例接管。先放回旧回执并等旧 worker 再次轮询，确认新租约未变；新回执随后结算，原信封逐字节一致，独立接收库只有一次业务效果。`167f0af` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47340796559) Linux Durable 已通过；Redis 和 Linux Core 依赖下载遇 Maven Central 429，汇总未通过，未调整门槛。

`e2ec36d`：同一 macOS ARM64 debug 构建复跑 `durable_outbox_dispatch.py`（含 DC-02）。第二轮失败时先记录真实退避抖动，再用测试触发器将持久重试时间推到未来；恢复网络并重启两进程，分别用 HTTP 探针确认已轮询，无提前领取或业务提交。以数据库时间放行后，各消息均在第三次尝试完成，25 条各生效一次，跨实例并发上限仍为 2。未模拟真实主机时钟偏移。`c596f04` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47345679501) Linux Durable 已实跑通过，macOS 公共应用候选的 GitHub 产物上传因 DNS `ENOTFOUND` 失败，汇总未通过。

`df01f74`（N12-05、DC-40 子场景）：macOS ARM64 debug（SHA-256 `9bbed62c14fae8d1d141f47381e40a951c92b9e4d0d227457b218076d2ad345a`）复跑 Outbox 跨库迁移、持久追踪、排空接管和后台投递四组。跨库用例先在源库确定性准备追踪数据，再捕获源与目标的实际 HTTP 出站请求：信封逐字节相同，启用传播时 trace ID 不变、重投 span ID 不同；其他无追踪消息无传播头，接收方复用原回执且只生效一次。这不替代统一签名候选的完整追踪与性能验收。`e2ec36d` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47350761206) Linux Durable 已通过；签名候选三次依赖解析均遇 Maven Central 429。

`0b7bba3`（DC-21）：同一 macOS ARM64 构建实跑 `durable_outbox_backup.py`，在归档恢复后让封存步骤因缺少 writer 行而失败；从独立连接确认目标保留原 writer 身份与状态，未泄漏恢复数据。重跑成功后，真实 Neton worker 使用非所有者 PostgreSQL 登录，不能修改 writer、禁用触发器、删除触发函数或切换复制角色；仍可补记原接收端的匹配回执，无重投。用例纳入既有 Linux Durable 工作流。

`3d978e0`（DC-24 增量）：同一 macOS ARM64 构建用真实 Neton HTTP、隔离 PostgreSQL 复跑确定性失败、异步 Inbox 和 Inbox 迁移。第二实例的领取扫描由数据库序列见证，而非仅探活；提交未完成时两端查得同一 `RECEIVED`。强杀及接管后两个实例查得同一 `FAILED` 回执，两个尝试的业务 SQL 都回滚，账目无变化。`df01f74` 和 `0b7bba3` 的 Linux Durable 都已通过；[前一轮 Linux Transport](https://github.com/netonframework/neton/actions/runs/47356053169/job/145120748426) 和 [后一轮 Linux KSP](https://github.com/netonframework/neton/actions/runs/47361320483/job/145139298445) 的依赖解析遇 Maven Central 429，均未降低门槛。

`a4423ab`（DC-38/DC-41 子场景）：旧构建在 PostgreSQL 行锁等待后仍发出已过期的 PUT，真实 Neton 返回 `STORED`。修复后取得锁再按数据库时钟核验截止；真实 PostgreSQL、Neton HTTP 和 MinIO 验收过期 PUT 未创建对象、过期 stage 不改变目录、已开始的合法 PUT 仍能结算清理。macOS ARM64 debug（SHA-256 `d9bc2f33877a13ec0914003d11de9175d2c56d8e5eb375b0c99dfb8db629c048`）通过载荷、外部载荷迁移、Inbox 迁移和迁移批次四组，不代表迁移排空的全部载荷门槛已验收。`3d978e0` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/47367096633/job/145159731129) 三次在构建前遇 Maven Central 429，未运行该轮 Linux 测试。

`5222d0a`（DC-38/DC-43）：旧构建在锁等待后可消耗已过期的预约，或续租并返回已过期读取的字节。修复后按现有载荷→reader 锁序取得行锁，再以 PostgreSQL 时间核验，等待 reader 时不占用全局读取预算锁。真实 Neton HTTP、PostgreSQL 和 MinIO 上，两个负例分别保持预约未消费、拒绝过期续租，同一 macOS ARM64 debug 构建（SHA-256 `014ebe8fb2be2447af3aada7b36299b36b0655f311a327a06aa1f90f0a569590`）通过载荷、外部载荷迁移、迁移批次、备份四组。`a4423ab` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47373263370) Linux Durable 和签名候选已通过，但部分其他门槛被取消，汇总未通过。

`818a9a4`（DC-17/DC-39）：旧构建在错配证明的写入等待 Outbox 行锁时仍能沿用过期前视图，返回 `CONFLICT` 并写冲突标记。真实 Neton HTTP 和独立 PostgreSQL 用阻塞见证控制顺序；修复后取锁再查保留期，更新也带保留条件。保留期在等待时结束返回 `UNKNOWN`、不更新、不重投。macOS ARM64 debug（SHA-256 `919563555d1827990810f3b5f03b67bb6d3d574ba60ad54b17650e164f56ffc0`）通过回执证据/保留、备份封存、排空接管和跨库复制四组。`5222d0a` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47383818981) Linux Durable、签名候选与三个公开应用候选均通过，部分其他门槛被取消或跳过，汇总仍未通过。

`10d3d03`（DC-17/DC-39）：旧构建在人工重投等 Outbox 行锁时越过保留期，仍返回 `APPLIED`。修复后与证明对账复用按作用域取行锁的操作，再检查保留与投递截止。真实 Neton HTTP 和 PostgreSQL 验证保持 `QUARANTINED`、无重发、重复同键返回原冲突回执、审计只写一次。macOS ARM64 debug（SHA-256 `f477d9debff80d6286e0e3b66f7a66fc5a4c4021fde55e3434d1a8e88d930b13`）通过回执证据/保留、备份、排空和跨库复制四组。`818a9a4` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47389398370) Linux Durable 已通过，macOS 公共应用候选被取消，汇总未通过。

`152078d`（DC-17/DC-25）：真实 Neton HTTP 与 PostgreSQL 触发器证明同步和异步 Inbox 均可能在插入等待跨截止后错误接收。修复后仅对新插入的消息和别名复查数据库期限，撤销逾期记录，不执行副作用。两个 profile 均返回 `410` 且原回执仍稳定可查。macOS ARM64 debug（SHA-256 `3d18126d95a51b8555e5c8175cd807feee5b6209a939938db71e4f8742e0de77`）通过异步 Inbox、DC-01/DC-03、失败接管、Inbox 迁移及 Saga 五组。`10d3d03` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47394549018) Linux Durable 已通过，Linux Transport 遇 Maven Central 429，Linux 参考发布构建未通过，汇总仍红。

`8bd01a4`（DC-20）：真实 Neton HTTP 与独立 PostgreSQL 连接验证：外层事务捕获同步 Inbox 的过期错误后，见证记录确实提交；过期回执不存在，查询返回 404，原有效业务仍只生效一次。macOS ARM64 debug（SHA-256 `cf9db961b2406ea5f1ca0eaa56316c5e0ad63f777deb819f87f1a389406492b1`）通过两种 Inbox 的期限测试、回执事务、失败接管和迁移四组。`152078d` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47400193481) Linux Durable 通过，Linux Core、Redis 和 Linux ARM64 Transport 在依赖解析时遇 Maven Central 429。

`5803d9f`（DC-31）：新增可复用的 `SagaCancellation`，由 Durable 原子保存管理回执和审计；应用仍决定状态 CAS、取消意图和补偿。协议摘要与现有取消回执一致。真实 Neton HTTP/PostgreSQL 中，见证取消已提交后不读取 HTTP 响应，同键重试及重启后查得原回执，异参拒绝且只写一次审计。macOS ARM64 debug（SHA-256 `b0d6579608c0f49d0a91660aa42fa1c43cf4502981e2ae3e399764b4808b4497`）通过 Saga 单测、取消及排空迁移、恢复预留、启动键与 Inbox 迁移。`8bd01a4` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47405001626) 全绿；不替代剩余功能及整版候选验收。

`e9b0ba7`（DC-31）：补偿恢复只读查证重新鉴权，精确匹配身份、命令键、代次、预期流程版本和证据，不改 checkpoint 或次数。真实 Neton HTTP 与独立 PostgreSQL 验证提交后不读取响应；迁移前目标未知，激活且两端重启后可在原计划的目标查回 `RESUMED`，未增加审计或重复补偿。macOS ARM64 debug（SHA-256 `bfbd1fafe07286d60f45200ba85db52d182aae3953a6332a0dc5d6ab9959b68b`）通过 Saga 单测及恢复、排空迁移、跨库接管、租约期限四个场景。`5803d9f` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/47410424660) 已通过，不据此声明全绿。

`78d49f2`、`b07a56c`、`867f8d4`：同一 macOS ARM64 Neton 构建（SHA-256 `053e6c52725e153083ae96bd553895f8a5dd64469e074c2a59bc6893cbd0a725`）通过真实 HTTP/PostgreSQL 的恢复、租约期限、排空及跨库接管四个场景和 DC-13 专项。已有且当前可写的补偿记录在确定拒绝时固定存储冲突；同键更改参数不执行，原决定跨库仍可查。Saga V009 需要两端协调升级，旧迁移计划应先用原版本完成。旧 Outbox 切换仅支持规范化单订阅的同库有界批次；激活回滚后源不解封，新 worker 仅在正式激活后投递原信封。Linux 专项已接入现有工作流。没有启动统一签名候选的整版验收。

`cffec4e`（DC-41 托管载荷子场景）：真实 Neton HTTP、PostgreSQL 和 MinIO 验证 reader 先完成、PUT 先完成及排空超时三种顺序。在途 PUT 即使上传期限过了也不是静止证明；截止后不返回晚到的读数据，不允许新上传、读取、续租、暂存或删除，重启不延长原期限。macOS ARM64 debug（SHA-256 `9068d0fffa5df0d7680097b7549bb7ac5b6a5c77187ecb2c501095398cfb08fc`）通过载荷排空、载荷恢复、外部载荷迁移三组。V027 是独立的可选托管 I/O 门槛，不是迁移激活凭证。`867f8d4` 的 [Linux Durable 日志](https://github.com/netonframework/neton/actions/runs/47420455234/job/145347286834) 已确认 DC-13 和 Saga 恢复用例实跑通过；Backend 汇总未过。

`9c2b884`（DC-31/DC-41）：旧构建在 `DRAINING` 已提交后仍会给新取消命令创建持久冲突回执。修复后在应用 checkpoint 锁下检查阶段，新命令不留命令记录或审计；原命令同键仍返回原回执，已在途的合法 RESULT 不受影响。macOS ARM64 debug（SHA-256 `0eeb5d48e8b5138177f6091923b3868054080ee9e2637d74d2a58cb5bfa8d0d1`）用真实 Neton HTTP 和 PostgreSQL 通过排空、取消、在途前向迁移和恢复预留四组。`cffec4e` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/47425883350) 已通过；发布依赖基线遇 HTTP 429，汇总未过。

`9e53910`（DC-41 Saga 前向子场景）：`9c2b884` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47430614207) 全绿，但新增的确定性回归在该版本实测排空期仍返回 `HANDED_OFF`。修复后，源端拒绝显式前向尝试、自动调度跳过该候选；网络实测源端发出零次，激活后的目标使用原命令键发出一次。已有在途的回执和结果仍按原恢复规则处理。macOS ARM64 debug（SHA-256 `3eaf95b7b77bbef4d161985ec2e87939d3efe89a4f8a90317ca7ce3476100357`）用真实 Neton HTTP 和 PostgreSQL 通过在途前向迁移、取消排空、取消竞态和恢复预留四组；DC-41 联合门槛仍未验收。

`9eb302a`（DC-18）：两个真实 Neton 协调实例共享 PostgreSQL，连续六轮并发提交补偿和结果车道的工作；每次普通工作交接后立刻补入，两个实例轮流调用与后台 worker 共用的选择器。每轮在最多四次选择内两条恢复车道均推进，库存释放和支付各只执行一次。相同 macOS ARM64 debug 二进制复验 DC-21 备份隔离和持久 Outbox 追踪。此结果不替代通用存储驱动或后台长时并行压测。`9e53910` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47435528586) Linux Durable（含新前向排空用例）及签名候选已通过；Redis 和 Windows Core 遇 Maven Central 429，汇总未通过。

`ecba069`（DC-21）：从已封存且已对账的库再次归档，旧脚本被归档内触发器阻止。新脚本在表锁保护下同事务推进归档代次并重建封存；故障注入确认代次写入失败会回滚归档及封存变化。真实 PostgreSQL `pg_dump` / `pg_restore` 和 Neton HTTP 验证原信封与持久回执保留、旧代次无权查证、新代次可按原键查证，两代 worker 都不能提交新写入或重投。使用 `9e53910` 的同一 macOS ARM64 debug 二进制复验，新改动限 SQL 和脚本。`9eb302a` 的 [Linux Durable 日志](https://github.com/netonframework/neton/actions/runs/47440029944/job/145415051377) 已确认 DC-18 新用例和原 DC-21、持久追踪实跑；ARM64 KSP clean 因依赖 KLIB 未解析而阻断汇总，不计为通过。

`ad8c5f7`（N12-05、DC-11 子场景）：接收提交后用真实 PostgreSQL 触发器使发送方首次保存回执失败，同时让诊断回调抛出普通异常。旧 worker 不再重投；修复后在原进程按持久租约重投逐字节相同的信封，得到同一回执且接收方只执行一次。诊断失败不改变协程取消语义，对端未启用传播时重投也不发送 traceparent。macOS ARM64 debug（SHA-256 `9d26d7454137beab7ac5dd0df2c8d8777be447513bbbb0c5d084f483d6e2db50`）通过持久追踪、自动投递和备份隔离三组。`ecba069` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47444935607) Linux Durable 实跑通过已封存归档用例，签名候选及 ARM64 KSP 已通过；Linux Core 与参考发布在依赖解析时遇 Maven Central 429，汇总未过。

`883b3c2`（DC-10/DC-32）：两个已到期定时器按 v1 先于 v2 排序，旧 v2-only 协调器领取了不能执行的 v1，当前调度返回 IDLE。修复后只领取相容 slot，v2 立即通过原参与方查询推进，v1 仍为 SCHEDULED、无 token；加载 v1 后马上按原定时器和消息键恢复。真实 Neton HTTP/PostgreSQL 上，macOS ARM64 debug（SHA-256 `94df7a36c0cc874ece7c3dc7a617a557154d3623c119f967eb4cec02e6bf6808`）通过版本交错、定时器迁移、取消排空和前向切换四组。`ad8c5f7` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47448437788) 汇总全绿；并非统一发布候选验收。

`068b174`（DC-41 引用门槛）：旧构建在已准入的 attach 事务尚未提交时返回 `QUIESCENT`。修复后引用变更在 READ COMMITTED 的业务 owner 事务内持有共享门槛；并发开始排空在该事务释放前明确拒绝、不创建排空记录。排空生效后新增及删除引用均被拒绝，重启保持原引用与期限。macOS ARM64 debug（SHA-256 `dd5f4dda9f008fab019029ee405e08cf5f5794a25b3e14be84d85850424c45f9`）通过真实 Neton HTTP/PostgreSQL/MinIO 的载荷排空、普通载荷与外部迁移三组；不覆盖目录之外的业务写入或激活。`883b3c2` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/47452300011/job/145456910379) 已实跑通过定时器新用例；依赖基线遇 429，macOS 应用候选未解析 KSP 插件，Backend 汇总未过。

`7fa9905`（DC-41 清扫门槛）：旧构建在排空重启后报告清扫 0 个对象，却仍改变 `next_cleanup_at`。修复后清理过期 reader 与预约待清扫对象分别在独立短事务中处理，每笔都需通过排空门槛，保持 reader 与载荷锁分离。真实 Neton HTTP、PostgreSQL 和 MinIO 验证重启后到期 reader、原清理时间和物理对象都未改变；普通未排空租户仍可正常清扫。macOS ARM64 debug（SHA-256 `42d706612608986a7076d1d40a618ffbb01e8170306b6414be9665cc57e52fda`）通过排空、普通载荷及外部迁移三组，不证明排空前已发出的外部 DELETE 已停止。`068b174` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47455943710) 汇总全绿；该工作流不包含专项 MinIO 用例。

`4b0fe0c`（DC-33/DC-41 托管 DELETE）：旧构建在 DELETE 返回尚未持久结算时报告 QUIESCENT。修复后托管 DELETE 以 RETIRING 持久标记独占发起，同键不再并行发出，结算前保持 WAITING；强杀后即使对象不存在也保留 RETIRING，重启到原期限报告 DEADLINE_EXCEEDED。未知 DELETE 不自动重试，独立静止证明仍由运维提供；默认非排空模式的同键恢复不变。macOS ARM64 debug（SHA-256 `18068b8187d952577fce3b619534721adfe8320a1c360a65b563f0c6ef469118`）通过真实 Neton HTTP/PostgreSQL/MinIO 的排空、普通载荷、外部迁移三组。`7fa9905` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47459454811) Linux Durable 及签名候选通过，Linux transport 与 KSP clean 在解析依赖时遇到 429，汇总未过。目录外 I/O 和联合激活仍未验收。

`513b163`（DC-11/DC-18 Checkout 调度子场景）：真实 PostgreSQL 触发器让首笔前向授权事务回滚，旧后台调度不再交接。修复区分取消、正常容量反压与调度异常，异常记录无业务数据的告警并有界退避；对账异常不会跳过本轮派发。真实 Neton HTTP 验证同一进程恢复并保留原信封，库存与 Inbox 各只写一次。macOS ARM64 debug（SHA-256 `bb900ea2ded41a97c3673faf37adcd96d2680a81f9ee9643e71249de4035bb94`）通过恢复容量、Saga 全组及取消排空三组；不替代通用存储驱动验收。`4b0fe0c` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47462752105) 汇总全绿，MinIO 专项仍以本机记录为准。

`bb2e0c1`（DC-14/DC-24）：`AsyncInbox.runWorker` 由宿主管理生命周期，事务异常有界退避，取消仍向上传播，诊断失败不终止恢复。真实 PostgreSQL 触发器在首次业务写入后拒绝结果提交，锁住第二次写入时独立读者看到业务未生效、查询仍返回原 202；放行后同一 Neton 进程返回原回执的成功结果，业务只提交一次。旧 worker 到不了第二次事务屏障。macOS ARM64 debug（SHA-256 `e271bab0dab1c3094e4bd9c5ded15e872e92beda0b65099047b4d16bbc94d352`）通过异步 Inbox、明确拒绝及跨库 Inbox 三组。`513b163` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/47465830512/job/145502265464) 已通过，ARM64 KSP 遇 Maven Central 429，Backend 汇总未过。

`04db18e`（DC-12/DC-28）：用真实 PostgreSQL 写入屏障卡住首个 Outbox 清理事务，旧构建第二个真实 Neton 实例请求超时。修复后归档走只允许 OPEN 的共享门槛，按对账锁序跳过忙行、持锁后重新核验保留期和证据，第二实例返回零且未改载荷。强杀首个事务后原数据仍完整；重试只归档一次，保留原键和回执。macOS ARM64 debug（SHA-256 `374ee63b1cdd79cb7b31ef1b4678f6c4df8e08fc2a07992a37bb3ec9c6200866`）通过对账与归档、备份、迁移和事务桥四组。`bb2e0c1` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/47468811989/job/145512115927) 三次在依赖解析时遇 Maven Central 429，未运行用例；发布依赖基线也遇 429，汇总未过。

`d825646`（DC-35/DC-36 Outbox 管理回执）：真实 Neton HTTP 查询通过初次授权后被 PostgreSQL writer 锁阻塞，撤销后再放行。旧构建返回 200 和原管理回执；修复后出事务再次鉴权，返回 403、不交付回执，仍有授权的读取返回原结果且审计计数不变。macOS ARM64 debug（SHA-256 `5584cd068fdd6abe9d398e4df0ad9b904203d9679955fd9e3c1cb55f3c89eaef`）通过 Outbox 对账与归档、Durable 管理命令及 Outbox 状态查询三组。`04db18e` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47471800036) 汇总全绿；不是统一发布候选验收。

`48911d4`（DC-31/DC-36 通用管理命令）：真实 Neton HTTP 和 PostgreSQL 同时阻塞四个通过初审的请求，撤权后放开。旧版查询仍返回原回执；修复后查询命中及未命中、同键重复与异参冲突统一返回 403，出事务鉴权不持锁；恢复授权后原回执、不存在及冲突各自可区分，审计仍只一条。macOS ARM64 debug（SHA-256 `c12453ce7a7c66f91a26860faaa11150547a5b15f738a8fcdfb08543dabf01e6`）通过管理命令、Outbox 对账与 Saga 取消排空三组。`d825646` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47474487053) Linux Durable 和签名候选通过，Linux Core、发布依赖基线遇 Maven Central 429，汇总未过。

`906ea17`（DC-18 共享容量）：旧版在普通名额已满后，配置 30 个槽的实例仍可向配置 3 个槽的同一队列提交。Saga V010 在入队事务里按队列持久固定容量与两类预留；真实 Neton HTTP/PostgreSQL 验证不一致实例返回 503，不留下启动键，也不能改写已固定的策略。须先迁移 schema 并协调替换全部旧生产者，不支持在线混用或扩容。macOS ARM64 debug（SHA-256 `d98ce1afbca57ea8ac2d606eb5984f468d42631ddea1bc4e5b40fa794d41d4a5`）通过恢复容量、前向跨库切换和取消竞态三组。`48911d4` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47477053625) 汇总全绿。

`c526f46`（DC-12/DC-28，N12-05 后台观测隔离）：真实 PostgreSQL 触发器回滚首次归档写入，同时让告警回调失败。旧 worker 不再推进；修复后，同一个 Neton 进程重试并只提交一次归档，保留原键、摘要及回执。归档、投递和异步 Inbox 复用同一普通异常隔离，仍传播取消。macOS ARM64 debug（SHA-256 `de3e0c5bfa9565ecee0d9ce291c2d08f27bf52faef25d8b1d2475f265d201d43`）通过 Outbox 对账与归档、持久投递追踪、异步 Inbox 三组。`906ea17` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47479773987) 汇总全绿。

`4b98494`（DC-21 恢复代次）：旧 SQL 忽略外部预留值并仅用归档代次加一。新 SQL 必须提供 `restored_generation`，并要求大于归档代次；缺失、陈旧代次或后续约束失败均回滚归档和封存变更。真实 PostgreSQL 从代次 2 的归档恢复到预留的 11，真实 Neton 验证代次 2/3 不可查证，11 可查原回执且仍不能领取和重投。外部权威须确保代次未曾签发，脚本不声称识别绕过流程的克隆。复用 `c526f46` 的 macOS ARM64 debug 构建，通过备份、持久追踪与恢复容量三组。`c526f46` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/47482374493/job/145556070495) 在构建前未解析到依赖，未运行专项；Backend 汇总未过。

`f2133da`（DC-18 容量闸门）：真实 PostgreSQL 持有同一队列的事务级闸门，旧构建等至 HTTP 超时。修复为最多两秒且尊重更短的原有 lock_timeout，按 SQLSTATE 55P03 返回 503 GATE_BUSY；锁仍被持有时独立查询见不到启动键或待投记录，释放后原键可提交。macOS ARM64 debug（SHA-256 `d842f36b15cfac967d150186a37553cfb478ef41a5c9e47c467176a319acad65`）通过恢复容量、前向跨库切换及取消竞态三组，数据库 ABI check 通过。`4b98494` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47484880577) Linux Durable 已通过，Linux transport 的 Maven Central 429 仍阻断汇总。

`1ba3e58`（DC-30 接收侧）：共享 PostgreSQL 上用独立行锁阻塞首个消费者，第二个真实 Neton 消费者用相同原消息键及 invocation 收到持久 FAILED；首个仍为原 202，随后独立成功。错目标、同键异参被拒绝；两端重启后原回执与各自别名继续返回原结果，账目只生效一次。macOS ARM64 debug（SHA-256 `c314ae00f5328a482e01503de8a51d8db05376a2f86c9577beb621dd4c4d5b4e`）通过异步 Inbox、明确拒绝、Outbox 状态三组。`f2133da` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47487599571) 汇总全绿，不替代本轮或统一验收。

`7fd96db`（同提交复核，不提升矩阵状态）：macOS ARM64 debug（SHA-256 `1acc8a33e1342e71369e83365454151b399bf3f22d0da99a1293e5a123751873`）用发布版依赖重新链接，与隔离 PostgreSQL 16 和真实 Neton HTTP 补跑备份封存、Saga 恢复预留、持久投递追踪、异步 Inbox、Outbox 自动投递、前向 Saga 切换及 Outbox 跨库复制七组，全部通过；Saga 单测 2/2。该提交的[外部配置工作流](https://github.com/netonframework/neton/actions/runs/47492904810)和 Backend CI 的签名候选、Redis、Linux/Windows 传输门槛已通过；[Linux Durable 日志](https://github.com/netonframework/neton/actions/runs/47492904627/job/145589455195)显示依赖 `kotlin-reflect:2.4.21` 连续三次收到 Maven Central 429，未执行 Durable 测试，汇总仍失败。当前凭据不允许重跑失败任务。本机结果不替代 Linux Durable，不代表 DC-30 扇出发送或 DC-41 联合屏障已闭环。

`b41f485`（DC-41 迟到完整性结果）：真实 Neton、隔离 PostgreSQL 16 和 MinIO 上，读已进入回调后以数据库屏障扣住，推进原租约过期并确认 `QUIESCENT`，再放行损坏对象读取。旧构建实测改写了 `integrity_problem`；修复后获取现有写入门槛才允许登记完整性问题。开放时仍可登记，排空后仍拒绝损坏数据但不改写载荷目录；正常读取不增加该准入检查。macOS ARM64 debug（SHA-256 `ff64ff254ea246fa116b877553f65cef23d2bf0704a3e9ca7786d58d14e5a65d`）通过载荷排空、普通载荷、外部载荷迁移三组。此前 `d0d2db2` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47505289363) 汇总全绿，不替代本轮或 DC-41 联合迁移验收。

`41cafc4`（DC-41 读提交越界）：真实 Neton HTTP、PostgreSQL 16 和 MinIO 上，先让读取进入回调并开始排空，再用延迟触发器把租约释放事务扣在 COMMIT，确认原硬截止已过才放行。旧构建实测返回 200 和原载荷；修复后按 PostgreSQL 的剩余预算建立保守的单调时间截止，提交后再核验，返回 409，租约仍正常释放。macOS ARM64 debug（SHA-256 `449234f91839ea9ad470d1b145b7e4b6e7fd5a406d312451052e4100a00b9362`）通过排空、普通载荷和外部载荷迁移三组。`b41f485` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47508341220) 中 Linux Durable 和签名候选通过，Linux x64 公开传输门槛遇 Maven Central 429 未通过，当前凭据无法重跑；不是本轮 Linux MinIO 或联合屏障证据。

同提交 `41cafc4` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47632030446) 已通过汇总和 Linux Durable HTTP 门槛。该工作流未执行 MinIO 专项，不能代替上文三组本机证据、DC-41 联合迁移或 1.2.0 统一签名候选验收。

`120be45` / `33dc194` / `cae8671`（DC-30 `EVENT/NONE`）：真实 Neton HTTP、三个独立 PostgreSQL 库。两个收件方各提交一次；扣住其中一个已提交回执并强杀发送方，重启后仅重投该目标的逐字节原信封，复用原回执，另一个目标没有重发。两个目标均报告 `ResultNotRequested`。独立 PostgreSQL Native 测试验证容量不足无部分目标、旧 worker 不得领取扇出记录、不完整复制不能激活、完整激活后原键可查。macOS ARM64 debug（SHA-256 `3eddf417dfc06cf20c20deaa4004b6cfd49dbfce647b4dbdeb812935c9deebb3`）通过五组真实服务脚本以及两项 Native 专项；真实 HTTP 和强制启用数据库的 Native 专项均接入 Linux Durable 门槛，本轮 Linux 结果待确认。先应用 V029；不合入实验性的查询结果存储，也不宣称 DC-30 整行完成。

同提交 `cae8671` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/47924472920/job/146995984583) 已实际通过 DC-30 真实 HTTP 丢回执和两项强制数据库 Native 测试。该轮 [Published dependency baseline](https://github.com/netonframework/neton/actions/runs/47924472920/job/146995984553) 遇到 HTTP 429；不能将专项通过视为汇总或统一候选验收通过。

`c3c71eb`（DC-18 容量配置锁）：真实 Neton HTTP 和 PostgreSQL 上，数据库锁见证旧构建在读取已固定容量配置时阻塞超过 6 秒。修复后沿用原有锁超时覆盖配置读取和首次写入，两种阻塞均返回 503 `GATE_BUSY`，不占提交键、不写队列，释放锁后用原键继续；成功返回后恢复原业务 SQL 超时设置。macOS ARM64 debug（SHA-256 `d4d4b711646b6756d68e2fb92b1ed31a2c73741941f0c5110082cd8d24c4d922`）通过容量、取消排空、前向迁移、备份隔离和持久投递追踪五组。不提升 DC-18 整行状态。

`c3c71eb` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47955619551) 汇总已通过，不等同于 1.2.0 统一签名候选验收。

`b1f489a`（N12-05、DC-30 `EVENT/NONE`）：真实 Neton HTTP 和隔离 PostgreSQL 16，两个目标的投递记录保留原 trace 和同一操作 span。扣住已提交的回执并强杀发送方后，仅缺回执的目标收到原信封重投，使用新 span、复用原回执且业务不重复。用另一 trace 同键重提仍返回原登记，不改持久追踪；出站不传播 `baggage` 或 `tracestate`。使用发布版依赖重新链接的 macOS ARM64 debug（SHA-256 `7aa685286efc10b7016bb830f7fced5eb459ea3dc4ef9673d6e2ac5e0e0f5880`）通过该 HTTP 用例、两项 PostgreSQL Native 专项、单目标持久追踪和有界 Outbox 回归。请求结果聚合及迁移接续仍未验收；本提交 Linux 结果尚未确认。

`b1f489a` 的 [Linux Durable 日志](https://github.com/netonframework/neton/actions/runs/47960108759/job/147119990877) 已确认上述扇出 HTTP、持久追踪及两项 Native 专项通过，随后在三条投递到期未全部收敛处失败。该轮签名候选通过；Linux x64 KSP 下载遇 Maven Central 429，Windows 参考应用首轮持续健康检查在读取 HTTP 状态行时超时，Backend CI 汇总失败。当前凭据无权重跑。

`e90f190`（DC-17 Outbox 子场景）：隔离 PostgreSQL 16 的触发器将已选中的领取事务延迟到发送截止。旧二进制实测留下带 token 的 `LEASED`；修复后不发起投递，沿用所有权校验清除当前租约并记录 `QUARANTINED/UNCONFIRMED`，无回执、接收方无副作用。macOS ARM64 debug（SHA-256 `531d7553efb23b8a9db6ed337bc794a8fa61e12b05c4fb4e83e8b8c51ef66268`）通过该确定性回归、三条到期对账、排空接管、扇出和持久追踪。尚未证明该路径是上轮 CI 失败的唯一成因；本提交 Linux 与 Windows 验收待确认，不提升 DC-17 整行状态。

`e90f190` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47964278641) 汇总已通过，含签名候选、Windows 参考应用、Linux x64 KSP 及 [Linux Durable](https://github.com/netonframework/neton/actions/runs/47964278641/job/147134161519)。Linux 日志确认跨截止领取、三条到期对账、备份封存、容量预留和持久投递追踪实际通过；不等于 1.2.0 的统一签名候选验收。

`7669a9f`（DC-21 并发对账）：真实 `pg_dump` / `pg_restore`、隔离 PostgreSQL 16 和两个真实 Neton 恢复实例。HTTP 屏障保证两实例均已读到待对账操作，并获得独立接收方的同一原回执，才同时释放响应。仅一个返回 `APPLIED`、另一返回 `ALREADY_APPLIED`；重启后仍查回原回执，恢复库保持封存和零投递，接收方业务仅生效一次。复用 `e90f190` 的 macOS ARM64 debug 二进制连续两次通过整组恢复用例；本提交 Linux 待确认，不提升矩阵状态。

`7669a9f` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/47968157640/job/147147096912) 已实际通过双实例并发对账。签名候选与 Windows 参考应用通过；Linux ARM64 KSP 在 Native 依赖解析中遇 Maven Central 429，原生执行因此跳过，Backend 汇总失败。当前凭据不能重跑失败任务。

`1595f91`（DC-21 运维误调用）：在隔离 PostgreSQL 16 上不带事务和命令行停错参数误运行封存脚本，旧版在 `LOCK TABLE` 失败后仍更换原触发器（OID 改变）；新版立即非零退出，原触发器、代次及证据均保留。正常恢复仍必须从归档开始使用同一事务及命令行停错参数。复用 `e90f190` 的 macOS ARM64 debug 二进制通过真实 Neton HTTP 的备份恢复、容量预留和持久投递追踪三组；本提交 Linux 待确认，不提升矩阵状态。

`1595f91` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/47972395014/job/147161444946) 已实际通过误调用保护、恢复容量和持久追踪。该轮签名候选、Windows 参考与 Linux ARM64 KSP 通过；Linux x64 Core 和 Linux ARM64 已发布依赖传输构建遇 Maven Central 429，汇总失败。当前凭据无法重跑。

`72951ea`（DC-21 对账结算与维护竞争）：在真实 Neton HTTP 和隔离 PostgreSQL 16 中，两次对账均已核验封存，随后等待同一投递行锁。旧版允许维护事务禁用封存触发器；新版在短本地事务内持共享 writer 表锁，维护命令因锁超时拒绝，两次对账仍只有一次落账。先前的反向顺序仍成立：远端查询期间允许维护，封存被禁用后拒绝结算。macOS ARM64 debug（SHA-256 `a5a212153ce3ba16d756f9c96b38d82159ff627fd4bd9543010b483d58980cc9`）连续两次通过备份恢复整组及 Outbox 到期、保留期、跨库审计回归。本提交 Linux 待确认，不提升矩阵状态。

`72951ea` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/47976504536/job/147175075550) 实际通过封存维护锁竞争。签名候选已过；Linux x64 参考构建及 KSP 增量 clean 构建均因 Maven Central 429 失败，Backend CI 汇总未过，当前凭据无法重跑。

`a0e7781`（DC-30 发送侧查询对账与跨库接续）：真实 Neton HTTP、独立 PostgreSQL 16。固定两个 Async Inbox 目标；不把 `RECEIVED` 当终态，错配和重复不覆盖原终态。缺页不能激活；同计划补齐后按原键查回首个目标的原终态，另一未完成目标由新库继续对账，源库不再写入。macOS ARM64 debug（SHA-256 `9b148eeda670eafa0a530ab4b3d26b6dd6e4fd3de54a8ec6e9eb6cdf6faf4230`）通过该用例、扇出/持久追踪、两项 Native、普通 Outbox 复制、旧库兼容、备份及审计回归；加入 Linux Durable 门槛。本版本的复制控制器要求先应用 V030。不承诺自动投递请求型消息、推送回传或统一候选验收通过。

`a0e7781` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47980330477) 汇总通过，[Linux Durable](https://github.com/netonframework/neton/actions/runs/47980330477/job/147187811716) 日志确认 DC-30 发送侧结果接续及扇出持久追踪实跑通过。

`cf775ae`（DC-41 专用托管载荷子场景）：源端退役、同计划持久排空凭证及独立外部隔离证明是目标专用激活入口的前置条件；V031 不占用 DC-30 的 V030。真实 Neton HTTP、独立 PostgreSQL 16 和 MinIO 验证：reader 仍持有租约记录时即使轮询显示 `QUIESCENT` 也不能封存，释放后同计划凭证耐重启，外部证明缺失时专用及通用激活均拒绝。macOS ARM64 debug（SHA-256 `3bf010c67ca081516191d3c7f7c43200a2d64ef57cc2f34ca1bd218191fbb52b`）还通过载荷收尾、外部载荷接管和 DC-30 结果接续。未实测实际撤销外部凭据后允许激活，也未覆盖与任意业务写入和迟到结果的联合正向验收；DC-41 仍为部分。

`cf775ae` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/47984114689/job/147200226663) 已通过既有 HTTP/PostgreSQL 门槛，未执行 MinIO 专项。Linux x64 Core 和已发布依赖的传输构建遇 Maven Central 429，Backend 汇总失败；当前凭据不能重跑。

`193fe6a`（DC-41 专用托管载荷正向激活）：在隔离 MinIO 上先完成已准入操作、有界排空并保存源端封存；正常关闭旧源存储进程，使用同数据目录和新凭据重新启动。独立 HTTP 验证端核对原迁移计划与租户、旧凭据的实际 PUT 被拒为 `InvalidAccessKeyId`、新凭据可见原对象；证明缺失时仍不开放。目标预提交故障无业务行或激活回执，重试只激活一次，重启且不再提供证明后同计划取回原回执，源保持退休。macOS ARM64 debug（SHA-256 `64f41b1bf858c3f2677ae6bd0edf453cabfb6a4a8cca08faf7be1fecaa22ebf3`）通过联合排空、载荷收尾和外部对象接管。该验收只证明专用 MinIO 凭据轮换，不承诺一般 S3/IAM 撤销，也未覆盖任意业务写入与迟到结果同时排空；DC-41 仍为部分。

`193fe6a` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47988348100) 汇总已通过，含签名候选；这不替代本机 MinIO 专项及 1.2.0 的统一签名候选验收。

`cd1c65b`（DC-41 同计划并行收尾）：真实 Neton HTTP、独立 PostgreSQL 16 和 MinIO。用数据库屏障验证在途业务引用事务未提交时排空不登记；其提交后，新添和解绑在排空阶段均被拒，原引用不变。同一计划并行持住 PUT 与 GET：PUT 令牌过期后仍在途，不能封存；PUT 完成后，已过期但未释放的 reader 仍阻止写入凭证。两者收尾后才可封存，经实际凭据轮换和目标回滚再重试只激活一次。复用 `193fe6a` 构建连续两次通过联合用例，独立载荷排空回归通过。范围只含该业务引用事务，不含任意业务表或迟到 Saga RESULT 的联合门槛。

`cd1c65b` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/47991903280/job/147225909294) 已通过既有 HTTP/PostgreSQL 门槛，不含 MinIO 专项。Linux x64 参考构建和 Linux ARM64 KSP 下载遇 Maven Central 429，Backend 汇总失败；当前凭据不能重跑。

`9bd0d02`（DC-30 发送侧推送验收）：真实 Neton HTTP 和独立 PostgreSQL 16。使用两个独立接收方凭据，拒绝越目标、管理凭据、非终态，以及与原终态内容不符的回传；用 PostgreSQL 行锁确认证据推送和主动查询同时等待，同一终态仅一笔落库。冻结源拒绝回传，新库按原操作接续，重启后返回已结算。复用发布版依赖链接的 macOS ARM64 debug（SHA-256 `60da7ed5c3149d6797f8bc0d82ea8e9ff90dbaea05220f386f49256b9ff0b491`）连续两次通过推送与查询接续，扇出重投和普通跨库复制回归通过。Linux 待确认；不宣称实现了接收方自动推送或请求型命令自动派发。

`9bd0d02` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47995955264) 汇总通过；[Linux Durable](https://github.com/netonframework/neton/actions/runs/47995955264/job/147239228514) 日志确认目标鉴权、推送与查询竞争、冻结后接续实际通过。

`4558092`（DC-23/DC-30 同事务回传意图）：Async Inbox 可选择把原终态回执交给同事务的本地持久队列。真实 Neton HTTP 与 PostgreSQL 16 在成功和确定拒绝两条路径分别扣住意图写入并强杀进程；成功的业务写入在强杀后回滚，拒绝的业务写入始终未提交，两者原回执重启后各只产生一个意图。意图写入不延长别名与终态索引更新的等待；未提交期间别名仍获原 `RECEIVED` 语义，且不产生额外意图。macOS ARM64 debug（SHA-256 `e12eac46193203ac926c76ff3ecf1e7571ca98118180ff6b90cbf62f77360188`）通过成功/拒绝、推送竞争及 Inbox 迁移回归。本轮只验收接收端持久意图，队列容量策略、自动 HTTP 派发、匹配确认和迁移其重投状态仍须实现和实测。

`4558092` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48000329225) 已通过，包含 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48000329225/job/147253610671) 的终态意图强杀恢复。

`f351de8`（DC-23/DC-30 RESULT HTTP 匹配确认）：对端在真实 Neton HTTP/PostgreSQL 已提交后，依次丢弃响应、返回裸 200、返回内容错配的结构化回执和截断匹配响应；发送端均保留未知，只接受完整匹配的回执。五次原 RESULT 逐字节一致，接收方终态不变，ACK 不产生新的 RESULT。macOS ARM64 debug（SHA-256 `449832d4272db5498edfd5629efd1e234439d964f6be047e1052addc87d24f39`）通过该用例、扇出重投、原 Outbox 自动投递和持久追踪。Linux 待确认；本轮实现单次传输，尚未将接收端持久意图接入自动回传 worker。

`f351de8` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48004061584/job/147265916506) 实跑通过匹配回执用例；Linux x64 KSP 在下载阶段遇 Maven Central 429，Backend 汇总失败，当前凭据无法重跑。

`8ac638c`（DC-23/DC-30 接收端自动 RESULT 回传）：真实 Neton HTTP、独立 PostgreSQL 16，V032 从 Inbox 终态事务写入待回传记录。对端提交后扣住确认并强杀接收方，重启按原租约机制重领、逐字节重投同一 RESULT，只在匹配确认后标记已确认；业务一次落账，无新增确认循环。macOS ARM64 debug（SHA-256 `0dc6d6c63927654c58b002de54b1fe92216f7812e9da7508c9874aa695b7aaeb`）连续两次通过自动回传，另通过发送侧结果、异步 Inbox 和跨库回归；原生检查确认含 V032 意图的 scope 拒绝迁移且源未冻结。新增用例纳入 Linux Durable，尚未确认该轮 Linux；容量与重试边界未做饱和验收，记录仍不能跨库复制，不提升整行状态。

`8ac638c` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48009048429/job/147282226573) 日志确认自动 RESULT 丢确认后恢复实跑通过。签名候选已过；Linux x64 与 ARM64 KSP 依赖下载遇 Maven Central 429，汇总失败，当前凭据不能重跑。

`02bd499`（DC-23/DC-30/DC-50 V032 记录跨库）：独立 PostgreSQL 16 原生测试验证活跃 RESULT 租约阻止冻结且源仍能读原回执；过期租约不能带旧 token，目标保留同一 wire、尝试次数、重试计划及发送期限。故障注入使 RESULT 插入失败，Inbox、RESULT、批次回执和游标均未推进；原批次重复提交幂等，manifest 核验后目标才激活。macOS ARM64 debug（SHA-256 `6385687379ce000b96ad52a437b1d44d152f837be55ce428e6dcf870bc18963b`）通过该跨库用例和真实 HTTP 自动 RESULT 重启、精确确认与发送端回归。尚未联合实测切换后目标 worker 接续真实 HTTP；不提升整行状态。

`02bd499` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48012884798/job/147294841259) 已通过 V032 迁移门槛；Core 和 Linux x64 参考构建因 Maven Central 429 失败，汇总未过，当前凭据无法重跑。

`c9c3622`（DC-23/DC-30 跨库后 HTTP 自动回传）：真实 Neton HTTP、发送方与接收方源/目标三个独立 PostgreSQL 16。对端终态已提交时扣住确认并强杀源 worker；控制工具先复制和核验后退出，新进程重用原计划和批次才退休源、激活目标。待机拒绝查证和发包；目标激活后用完全相同的 RESULT 继续 HTTP，保存匹配确认，源重启仍拒写且尝试次数不变。目标业务账本不执行，发送方无确认循环。macOS ARM64 debug（SHA-256 `2a63cf9126c622750a9ae08d62f9e5a95fa866674a7e1772eba6184e91ba51af`）连续两次通过该用例及同库重启用例，迁移批次和发送侧回归通过；本提交 Linux 待确认。

`c9c3622` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48017144212/job/147308849184) 已通过；同轮 Linux/Windows 签名候选应用检查已通过，但 Redis 用例因 Maven Central 连续返回 HTTP 429 停在依赖解析，不能记为 Backend CI 全绿。

`aedead2`（DC-23/DC-30 V032 有界重投）：沿用同一 macOS ARM64 二进制，真实 Neton HTTP、两个独立 PostgreSQL 16。第一次确认在对端提交后丢失；重启后 relay 返回七次操作 ID 错配的 HTTP 200 回执。八次 RESULT 原字节一致；不确认错配结果，第八次后持久记录为 `NEEDS_ATTENTION` 并清除租约。再次重启后原回执仍可查，业务只生效一次。已有的同库和跨库恢复用例同轮通过。此提交为验收补充，新用例 Linux 结果、队列容量饱和和统一候选仍待验。

`aedead2` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48021479014/job/147323371175) 日志已核对，跨库回传和错配回执耗尽均实跑通过。[Linux x64 KSP](https://github.com/netonframework/neton/actions/runs/48021479014/job/147323371338) 的留存 `clean.log` 证实下载 `kotlin-scripting-compiler-embeddable:2.4.21` 时收到 Maven Central 429，增量验收未完成，Backend 汇总未通过。

`e23c647`（DC-18/DC-23 V032 待投容量）：同一 macOS ARM64 debug 构建，真实 Neton HTTP 与两个独立 PostgreSQL 16。预占同一作用域 256 个未确认名额，独立连接通过非事务序列确认 worker 已执行账本 SQL，账本仍未提交，HTTP 重查仍返回原 202 和同一回执，发送端无终态。释放一个测试名额后无需重投入站即可按原回执自动恢复，发送端收到并持久确认，业务仅生效一次。同轮复跑同库、跨库及错配耗尽测试通过。仅覆盖 256 条未确认记录的上限；4096 条保留记录上限、通用恢复容量和统一候选仍待验。

`e23c647` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48026048262/job/147338849036) 在容量用例之前失败：用于验证冻结拒绝的待机探测进程仍在后台轮询，迁移新控制进程争用非阻塞排他 Inbox gate，返回 `InboxUnavailable`。该轮未执行 Linux 满载用例，Backend 汇总未通过。

`a8f4bb9` 调整故障夹具，不改变生产锁或断言。先用真实服务验证冻结的源和待机目标拒绝请求，再退出探测进程并由独立 PostgreSQL 连接见证各库探测连接全部排空；新控制进程按原计划退休源、激活目标。随后重启两侧，仍验证源拒写、目标交付同一 RESULT 且业务不重复。相同 macOS ARM64 debug 构建的四个 RESULT 场景均通过，另在独立 PostgreSQL 16 上额外复跑四次跨库场景均通过。修复后 Linux 尚待复验。

`a8f4bb9` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48031180377) 汇总通过；[Linux Durable 实跑日志](https://github.com/netonframework/neton/actions/runs/48031180377/job/147356286148) 确认修复后的跨库场景、错配回执耗尽及 256 条待投容量均通过。

`347c177`（DC-18/DC-23 V032 保留容量）：同一 macOS ARM64 debug 构建，真实 Neton HTTP 与两个独立 PostgreSQL 16。以同一作用域的 4096 条已确认占位记录单独打满保留上限，未确认数为零，仍不允许账本事务提交；原回执保持 202，发送端未收到终态，已有记录未被挤出。用 SQL 移除一条合成占位记录后自动恢复，原回执结算、业务一次落账，保留记录总数重新达到 4096。五个 RESULT 场景同轮通过。此处人为腾位仅用于隔离容量条件，不代表生产历史清理或可释放保留键；新用例 Linux、通用存储容量及统一候选待验。

`347c177` 的 [Linux Durable 实跑](https://github.com/netonframework/neton/actions/runs/48036348432/job/147373983352) 确认两档容量都通过；[Linux 公开应用候选](https://github.com/netonframework/neton/actions/runs/48036348432/job/147384325614) 留存日志显示 KSP 插件解析两次遇到 Maven Central 429，最后一次仍未解析到插件，Backend 汇总未通过。

`06c7e44`（DC-18/DC-23、N12-05 RESULT 处置提示）：复用 worker 观察回调，在耗尽或发送期限到期的 `NEEDS_ATTENTION` 变更提交后提示，不把通知当成持久证据，不向回调提供业务数据。真实 Neton HTTP 与独立 PostgreSQL 16 验证错配回执耗尽和带过期租约的截止扫描各提示一次；再次启动不重发、不再提示，原回执仍可查且业务一次落账。同库重启、跨库及两档容量回归同轮通过。macOS ARM64 debug（SHA-256 `7e0703b82e56a9fc9119ff6d3904f2d2ce7401904efa0ca0b5199d58adac26c8`）使用发布版传输依赖链接；Linux 与统一候选待验。不承诺进程在提交和回调之间退出时通知必达，运维仍须以持久状态为准。

`06c7e44` 的 [Linux Durable 实跑](https://github.com/netonframework/neton/actions/runs/48041836964/job/147392860085) 日志已确认错配回执耗尽和截止扫描用例均通过。

`3c14a5a`（DC-23/DC-29、N12-05 RESULT 处置查证）：PostgreSQL RESULT 存储增加作用域内的只读状态查询，宿主负责鉴权并选定 writer。真实 Neton HTTP 使用与消息接收独立的运维凭据，验证接收凭据被拒且响应只有状态、次数和发送期限；原回执在重启后可查 `NEEDS_ATTENTION`，冻结源和待机目标返回未知（503），目标激活后可按原回执查 `CONFIRMED`，源再次启动仍不成为权威。macOS ARM64 debug（SHA-256 `7738b2676b47a8e566e02705b1d25ad0764c43b433f23ab97e13bff7e676e85c`）六组回归通过；不包含通用管理 HTTP 路由、自动权威路由或人工重投。Linux 与统一候选待验。

`3c14a5a` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48046777849/job/147409870423) 含六组 RESULT 回归并已通过。Backend 汇总未通过：[Linux KSP](https://github.com/netonframework/neton/actions/runs/48046777849/job/147409870308) 依赖解析收到 Maven Central 429；[公布依赖的 Linux 传输测试](https://github.com/netonframework/neton/actions/runs/48046777849/job/147409870556) 的 HTTP 准入测试在客户端读完响应、服务端尚未归还许可时就发出下一请求。夹具修复 `6268aa2` 保留满额 503 和恢复成功断言，只增加以服务端许可计数为依据的有界同步；真实 TCP 专项在 macOS ARM64 通过，Linux 待复跑。

`6642286`（DC-29 RESULT 权威查询）：复用 `InboxAuthorityRead`，先核对部署绑定的源退休和目标激活证明，读取时在目标数据库再次验证 fence。真实跨库 RESULT 夹具确认冻结/待机及缺退休证明时均返回 `Unknown`；激活后用原回执查到原投递状态，只有权威目标查无记录才返回 `NotFound`。无源端回退或读触发重投。macOS ARM64 debug（SHA-256 `1bc03552d34c0075f578aa17eb524a1269c541dcc828a04fa14b5849ab39e6ef`）六组真实 Neton HTTP/PostgreSQL RESULT 回归通过；仅覆盖固定计划的 Inbox/RESULT 路由，不代表任意 Durable 类型或统一候选通过。

`6642286` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48051829639/job/147427232282) 和 [Linux 传输测试](https://github.com/netonframework/neton/actions/runs/48051829639/job/147427232371) 都实跑通过；macOS 公开应用候选被取消，Backend 汇总未通过。

`1d07275`（DC-18/DC-23 RESULT 持久失败分类）：V033 将未确认、次数耗尽和截止到期分类与投递状态同事务持久化；精确确认时清除。真实 Neton HTTP/PostgreSQL 16 验证耗尽和过期重启后用原回执查到不同原因，已知分类随 Inbox 批次复制，目标重新发送同一 RESULT 并确认一次。未分类的旧记录不补造原因。macOS ARM64 debug（SHA-256 `882d56e30e3c580333c43a225dec7e1847b05159141852a0001c855ffc780de6`）六组 RESULT 以及仅安装 V032 的 Inbox 迁移和联合激活回归通过。升级须先停止旧 RESULT worker、完成在途迁移，两侧应用 V033 后再启用新 worker；本轮 Linux 与统一候选待验。

`1d07275` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48056672869/job/147443859545) 通过；[Redis](https://github.com/netonframework/neton/actions/runs/48056672869/job/147443859657) 依赖 `rethis:0.4.5` 连续三次返回 Maven Central 429，尚未执行 Redis 合约测试，Backend 汇总未通过。

`0205675`（DC-27/DC-50 RESULT 跨版本故障验收）：源 V033、目标 V032 时，带失败分类的同一批次由新控制器拒绝。独立 PostgreSQL 连接核对目标 Inbox、RESULT、批次回执均为空，游标和 manifest 版本保持 0，未核验，两侧保持关闭。目标应用 V033 后，新控制进程沿用原计划及批次，保留分类，激活后通过真实 Neton HTTP 重投完全相同的 RESULT；源仍拒写，业务只生效一次。同一 macOS ARM64 debug 构建六组回归通过，Linux 与统一候选待验。

`0205675` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48061445065/job/147460261747) 已在日志中确认同一跨版本用例实跑通过。[Redis](https://github.com/netonframework/neton/actions/runs/48061445065/job/147460261790) 和 [Linux reference](https://github.com/netonframework/neton/actions/runs/48061445065/job/147460261696) 分别因 Redis 驱动、已发布 io/http/tls 依赖遇 Maven Central 429 未完成，Backend 汇总未通过。

`47c25e9`（N12-05、DC-18/DC-23 RESULT 积压观察）：授权宿主可用 `summary()` 从单一已提交快照查询作用域内 PENDING、LEASED、CONFIRMED、NEEDS_ATTENTION 数量，不暴露载荷或租约身份。真实 Neton HTTP/PostgreSQL 验证独立运维鉴权、冻结源/待机目标返回 503，以及在途、末次失败、两档满额和恢复后的计数。macOS ARM64 debug（SHA-256 `b0478d16642bdd3024d894162bff0977806fcaa33b0559bf756d22e387883214`）六组回归通过。计数是持久状态，不表示租约仍有效；不包含默认指标导出、积压年龄或通用 Saga 仪表。Linux 与统一候选待验。

`47c25e9` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48067123834/job/147479951129) 通过，发布依赖基线下载遇 HTTP 429，Backend 汇总未通过。

`19b67b2`（DC-30 COMMAND/QUERY 单次传输）：两个真实 Neton 服务和独立 PostgreSQL 16。专用命令作用域验证认证、kind/replyMode、操作、载荷摘要及业务校验，错输入不接收；首次提交 RECEIVED 后丢回执，重投时错配回执，两次调用保持未知。查询在执行前为 202；接收方重启后返回同一回执的 200 终态，三次投递字节一致，账本只执行一次。macOS ARM64 debug（SHA-256 `f03da4047bcc84c9abbd80ce046d237ff543018ee1d538317b92e8a9fe6980e8`）通过该用例和六组 RESULT 回归；已纳入 Linux Durable，尚未实跑。不包含发送端自动入队/领取、CALLBACK 或通用扇出调度，DC-30 仍为部分。

`19b67b2` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48073140755) 汇总通过；[Linux Durable](https://github.com/netonframework/neton/actions/runs/48073140755/job/147501010819) 日志已确认 QUERY 命令用例实跑通过。

`4fc6d3f`（DC-30 V034 发送端原子持久入队）：真实 Neton HTTP 和 PostgreSQL 16 在第二个目标写入前注入失败，独立连接确认提交键、结果计划、两条 wire 均未留下。解除故障后原键入队成功，重启后交换目标输入顺序也返回原操作 ID，异参冲突、无 EVENT/NONE Outbox 行。macOS ARM64 debug（SHA-256 `d9c3a1e5f2906bd17a52287b6d02488f57f92415f9b0e646626f2854402a6451`）通过 QUERY 传输、入队以及旧发送侧对账与跨库回归。V034 新 wire 的跨库实跑、自动领取/重投和统一候选待验；不把已入队作为网络确认。

`4fc6d3f` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48078731403/job/147520652533) 已通过；同轮 [Linux transport](https://github.com/netonframework/neton/actions/runs/48078731403/job/147520651925) 在已发布 TLS / OpenSSL 的解析阶段多次遇 Maven Central 429，不能算传输验收通过。

`5d282ce`（DC-30/DC-50 QUERY 发送意图跨库）：真实 Neton HTTP、两个主库及独立收件方 PostgreSQL 16。源 V034，目标 V030；将两条命令 wire 与旧结果计划、普通事件一同纳入复制。旧目标拒绝命令页，独立连接确认原提交键、批次回执不存在，游标和 manifest 未变。目标升级 V034 后重试原页、核验并激活，按原键返回同一操作 ID、两条原始 wire 完全一致。相同 macOS ARM64 debug 构建的发送侧结果、QUERY 传输和原子入队均通过；只验已入队意图，不代表自动领取、重投或统一候选通过。

`5d282ce` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48083859402/job/147538879591) 已实跑通过发送端跨库及 QUERY 入队；Backend 汇总未通过，多个 macOS 作业被取消，不能计作候选验收。

`2c29335`（DC-01/DC-30 QUERY 发送端业务与入队同事务）：真实 Neton HTTP 和独立 PostgreSQL 16。发送业务 SQL 已写入后故意抛错，独立连接确认业务、提交键、计划和全部 wire 回滚；原键成功重试后重启、同键重复，返回同一操作 ID，业务行只有一条。异参及用无业务写入模式重放同键均拒绝。macOS ARM64 debug（SHA-256 `6390bbf9722485057d939743ccda891330b966b8ca26416fa5c40c45a6eab88e`）通过 QUERY 传输、原子入队、有意图跨库及发送侧结算回归。仍不包含后台领取或自动发送，新用例 Linux 待验。

`2c29335` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48090327066/job/147561897957) 已通过；同轮汇总未记为全绿。

`20cb357`（DC-03/DC-30 V035 QUERY 自动交接）：真实 Neton HTTP、两个独立 PostgreSQL 16。接收提交 RECEIVED 后扣住回执并强杀发送端，重启按过期租约重领原 wire，只用匹配回执推进 `HANDED_OFF`；本地终态表为空，接收方随后只执行一次并可用原键查询终态。macOS ARM64 debug（SHA-256 `b563b1c6ddcdb641fc49687925f1e0eee521d490f124f85f40adeecb8dc7bca1`）另通过原子入队、单次传输、V034 跨库和回传结算回归。V035 实现持久租约/退避/耗尽，兼容新控制器的排空与拷贝；活跃 V035 租约联合跨库、自动轮询结算、CALLBACK、Linux 与统一候选仍待验。

`20cb357` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48097143847/job/147586251581) 在三次 Maven Central 429 后未能解析 `kotlin-reflect:2.4.21`，未执行测试。

`7e3780b`（DC-03/DC-30 QUERY 自动对账）：真实 Neton HTTP 和两个独立 PostgreSQL 16。重启交接后用固定查询端点自动查证，202 不结算；受控代理将已提交终态的回执 ID 改错，接收方身份及其他字段不变，发送端终态表仍为空；恢复原回执后只结算一次、原命令不重发。查证使用独立的持久调度、租约条件和发送方保留期限；迁移排空包含查证租约，过期旧 worker 不能写入。macOS ARM64 debug（SHA-256 `68a8e8832426b05003e4cf8b97aa96b36c72a34c06e4374854dbb15291258ee1`）通过 QUERY 传输、入队、重投/对账及既有发送侧跨库回归。活跃查证租约竞争的独立故障用例、CALLBACK、Linux 和统一候选待验。

`7e3780b` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48102433660/job/147605073440) 已实跑自动结算；[Linux reference](https://github.com/netonframework/neton/actions/runs/48102433660/job/147605073224) 留存日志显示下载发布版 OpenSSL 连续遇 Maven Central 429，不能计为发布门槛通过。

`9971b01`（DC-05/DC-26/DC-41 V035 活跃查证跨库）：真实 Neton HTTP、PostgreSQL 16 源/目标 writer 与独立收件库。受控代理在活跃查证租约内扣住正确终态，第一次冻结返回 false；数据库推进排空截止后才冻结，清除 token 但保留交接和回执。释放原 worker 的迟到响应后，原计划复制、核验并激活目标；目标按原回执只查证和结算，原命令没有额外重发、业务一次落账，源始终关闭且终态未写入。相同 macOS ARM64 debug 构建四组 QUERY 用例通过；新用例 Linux、通用 Saga/对象联合屏障与统一候选仍待验。

`9971b01` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48108784697/job/147627749128) 已实跑通过活跃查证跨库用例，这不代表 Backend 汇总全绿。

`fb28499`（DC-26/DC-30 QUERY 证据一致性）：真实 Neton HTTP 与 PostgreSQL 16 对同一已交接操作，使主动查证与已认证推送都送入错配回执，均未写入终态；恢复原回执后正常结算。另在 worker 停止期间先录入独立的可信终态，重启后该命令不被领取，同批对照命令仍自动发送并结算。macOS ARM64 debug（SHA-256 `a2fe01effae152cd7e5e78086e2660aa13d2aead6ef5c403824f505b5f2742c7`）通过 QUERY、活跃查证跨库以及旧 sender RESULT 回归。此验收不等于 `COMMAND/CALLBACK` 的发送绑定已完成，新用例 Linux 与统一候选待验。

`fb28499` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48114771212) 汇总通过；[Linux Durable](https://github.com/netonframework/neton/actions/runs/48114771212/job/147649088679) 实跑了证据绑定和活跃查证排空。

`4dd7927`（DC-23/DC-30 COMMAND/CALLBACK 接收闭环）：真实 Neton HTTP 与独立 PostgreSQL 16。命令只能引用预先注册并与作用域和调用绑定的发送方操作，不能指定回调地址；错操作/调用被拒且无 Inbox 记录。合法命令的本地业务与 V032 回传意图一起提交；发送方落库后丢掉回传确认，重启接收端后重投相同 RESULT，匹配确认后停止，原命令重投只返回同一回执，账目一次生效。macOS ARM64 debug（SHA-256 `5681b920a4b6b5dbd0d249cc62859da343fce4244420705759af4babb71312c3`）通过 CALLBACK、六组 RESULT 和 QUERY 回归。发送侧 CALLBACK 自动入队/派发与固定绑定的跨库接续仍未实测，Linux 和统一候选待验。

`4dd7927` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48121105983/job/147671603498) 已实跑 CALLBACK 接收回传；发布依赖基线遇 HTTP 429，Backend 汇总未通过。

`539f13d`（DC-23/DC-30 CALLBACK 自动派发）：真实 Neton HTTP、独立 PostgreSQL 16，发送方先注册并为收件方配好可信绑定，再按原操作 ID 完整入队。相同信封幂等，改载荷被拒；真实 worker 发给接收方，不用客户端代发。接收方提交后，发送方已记原终态但回传确认被丢弃；重启后按原报文续跑，业务一次生效。未配置查证的对端不占查证租约。macOS ARM64 debug（SHA-256 `e364b8906cccd90007f0f8cb6490fa01cc01a52d1db24056277e878cda2f5070`）通过该用例及 QUERY、发送侧结算/跨库回归；CALLBACK 跨库、多目标联合故障、Linux 和统一候选待验。

`539f13d` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48126731238/job/147691643543) 通过；[签名候选](https://github.com/netonframework/neton/actions/runs/48126731238/job/147691643995) 留存日志确认 Kotlin Gradle 插件 BOM 解析三次遇 Maven Central 429，Backend 汇总未通过。

`da9138d`（DC-23/DC-30 CALLBACK 多目标与明确拒绝）：回调收件 worker 可使用受限拒绝租约；本地业务失败回滚后，将明确拒绝与 V032 回传意图一起提交。真实 Neton HTTP 和三套独立 PostgreSQL 16 验证同一调用的两目标各自领取和回传；扣住 audit 的正当 FAILED 时 ledger 先结算 SUCCEEDED，ledger 凭据不能替 audit 提交。audit 的回执确认丢失后强杀重启，按原回传字节获确认；ledger 只回传一次，两目标回执不同，audit 账目不变，ledger 一次落账。macOS ARM64 debug（SHA-256 `f6a884a6b2214b3f6b0c5fc9973affe0825224e1cea75985726c40a205856406`）多目标、单目标 CALLBACK 和 QUERY 回归通过，已接入 Linux Durable，尚待该 runner 与统一候选验证。

`da9138d` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48132461771/job/147711990264) 日志已确认双目标 CALLBACK 实跑通过；[Linux Core](https://github.com/netonframework/neton/actions/runs/48132461771/job/147711990394) 下载序列化依赖连续遇到 Maven Central 429，不能记为整轮全绿。

`eade86a`（DC-23/DC-30/DC-41 CALLBACK 接收方跨库）：真实 Neton HTTP 和三个独立 PostgreSQL 16 库。发送 worker 自动投递，接收方提交终态后发送端保存回传但丢失确认，强杀接收端再迁移。V032 旧目标拒绝含 V033 分类的批次且不留数据/回执/游标；升级后按原计划激活，目标保留原操作绑定、按原 wire 获确认，重启源拒写，目标账本不执行，再查错操作仍拒绝。相同 macOS ARM64 debug 构建八组 RESULT/CALLBACK 及多目标回归通过，Linux 接收端跨库、CALLBACK 发送端跨库和统一候选待验。

`eade86a` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48138281228/job/147732594969) 已实跑 CALLBACK 接收端跨库；[Linux Core](https://github.com/netonframework/neton/actions/runs/48138281228/job/147732595027) 序列化依赖下载三次返回 Maven Central 429，不能计为整轮通过。

`7530d15`（DC-30/DC-41 CALLBACK 发送方跨库）：真实 Neton HTTP 与三套 PostgreSQL 16。接收方已提交第一条命令回执时扣住响应，源活跃发送租约阻止冻结；推进原排空截止后冻结，迟到回执未使源重新打开或保存终态。目标验证并激活原计划，重发逐字节相同的命令，取得同一回执，原操作提交重试仍返回同一 ID；恢复可信回传后只在目标结算，接收方账目只写一次。相同 macOS ARM64 debug 构建通过双目标、发送端跨库及 QUERY 回归。DC-30 记为本机通过；新场景 Linux、收发联合迁移与其它 DC-41 通用范围、统一候选仍待验。

`7530d15` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48144155562/job/147753461283) 已实跑 CALLBACK 发送端跨库；[Linux Core](https://github.com/netonframework/neton/actions/runs/48144155562/job/147753461128) 解析序列化依赖连续遇 Maven Central 429，Backend 汇总未通过。

`98451d7`（N12-05/DC-30 V036 命令投递追踪）：收件方和跨库前后的发送方使用真实 Neton HTTP 与独立 PostgreSQL 16。CALLBACK 两次网络尝试跨 writer 切换保留同一 trace ID，各有不同 span，原操作父 span 不被新 trace 的幂等重试覆盖；无 baggage/tracestate，原信封、回执、业务结果均不变。macOS ARM64 debug（SHA-256 `3a6e29bd9182cecfbfc8d18681c968477340cd024ea2d5cbbcd0e59c8cbd48e7`）通过双目标、发送端跨库、单目标回传及 QUERY 全套。V036 覆盖发送方命令交接和查证的上下文传递；接收端 RESULT worker 追踪、导出器与统一候选仍待验，新 worker 启动前需应用 V036。

`98451d7` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48150269126/job/147775190690) 中 CALLBACK 跨库追踪实跑通过，但随后 EVENT 跨库回归失败：扩大了测试夹具的 HTTP 追踪安装条件，普通 EVENT 被意外加上 traceparent；整个作业及 Backend 汇总未通过。

`49dfa4a` 将测试夹具安装限定在原扇出追踪场景和明确配置命令对端的场景，不动生产协议和断言。macOS ARM64 debug（SHA-256 `b2f2a970b14584737dcea63ed26cd88af283ad29bc843898eaaab864fdc2d4f8`）使用真实 Neton HTTP/PostgreSQL 16 复跑普通 EVENT 跨库（两个无追踪请求仍不带头）、带追踪 CALLBACK 跨库、双目标 CALLBACK 及 QUERY 传输/重投/排空，全部通过；修复后 Linux 待复验。

`49dfa4a` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48155874470/job/147794934062) 已复验通过，日志实际执行了普通 Outbox 跨库和 CALLBACK 发送方跨库。Linux x64 Core 和公开应用候选构建均耗尽 Maven Central 限流重试，[Backend CI 汇总](https://github.com/netonframework/neton/actions/runs/48155874470) 未通过。

`c3277ca`（N12-05/DC-23/DC-30 V037 接收端 RESULT 追踪）：真实 Neton HTTP、独立 PostgreSQL 16。首次接受的 CALLBACK 在 canonical Inbox 持久保存接收 span；接收方提交后丢失 RESULT 回执，重启并切库后按原结果重投，两次 HTTP 尝试沿用发送方 trace ID、使用不同 span，无 baggage/tracestate，业务仅生效一次。目标缺 V037 时迁移批次没有提交；补迁移后按原计划恢复。macOS ARM64 debug（SHA-256 `a3aaf67d4cc43adcc4d4dfbf9f01efb9eeb6410b51bdcb5f1cc023be47ac67c4`）通过 RESULT、CALLBACK 扇出和 Inbox 迁移回归，含普通 RESULT 不带 traceparent。Linux、导出器端到端及统一候选仍待验，不提升矩阵整行状态。

`c3277ca` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48162010187/job/147816758393) 三次在任务执行前解析 `kotlin-reflect:2.4.21` 时被 Maven Central 429 限流，未运行故障用例；该作业当前无法单独重跑。`0c18da6` 复用上一段同一 macOS 二进制和独立 PostgreSQL 16，把真实 HTTP 测试固定为已知 trace ID：未授权的有效信封返回 401，不留下 Inbox；带另一 trace ID 的发送方同键登记及切库后的接收方重投均未改写原 trace。全部八组 RESULT 用例通过；新提交的 Linux 和统一候选仍待验。

`0c18da6` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48167366961/job/147835738201) 已通过，日志确认 CALLBACK RESULT 追踪在切库和丢回执后实际通过。Linux ARM64 已发布依赖传输构建遇 Maven Central 429，签名候选取消，[Backend CI 汇总](https://github.com/netonframework/neton/actions/runs/48167366961) 未通过；当前令牌无权重跑失败项。

`c5e7972`（N12-05 HTTP 导出关联）：两台真实 Neton HTTP 监听器分别导出两条并发请求的完成事件。每条越过可信跳点后保留同一 trace ID，两端日志保留各自请求 ID；两条请求互不串线，未受信任的来路不能固定 trace，未转发 baggage 或 tracestate。使用已发布依赖的 macOS ARM64 原生测试程序（SHA-256 `281941771236ed7184265fc5513c315be8689a209a6dc61744cb9abe6e8cc38d`）实跑诊断与追踪 6 项通过。此项没有改入站鉴权、增加公开 API 或改变 Durable 账目；Durable 后台 span 导出与统一候选性能不在该用例覆盖内。

`c5e7972` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48172987983) 和 [外部配置工作流](https://github.com/netonframework/neton/actions/runs/48172987846) 均通过，含 Linux Durable、Linux/Windows Core 和签名候选作业。该轮全绿不等同于 1.2.0 最终统一验收。

`c484db0`（N12-05/DC-23/DC-30 RESULT 到路由导出）：真实 Neton HTTP 加独立 PostgreSQL 16，让原发送服务完成 RESULT 入站持久结算并导出路由事件，代理随后丢弃回执。回传服务切库并重启后用同一结果重投；两次导出具有原 trace ID 和各自不同的入站请求 ID，与两次出站 span 不混用。业务只生效一次。macOS ARM64 debug（SHA-256 `a80d4a00772c3c58ed34e34a27752c50eaf1cb6a27d587ee9dc79715a10e4f24`）通过全部 RESULT、CALLBACK 扇出及普通 Outbox 跨库回归。这证明后台持久关联能到达对端既有导出器；本机后台 attempt 的耗时、失败分类，以及新轮次 Linux 与统一性能仍未验收。

`c484db0` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48178415279) 中签名候选及公开应用作业通过；Linux Durable 三次遇 Maven Central 429，没有执行用例，两个 Linux KSP 作业在 clean 构建阶段失败，汇总未通过，当前令牌无权重跑。

`9698c12`（N12-05 后台尝试日志关联）：EVENT、COMMAND 和 RESULT 的已追踪 HTTP 尝试复用 Neton `LogContext`，仅在此次尝试作用域放入 trace/span，不沿用用户身份，不改变传播开关。真实 Neton HTTP 和独立 PostgreSQL 16 实测：RESULT 回执丢失并切库重启后，两次出站日志上下文各自匹配实际网络 span；EVENT 在禁用传播时仍具备本地关联。macOS ARM64 debug（SHA-256 `4d431f7661716cb60471d6994517ecc0eb1ed6037423382fe999ae38b043d06e`）通过 RESULT、EVENT 持久追踪及 CALLBACK 扇出/切库。此增量不证明后台耗时或失败分类已导出，也不替代新轮 Linux 及统一验收。

`9698c12` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48183732323) 全绿，含 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48183732323/job/147893176424) 与签名候选。

`cc55bae`（N12-05/DC-23 RESULT 尝试结束诊断）：默认关闭，可选 Neton Logger 输出单次单调耗时、回执分类和已启用的 trace/span，不输出凭据、请求、响应或业务字段。真实 Neton HTTP 与独立 PostgreSQL 16 确定性实测：扣住回执直到超时、无响应断开、畸形与错配回执都不确认；日志回调抛错仍按原信封重试至人工检查状态。迁移重启后有效回执的日志匹配该次 trace/span，业务仍只生效一次。macOS ARM64 debug（SHA-256 `487b11e4c6e876b0b10685fdcb891367a14bdb7152fb02f9d15409ef8bb7869b`）通过 RESULT 全套和 CALLBACK 扇出/迁移。该日志不代表本地确认提交，不作为恢复证据；外部取消、导出阻塞及统一候选性能不在此轮覆盖内。

`cc55bae` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48188622578/job/147910237875) 实跑通过新的 RESULT 诊断；签名候选也通过。[Backend CI 汇总](https://github.com/netonframework/neton/actions/runs/48188622578) 未通过：PostgreSQL 合约与 ARM64 KSP 遇 Maven Central 429，Linux x64 公开应用的两次 429 重试后仍无法解析 KSP 插件。当前令牌无权重跑失败项。

`dfe69d2`（N12-05/DC-23 RESULT 主动取消）：对端已提交但代理仍扣住回执时，通过有独立鉴权的测试入口取消并等待回传 worker 退出。原请求只记录一次 `CANCELLED`，原租约保留，未误确认或写失败分类；重启后原 RESULT 逐字节重投，唯一有效回执确认，业务只生效一次。macOS ARM64 debug（SHA-256 `884517ac38eed320a176090d456e8d7bb94894b4950996d87c9df03e2dfaa1c2`）实跑真实 Neton HTTP 和独立 PostgreSQL 16，RESULT 全套及 CALLBACK 扇出/迁移通过。本轮只增加夹具和验收，不替代导出阻塞、统一候选与性能门槛。

`dfe69d2` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48193196884/job/147926074706) 日志确认 RESULT 取消和重启原键恢复实跑通过。[Backend CI 汇总](https://github.com/netonframework/neton/actions/runs/48193196884) 未通过：Linux x64 参考应用在链接前解析已发布传输依赖遇 Maven Central 429。

`5dad785`（N12-05 异步日志背压）：发现 DEBUG 日志丢弃时曾在调用方执行告警写入及 flush，现由已有日志 writer 负责。原生测试扣住输出端，填满容量为 1 的真实分发器；下一条 DEBUG 在释放输出端前已返回，释放后 writer 上报丢弃 1 条。macOS ARM64 该套件 3 项通过，Windows 测试源码交叉编译通过，Linux/Windows 实跑新增至 CI。真实 Neton HTTP 与独立 PostgreSQL 16 的 RESULT 全套在重新链接的 macOS ARM64 debug（SHA-256 `5947ddc658b080a91b16e4dc3702bb0b00aa7fbe264889461a0900c0432fcd39`）通过。此轮不改 WARN/ERROR 自身的背压策略，不证明永久阻塞 sink 下的停机期限，也不替代统一验收。

`5dad785` 的 [Linux Core](https://github.com/netonframework/neton/actions/runs/48197890997/job/147942358076) 和 [Windows Core](https://github.com/netonframework/neton/actions/runs/48197890997/job/147942357942) 均实跑饱和日志用例并通过。Linux Durable 与 Linux ARM64 传输作业遇 Maven Central 429，[Backend CI 汇总](https://github.com/netonframework/neton/actions/runs/48197890997) 未通过。

`c6b7774`（N12-05 日志停机期限）：macOS ARM64 原生测试让 writer 取出唯一日志后卡在 sink，关闭在释放 sink 之前按预算返回；释放后 writer 报 `log.flush_timeout` 并关闭 sink。日志契约 4 项通过，Windows 测试交叉编译通过。重新链接的 macOS debug（SHA-256 `cf5bd7add3e8a80e2e2f457fcb40fc73767a885adefa41206a49c604ed6735f0`）上，真实 Neton HTTP/PostgreSQL 16 的 RESULT 取消与切库复跑通过；首次运行的取消场景漏观测到第二条路由导出，随后取消场景连续五次复跑通过，漏观测原因尚未确认。不宣称卡住的 sink 能被强行中断，也不提升统一候选门槛状态。

`c6b7774` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48202397825) 全绿，Linux 和 Windows 均实跑了阻塞 sink 的停机门槛，同时 Linux Durable 和签名候选通过。

`826ff3d`（N12-05/DC-23 RESULT 导出验收）：不再用共享 stdout 的标记行证明路由导出。测试导出器在固定容量快照内记录实际导出的 trace/request ID，只允许独立授权凭据通过测试 HTTP 查询。明确验证未授权为 401、初始为空、第一次恰好一条、重投后恰好两条，且仍核对网络 span 与持久回执。macOS ARM64 debug（SHA-256 `eb615932a488ee1e09326833e414a173e8bc73db89fd0a14eff7f5b6898b82c0`）通过真实 Neton HTTP/PostgreSQL 16 的 RESULT 全套和 CALLBACK 扇出，取消和切库各连续五次通过。此修改排除了路由导出证据对共享文本流的依赖，不声称已复现或证明上次漏观测的根因；未改变生产导出器或统一验收状态。

`826ff3d` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48206550521/job/147971789911) 实跑通过两组 RESULT 导出验收。[Backend CI](https://github.com/netonframework/neton/actions/runs/48206550521) 未全绿：Linux x64 Core 在依赖解析阶段遇 Maven Central 429。

`447c96f`（DC-18 双自动 worker 满额恢复）：使用同一 macOS ARM64 debug、真实 Neton HTTP 和隔离 PostgreSQL 16。普通、补偿、结果后续三类工作各占一槽时，新工作收到 503 且不留键；PostgreSQL 见证两个自动调度循环均抵达选择屏障后同时放行。三槽均按原信封排空，原业务效果和持久回执各一份；先被拒绝的原启动键随后可正常重试，跨实例重复派发不重复落账。完整 DC-18 脚本本机复验通过；不提升通用适配、长时间调度或统一验收状态。

`447c96f` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48210593997/job/147985501682) 实跑通过双自动 worker；签名候选构建时 runner 无法解析 Maven Central 域名，[Backend CI](https://github.com/netonframework/neton/actions/runs/48210593997) 未通过。

`961b339`（DC-18 PostgreSQL 批量准入）：把 Checkout 私有的批量预算判断提取为 Saga 库的 `PostgresRecoveryQueueGate.checkAdmission`，使用持有现有 gate 的同一事务，在读取应用队列用量后检查整个批次。拒绝会报告首个不满足的车道；允许不是独立持久预留，应用仍须在同事务内写入。Checkout 正常投递和前向迁移复用同一入口。macOS ARM64 debug（SHA-256 `224b0b9e9d4b3fae044c7610db9c9da88057773eb551ec4d4d2aa8691bb3b582`）通过容量策略 3 项、真实 Neton HTTP/PostgreSQL 16 的 DC-18 全套和两种前向跨库迁移。该接口不宣称非 PostgreSQL 适配或长时负载门槛已通过。

`961b339` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48214789056) 全绿，包括 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48214789056/job/147999745112) 和签名候选；不替代统一验收。

`f6f685c`（DC-18/DC-40 前向迁移目标容量不足）：真实 Neton HTTP 与独立 PostgreSQL 16，源协调库退休后，目标已有一条普通待发送记录，余下两槽保留给恢复车道。激活返回 503，目标没有 Saga 状态、启动键、激活记录、补偿成员或容量配置提交，且不发送业务；源保持退休。释放测试占位后，用原计划重试并获得稳定激活回执，只由目标派发原信封。复用 `961b339` 的同一 macOS ARM64 debug，正常容量验收和两个前向切换场景均通过；此轮新增的是回归证据，不提升整行或统一候选门槛状态。

`f6f685c` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48218464232/job/148012215821) 实跑通过目标容量不足回归。[Backend CI](https://github.com/netonframework/neton/actions/runs/48218464232) 未全绿：Linux x64 参考发布在链接前下载传输依赖遇 Maven Central 429。

`b05fb53`（DC-23/DC-40 RESULT 积压权威查询）：`InboxAuthorityRead.lookupResultSummary()` 复用原计划的源退休与目标激活证明，并在读取事务内再次验证目标 fence。真实 HTTP 形成 RESULT 积压并丢失回执后，通过独立 PostgreSQL 16 切库验证：未退休、退休未激活、证明缺失和 manifest 错配均返回 `Unknown`，不伪装成零积压；激活后返回目标的一条原待发记录。macOS ARM64 debug（SHA-256 `f61eebd5152d4526d74bbd1d3648a5c45107e775808fa0ed3f0ad627d0906f30`）的 RESULT 全套及 Inbox 迁移通过。该入口只读，不增加投递或恢复状态，也不提升统一验收状态。

`b05fb53` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48222401652/job/148025605214) 实跑通过两种 RESULT 权威汇总场景；签名候选通过，[Backend CI](https://github.com/netonframework/neton/actions/runs/48222401652) 汇总未过，Linux x64 Core 下载序列化依赖遇 Maven Central 429。

`aa6d707`（DC-23/DC-40 已激活目标的读屏障）：真实 Neton HTTP 和独立 PostgreSQL 16 中，丢回执后的 RESULT 随 Inbox 切库。测试事务独占目标 Inbox 门闩，另一个连接仍能读到同一有效激活回执，但单条投递状态与积压汇总都返回 `Unknown`，不回落到源库，也不伪装成零或不存在。放锁后同一查询读回原待发记录。macOS ARM64 debug（SHA-256 `d847a3585fe6e3b8faeef233567b3566ec7ff16f9bb3f20397bb7540ad6f67ef`）通过普通 RESULT 与 CALLBACK 跨库及 Inbox 迁移；此轮不提升统一验收状态。

`aa6d707` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48226070414) 未全绿：Linux Durable 和已发布依赖基线均因 Maven Central 429 失败，Linux 未实跑本增量。

`8d2226d`（DC-21 恢复资源绑定）：封存需提供同一外部预留记录中的 `restored_resource` 和代次。隔离 PostgreSQL 16 上以真实 `pg_dump`/`pg_restore` 与 Neton HTTP 验证，缺失或错配的资源会回滚整个恢复；已封存库的错配重试保持原触发器与代次。正确恢复仍保留原证据，重启对账不重投、不重复生效。复用 `aa6d707` 的同一 macOS ARM64 debug 通过备份恢复全套；资源校验不能辨别同名数据库，离线隔离和外部预留仍是部署前置条件。

`8d2226d` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48229990579/job/148051117163) 实跑通过恢复资源校验。[Backend CI](https://github.com/netonframework/neton/actions/runs/48229990579) 汇总未过，依赖基线与 Linux Core 遇 Maven Central 429。

`ddefb80`（DC-21 封存锁竞争）：在隔离 PostgreSQL 16 的已封存库持有 writer 共享锁，封存事务立即以 SQLSTATE `55P03` 退出，回滚同一事务内的前置标记写入，代次、原触发器和证据不变。复用 `aa6d707` 的同一 macOS ARM64 debug 通过真实备份恢复、Neton HTTP 对账和不重投全套。只保证封存锁申请不等待；不改变归档 SQL 的锁策略，目标仍须离线。

`ddefb80` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48233600979/job/148063181790) 实跑通过 RESULT 权威读屏障，随后在 CALLBACK 扇出等待拒绝结果时失败，未执行到本提交的备份用例。[Backend CI](https://github.com/netonframework/neton/actions/runs/48233600979) 汇总未过。

`fd9f0d5`（DC-30 拒绝结果入队竞争）：RESULT 后台调度短暂持有队列门闩时，入队先走非阻塞快路径，失败后最多等 1 秒（保留已有更短期限）；超时仍回滚，不修改租约或确认规则。真实 Neton HTTP 和独立 PostgreSQL 16 持锁验证：原版不能进入等待并未通过门闩见证；修复后同一拒绝的持久 claim 保持，放锁立即结算原结果，无业务副作用。macOS ARM64 debug（SHA-256 `8ab07bf5d9230ee698ab6be9c489172781102c4304e6eead63007c35173d7a2b`）通过 CALLBACK 扇出、RESULT 全套与备份恢复。已确定一个可复现风险，尚未证明它是原 Linux 超时的唯一原因；新轮 Linux 与统一验收待确认。

`fd9f0d5` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48238177499/job/148078369070) 实跑通过 CALLBACK 拒绝入队与 DC-21 封存锁回归。[Backend CI](https://github.com/netonframework/neton/actions/runs/48238177499) 汇总未过，仅 Linux x64 Core 因下载依赖遇 Maven Central 429 失败。

`2751ed0`（DC-18/DC-23 RESULT 入队超时）：真实 Neton HTTP 和独立 PostgreSQL 16 见证事务等待队列门闩，继续持锁直到 worker 报暂停。持锁期间业务账目为零，Inbox 保持 `RECEIVED`，回传队列和远端结算均为空，同一请求仍返回原 202 回执。放锁后同一回执确认一次，业务只生效一次。复用 `fd9f0d5` 的 macOS ARM64 debug，通过 RESULT 全套并单独复跑本用例。没有放宽门槛或推进整行状态。

`2751ed0` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48241308663) 全绿，含 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48241308663/job/148088777137) 与签名候选；不替代统一验收。

`cdea7f4`（DC-17/DC-24 Async Inbox 决策租约）：成功终态与拒绝终态都必须在持有原 token 且租约仍有效时写入。在真实 PostgreSQL 16 中先执行本地业务 SQL，再由数据库等待原租约自然过期，确认业务写入、终态、RESULT 队列同事务回滚；新 claim 沿原回执恢复，业务只生效一次。macOS ARM64 debug（SHA-256 `1c4e26da867f1c7e77d67accf836ca85b8318585a6e0209567521d2e6b8b4830`）通过 Inbox 迁移、真实 Neton HTTP 的 Async Inbox 和 CALLBACK 扇出。未改变非决策型 Inbox 的锁模型，不提升统一验收状态。

`cdea7f4` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48245563813/job/148103064195) 作业通过；[Backend CI](https://github.com/netonframework/neton/actions/runs/48245563813) 汇总未过，Linux x64 KSP clean 下载 `sqlx4k-postgres:1.18.0` 遇 Maven Central 429。

`19c7784`（DC-17/DC-24 过期时序）：隔离 PostgreSQL 16 分别在业务 SQL 完成后、RESULT 已在事务内插入后等待数据库租约自然过期。两种情况下原回执仍为 `RECEIVED`，账目和待发记录未提交；随后用原回执恢复，业务和待发记录各一份。macOS ARM64 debug（SHA-256 `4428e96cb968cdd8d1279760102323043e45962912988d4939c288cba5c9bba4`）通过 Inbox 迁移、真实 Neton HTTP 的 Async Inbox 与 CALLBACK 扇出。此轮只增加验收，不提升整行或统一验收状态。

`19c7784` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48249471024/job/148115997012) 在下载依赖阶段连续遇 Maven Central 429，没有实跑；[Backend CI](https://github.com/netonframework/neton/actions/runs/48249471024) 汇总未过。

`b85644b`（DC-32/DC-37 定时器最终租约）：最终写入带 token、version 和实时时钟期限校验。真实 Neton HTTP 与隔离 PostgreSQL 16 中，数据库在本地效果写入后拦住事务直到原租约自然过期，旧二进制仍返回 `FIRED`；修复后返回 409，旧效果和状态更新回滚，原 generation 以新 token 只触发一次。macOS ARM64 debug（SHA-256 `35a6912684b53f0b36eaadcf2aa16a78d5603e09bd9918c4b7f078f2bb7a73b3`）通过定时器/管理命令全套及两种前向 Saga 迁移。未提升统一验收状态。

`b85644b` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48253872484/job/148130672677) 实跑通过定时器租约过期回归。[Backend CI](https://github.com/netonframework/neton/actions/runs/48253872484) 汇总未过；发布依赖基线及 Linux x64 传输检查的日志确认 Maven Central 返回 429，另有 Linux x64 参考构建与 KSP 作业失败。

`6652456`（Saga 补偿最终结算）：使用数据库时钟复核 generation、租约和单项/整组迁移排空截止。真实 Neton HTTP 与独立 PostgreSQL 16 见证补偿在远端提交后、回执在本地写入前被 SQL 门闩阻塞，直到租约过期。旧二进制错误返回 `HANDED_OFF`；修复后返回 `FENCED`，本地回执未提交，下一代按原键查询权威结果，只投递一次且只补偿一次。macOS ARM64 debug（SHA-256 `187920b7bce66e90cb5e1e8f2bd85b340ad64bd605d665b4bcae57ed59acc918`）通过三服务 Saga 全套 11 个场景。Linux 和统一验收待确认。

`6652456` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48258986330) 汇总全绿，含签名候选；[Linux Durable 日志](https://github.com/netonframework/neton/actions/runs/48258986330/job/148147733375) 确认最终结算租约回归实跑通过。这不是同一签名候选的 Durable 跨平台和性能验收。

`2a2f7ab`（DC-26/DC-41 整组排空截止）：用真实 Neton HTTP 开启原迁移计划，在 PostgreSQL 队列锁上拦住本地回执写入，见证排空截止已过但补偿租约仍有效。旧二进制错误返回 `HANDED_OFF`；复用 `6652456` 的 macOS ARM64 debug 后旧 worker 返回 `FENCED`，源保留原状态且无回执。原计划冻结、激活并重启后，源拒写，目标凭原键取回原回执，只发送一次、只补偿一次。同一二进制通过三服务 Saga 全套 12 个场景、DC-18 容量预留、DC-21 备份隔离和 N12-05 持久 Outbox 追踪。新用例接入 Linux Durable，尚未在该 runner 确认，不提升整行状态。

`2a2f7ab` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48267786877/job/148177524017) 已实跑通过排空结算、容量预留、备份隔离及原 Outbox 追踪。签名候选作业通过，但 [Backend CI](https://github.com/netonframework/neton/actions/runs/48267786877) 汇总未过：依赖基线和传输依赖日志出现 Maven Central 429，Linux x64 参考构建也失败。

`29b1c41`（N12-05 普通 Outbox 尝试诊断）：默认关闭，可选 logger 只记录单次 HTTP 尝试耗时、分类和已有 trace/span，不记录凭据、请求内容、业务键或回执内容，不把 HTTP 匹配等同于本地结算。真实 Neton HTTP 和独立 PostgreSQL 16 验证 503、匹配/错配回执；logger 抛出异常后仍按原信封重试，错配未确认，业务一次生效。禁用传播的 peer 未收到 trace，但本地仍有诊断。macOS ARM64 debug（SHA-256 `5fa43acff2eeea9b7231eaadc0be9968546c046dbad37a28ea8b7994208245ce`）通过持久追踪、Outbox 自动派发和排空/接管三组。本轮没有实测普通 Outbox 的诊断超时/取消、查证日志或新候选的跨平台性能。

`29b1c41` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48272965578/job/148195291930) 实跑通过普通 Outbox 尝试诊断与 Saga 排空；签名候选通过。[Backend CI](https://github.com/netonframework/neton/actions/runs/48272965578) 汇总未过，发布依赖基线与 Linux ARM64 KSP clean 的保留日志均确认 Maven Central 429，后者在 Kotlin 代码编译前未能解析 `kotlinx-datetime:0.8.0`。

`48fe395`（N12-05/DC-05 普通 Outbox 超时与取消）：真实 Neton HTTP、独立 PostgreSQL 16；接收方提交后扣住回执。第一条由发送期限触发 `TIMEOUT` 后用原信封自动恢复。第二条由独立鉴权的测试入口停止并等待 worker，记录一次 `CANCELLED`，数据库中的原 token、租约、尝试数和空回执不变；重启接管后重投同一信封并确认原回执。两条消息各只生效一次，各次日志都匹配实际网络 span。macOS ARM64 debug（SHA-256 `6d39b787565f34e72db801b8e3a811bf7ec134d308198f30f2c71417a345ab7b`）通过持久追踪、自动派发和迁移排空/接管三组；只改验收夹具与用例，未修改生产代码。新用例 Linux、查证日志和统一发布门槛仍未验收。

`48fe395` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48283145860/job/148230729157) 已实跑通过 Outbox 超时、取消与备份隔离，签名候选作业通过。[Backend CI](https://github.com/netonframework/neton/actions/runs/48283145860) 汇总未过；[Linux x64 Core](https://github.com/netonframework/neton/actions/runs/48283145860/job/148230729187) 多次下载 `kotlinx-serialization-protobuf:1.13.0` 遇 Maven Central 429。

`7034ed4`（N12-05/DC-21 备份查证诊断）：沿用可选 Outbox logger，单独记录只读查询的耗时和回执分类，不携带 trace、凭据、标识或回执原文。真实 Neton HTTP 与独立 PostgreSQL 16 的封存恢复中验证：失权源未查询、缺失/错配不确认、日志回调异常不改变结果；匹配回执在封存条件失效时仍不能写入。两个 worker 随后只结算一次，重启只查证、不重投、不解封，最终业务仅应用一次。macOS ARM64 debug（SHA-256 `8d7ceb5d36fa78e8b1ae0c4d8f007f06f4efc95414f2c6ddd2714fda84d4e04b`）通过备份隔离、Outbox 权威证据/保留与持久追踪三组。新轮 Linux 和统一候选尚未验收。

`7034ed4` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48288482653) 汇总全绿，含签名候选。[Linux Durable](https://github.com/netonframework/neton/actions/runs/48288482653/job/148249378553) 已实跑备份查证诊断和现有容量预留验收，不替代统一签名候选验收。

`9298921`（DC-18 待处理统计锁）：真实 Neton HTTP 和独立 PostgreSQL 16，用独占表锁拦住取得容量门闩后的 COUNT。旧二进制等待超过 6 秒；新版把统计纳入已有每次锁等待最多 2 秒的约束，尊重更短的数据库配置，成功返回后恢复业务 SQL 原设置。表锁未释放时已返回 503 `GATE_BUSY`，启动键和 Saga 行未提交，事务级门闩可再次获取；放锁后原启动键恢复，库存只生效一次。macOS ARM64 debug（SHA-256 `b578f0dc212ef5e3708d6d027c2e44a83a81ec5eaf0ab4840101a8a24256fd06`）通过恢复容量、前向跨库切换与取消排空三组。没有扩充容量模型，不提升整行或统一验收状态，新用例仍待 Linux 实跑。

`9298921` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48293650681/job/148267314008) 实跑通过待处理统计锁回归，签名候选作业通过。[Backend CI](https://github.com/netonframework/neton/actions/runs/48293650681) 汇总未过；依赖基线确认 Maven Central 429，Linux x64 公共应用候选也未通过构建。

`004d5ad`（DC-18 Checkout 取消归还容量）：扣满正常车道后取消尚未尝试的库存命令，保留原信封、取消审计和空回执，仅不再把该命令计入待处理数量；快照激活的入场统计使用相同规则。真实 Neton HTTP 与独立 PostgreSQL 16 验证：旧二进制取消后仍拒绝原被限流的启动键，新版可按原键恢复；重试取消返回原结果，旧命令未发送，新命令只落一次库存。macOS ARM64 debug（SHA-256 `1563f398c97c344705acfb3befeb7cc0555d179dc4cd9e17df97b679c73cadd9`）通过容量、前向迁移、取消排空与成功竞态四组。本轮不释放已尝试但未知的命令，也没有单独验证含该历史行的跨库激活，不提升整行状态。

`004d5ad` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48298749940/job/148285065699) 实跑通过未发送取消归还容量；签名候选作业通过。[Backend CI](https://github.com/netonframework/neton/actions/runs/48298749940) 汇总未过，Linux ARM64 已发布传输作业失败。

`3885376`（DC-18/DC-41 取消历史跨库验收）：真实 Neton HTTP 和独立 PostgreSQL 16。库存已保留但扣款从未发送，取消后源库按原计划退休。目标的普通和结果槽由合成记录占用，只剩一个补偿槽；旧二进制未能提交激活。复用 `004d5ad` 的 macOS ARM64 debug，目标保留原扣款信封、启动键和取消审计并成功激活。放弃读取激活响应并重启后，同计划取回原回执，源保持拒写，扣款零次，目标库存释放一次。前向迁移全套和容量专项通过；仅增加验收，新轮 Linux 与统一门槛仍待确认。

`3885376` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48309055416/job/148321042143) 和签名候选作业通过。[Backend CI](https://github.com/netonframework/neton/actions/runs/48309055416) 汇总未过，Linux ARM64 传输和 Linux x64 KSP 作业失败。

`9ac1776`（DC-18/DC-26）：Checkout 将已由权威结果推进的命令从待执行容量中排除，保留未到的传输回执，不把未知结果当成完成。真实 Neton HTTP 与 PostgreSQL 16 扣住库存回执：结果提交前新启动被拒，结果提交后原键可入场，原传输回执仍为空；旧二进制此时仍拒绝。容量、前向迁移及备份隔离在下述同一二进制复跑通过。

`db24a3c`、`18782b2`（N12-10 通用串行 Saga）：Saga V011 保存版本、稳定执行意图、已接受的结果和补偿状态。应用定义的流程经三个真实 Neton HTTP 进程与独立 PostgreSQL 验证：扣款和退款提交后均丢失回执，协调器重启后按原身份只查询不重发，退款确认后才释放库存；迟到的相同、错配和矛盾结果不改终态。原生 PostgreSQL 专项 4 项、同套模块测试合计 9 项通过。自动化接入 Linux Durable；尚无通用运维恢复、归档、跨库迁移或全局运行时准入，未把本实现扩充成任意并行流程。

`18782b2`（DC-35 多目标状态）：在同一次受限、已授权且验证当前 writer 的 PostgreSQL 读取中观察固定目标的交付状态，不把交接视为业务成功。四项原生 PostgreSQL 场景覆盖权限复核和锁竞争；真实 Neton HTTP 验证两目标处于不同状态、重启后只补缺失回执、作用域隔离、过期隐藏和失权返回 Unknown。迁移后的权威读已在原生 PostgreSQL 专项验证；不能用此读检测绕过计划的底层记录删除。

`18782b2`（DC-18/DC-33/DC-38）：Durable V038 引入外部上传授权关闭协议；未获精确租户/对象/token 的可信闭合证据前不能暂存或回收。最后一个 owner 解绑共享有界清理预算，预算忙或满不移除引用。真实 PostgreSQL 与 MinIO 验证迟到 PUT、凭据轮换后回收、活跃读者不被删除；生产需提供可信存储侧 verifier，不宣称已有通用 S3/IAM 或分片上传适配。应用 V038 后才启用外部授权，并保持与托管迁移域分离。

上述同一 macOS ARM64 debug 二进制 SHA-256 `11f320119229d9477657ab8aa08d793d5a2b1d1aa0ec377c41f4c9bdf545bc13` 用于三进程串行 Saga、HTTP fan-out、恢复容量、前向迁移、封存备份。另以实际 MinIO 启动的原生测试验证 V038。不提升整行或统一候选状态；新轮 Linux、Windows、发布级性能 A/B 尚未验收。

`1dc08f2`（DC-12/DC-31/DC-39 串行 Saga 人工证据恢复）：Saga V012 复用 Durable 管理命令与审计，在同一 PostgreSQL 事务中写入原调用的可信证据引用、预期 revision、回执和推进后的状态。真实 Neton HTTP 与独立 PostgreSQL 16：退款已提交但回执丢失，进入待处置后拒绝非运维调用和过期 revision；授权恢复提交后放弃读取响应并重启，同键查得原回执，并行重试不重复推进，异参冲突。证据和成功审计各一条；退款不重发，后续库存仅释放一次。macOS ARM64 debug（SHA-256 `8c7bf02c6192c383bd4d6ab6c73b5068d85421a611f1cff2553d85f351794982`）通过串行 Saga 自动/人工恢复及 Checkout 取消竞态。本入口不提供无证据重发、强制改写终态或任意恢复；Linux 和同候选统一验收待做。

`61fd425`（DC-12/DC-28 串行 Saga 归档）：V014 记录数据库终态时刻，只有终态且运维保留下限及原操作窗口均过期、无未解决调用时才归档。原输入和发送载荷压缩为摘要，保留启动键、原调用标识、接受的结果和审计。真实 Neton HTTP 与独立 PostgreSQL 16 验证未完成、未鉴权或仍在重放窗口时拒绝；归档提交后丢弃响应并重启，取回原回执，旧启动与重复结果不重启流程。两组通过（自动/人工恢复；macOS ARM64 debug SHA-256 `e643baeca1f6793ac1377ee63e2ba07db87b877dc7cb4feaf984154b32a84d05`）。未清除去重身份、结果或证据；未将单 writer 归档实测等同于跨库或统一候选验收。

`186ea18`（N12-10、DC-18/DC-29/DC-35/DC-40/DC-41）：V013/V014/V015 合并验证。一套 PostgreSQL writer 下各实例共享待执行和 worker 两类容量，保留补偿和查证名额，迁移先停止新领取、保留固定排空期限。跨库复制保留原键、流程版本、调用身份、历史归档和管理证据；目标配额不足时整体回滚，不激活，同一计划可在容量释放后恢复。真实 Neton HTTP 丢弃激活回执并重启，原回执仍可查，退休旧 writer 不写入，目标按原键查已扣款结果、不重扣，退款确认后才释放库存。`SerialSagaAuthorityRead` 以原退休证明核对目标激活，失权、不匹配或未激活返回 Unknown，不用旧库数据兜底。

`d986c34`（DC-39/DC-54）：Outbox 排空/冻结使用精确 PostgreSQL 事务桥，回执查证只从已证明的权威目标返回原审计。两项真实 PostgreSQL 测试通过，验证取消和回滚的原子性、迁移前后原 APPLIED/CONFLICT 回执、同键查证与授权复核。自动派发的排空、迁移、封存基线与多目标观测在本轮复跑。其余 profile 的写入口不能因此视为已统一。

`4c9aae2`（DC-33/DC-38）：V040 为专用 MinIO 租户绑定 owner、对象、token、上传 ID 与存储命名空间。真实 MinIO/PostgreSQL 验证迟到分片、丢回执、完成/中止后回收及对象摘要校验；无积极关闭证据的上传保留隔离，不凭不存在或超时清理。首个经 broker 的 profile 不提供 presigned multipart、通用 IAM 撤销或歧义的自动修复。

本轮同一 macOS ARM64 debug（SHA-256 `bcc863de34d8237d38ce50e51b6829d54b6676e7ab3d5e6008fe082994e9601a`）通过串行 Saga 三组真实 HTTP、12 项真实 PostgreSQL Native 测试，以及 Outbox 排空、迁移、封存、fan-out 和 Checkout 恢复容量。Linux x64 / Windows mingwX64 Native 测试源码可编译，编译不算运行验收；未将这批本机证据折算为同一签名候选或真实发布级 A/B。

`c5b413f`（DC-26）：通用串行 Saga 新增确定性接管回归。暂停旧 transport 返回，在独立测试库内使旧租约失效，新 worker 只按同一调用 ID 查证并推进；旧 worker 随后返回矛盾结果，流程状态、历史及原成功结果均不改变。macOS ARM64 实跑全部 13 项 PostgreSQL Native 测试，并复跑三组真实 Neton HTTP 串行 Saga 场景。新增竞争由可控 transport 验证，不将其计为真实 HTTP 接管专项；统一签名候选仍待验收。

`f8d3654`（DC-26）：新增真实 Neton HTTP 接管专项。代理在 PostgreSQL 退款提交后阻塞旧 HTTP 响应，第二个协调实例在原租约有效时不领取；确定性置旧租约到期后，第二实例只按原调用查证成功，推进到库存释放。放回矛盾旧响应后，原成功及 revision 不变，退款和库存释放各一次。macOS ARM64 通过四组真实 HTTP 场景及 13 项真实 PostgreSQL Native 测试。`c5b413f` 的 Linux Durable、已发布依赖基线和签名候选作业通过；没有用上一提交的候选代替本次统一验收。

集成批次 `d6937dd`（`ce0f1ff`、`e945606`、`7004108`、`189a7c8`、`e51ebb7`）：

- DC-08/DC-18/DC-26：通用 Saga `runWorker` 由宿主启动、取消和等待；调度仍取 PostgreSQL 原 due/lease。真实 HTTP 验证扣款后取消、退款后断进程、重启无手动 tick 自动查证同一调用，终态和审计保持不变。原生用例另验 transport 和诊断失败后仍可查证，取消能退出。
- DC-29/DC-37/DC-49：定时器迁移后以原世代找回已丢的调度回执，持有目标 writer 证明时才写入；证明缺失、错配或锁忙不回退旧库。Saga 激活在校验完整快照后清除旧 worker 租约时刻，保留原键、attempt、due 和历史，迁移后的在途操作仍只能查证。
- DC-33/DC-38：经 broker 的 MinIO janitor 可在重启后清理过期 OPEN 会话；只有实际收到成功 abort 回执才能关闭。实测在 MinIO 成功且 PostgreSQL 未记回执时强杀，未知 ABORTING 保持隔离，同 owner 的有效替代对象仍可读取。不覆盖直传或通用存储策略。
- DC-54：同步与异步 Inbox 共享事务边界，两个真实 PostgreSQL 用例的执行标记纳入 Linux Durable CI，不能因未连数据库而空跑通过。

合并后的 macOS ARM64 fixture（SHA-256 `9342ab137645a93274b6cc35309ff71e859c2f91707d667db26493b353a1e359`）实跑通过五组通用 Saga HTTP、14 项 Saga PostgreSQL Native、两项 Inbox PostgreSQL Native、Inbox 进程故障与迁移、权威定时器、备份隔离、Checkout 恢复容量及 Outbox 追踪；同一源码的 MinIO 专项通过进程强杀与回收。`c5b413f` 的 Backend CI 汇总未通过，Linux 公开应用候选配置阶段 Maven Central 在两次重试后仍限流。本轮 Linux、Windows 与性能 A/B 未在同一签名候选完成。

`c3782b2`（DC-31/DC-35/DC-39）：通用 Saga 增加已知管理回执的权威审计查询，以原退休证明和目标激活记录核对当前 writer，只在同一个事务读取本作用域、原 actor 的审计。真实 HTTP 在目标激活前与退休源均取不到结果，目标激活回执丢失并重启后，只读出原归档冲突回执；无权请求拒绝。真实 PostgreSQL 验证审计原时间不变、错 actor/跨域不返回、伪造证明返回 Unknown、查询期间撤权不交付结果。macOS ARM64 fixture SHA-256 `c8b1205629800195c188f0ee59cb5875375767e6f11f13e53a525d2f8f11a593`，五组 HTTP 与 14 项 Saga PostgreSQL Native 均通过。

`5f5eea5`（DC-42）：定时器业务、worker、权威读取和迁移在加锁前收紧事务的 PostgreSQL SQL 超时，不覆盖部署的更短限制。独立连接保持迁移排他锁，验证 150 ms 外层配置和默认配置均有界退回，原世代、到期时间无变化；嵌套 JOIN 保留较短的锁与语句超时。macOS ARM64 fixture SHA-256 `e53d55d42ba66ea39920dba416cd8dad03a037ce5002e0f6eecf13415a270696`，定时器迁移与控制、真实 HTTP 的备份隔离、恢复容量、Outbox 追踪复跑通过。`d6937dd` 的 Linux Durable 与签名候选作业已通过，但 Linux x64 传输作业失败，不能作为统一验收。

`d4fb4ff`（DC-36）：Durable 管理命令在 READ COMMITTED 的原事务内，拿到新键后及返回提交前复核授权。真实 Neton HTTP/PostgreSQL 锁屏障覆盖首次命令等待键时撤权、业务 SQL 执行后撤权。旧二进制可返回 403 但实际取消了定时器；修复后两个时序都不改定时器、不留回执或审计，恢复授权后同键只提交一次。已提交后才撤权仍仅禁止交付结果，不撤销已提交决定。macOS ARM64 fixture SHA-256 `c924bf7fc6f27d7827b45ecf09ebbcc22bf44635fb0715e2d34c3a2c1ba26725`；同一构建复跑五组通用 Saga HTTP、Outbox 证据、备份隔离、恢复容量及追踪。`5f5eea5` 的 Linux Durable 和签名候选作业通过，Linux x64 KSP 在依赖解析阶段遇 Maven Central 429，发布门槛尚未通过。

`931dade`（DC-33/DC-38）：经 broker 的分片上传新增宿主生命周期 `runCleanup`；分开执行有界中止与回收，失败退避且不重放未知操作。macOS ARM64 使用真实 PostgreSQL、MinIO 强杀旧进程后，自动中止并回收已过期 OPEN 上传；注入单次中止故障，故障行保留 ABORTING，其他对象仍完成回收且有引用的替代对象保留，worker 可取消退出。MinIO 独立查询确认回收的 upload ID 不存在。原生测试二进制 SHA-256 `d0122cdeafc02daa6867a5581e3a2e46f45ebe8abe99cd432934bcff378e96f2`。`d4fb4ff` 的 Linux Durable 作业通过，签名候选及 framework-checks 作业取消，未完成统一验收。

`0ff1a14`（DC-23/DC-42/DC-54）：RESULT 只能从同一 Inbox 终态回调的精确 DbContext、事务、所属协程和原回执入队，复用已持有的 writer gate，不重复获取，也不另开事务。真实 PostgreSQL 验证普通事务、子协程和变造回执被拒，合法业务效果、Inbox 终态与入队一起提交。macOS ARM64 fixture SHA-256 `97ad921a5568f37a8d193dc69fc7d5ffff485531a7eb8aca386536f8f8752e08`：自动 RESULT、失败退避与容量、回执丢失、跨库迁移、持久跨服务追踪、备份隔离及 Checkout 恢复容量复跑通过。`931dade` 的 Linux Durable 与签名候选作业通过，Linux ARM64 传输作业在依赖解析阶段遇 Maven Central 429，统一门槛尚未通过。

`237b25c`（DC-05/DC-26）：真实 Neton HTTP 回执已返回，用独立 PostgreSQL 连接让结算在原租约有效时进入行锁等待，以数据库时钟等到租约过期再解锁。旧二进制误写 `CONFIRMED`（一次尝试）；修复后先获行锁再核对数据库时间，第二次按原信封重投并确认，两端业务记录均一次。macOS ARM64 fixture SHA-256 `c2e159b7ae9a6920ed3d0d52f410d4c8126e3ad9e43f90419c42416a81dba991`，完整 RESULT 专项、跨库 Inbox/CALLBACK、备份隔离、恢复容量和持久追踪复跑通过。`0ff1a14` 的 Linux Durable 和签名候选作业通过；Linux x64 参考发布构建与 ARM64 KSP 在依赖解析遇 Maven Central 429，未算统一验收。

`b709873`（DC-05/DC-17）：通用串行 Saga 的首次发送和后续查证，在领取事务提交后重新读取 writer 状态及原调用的数据库租约和期限，不沿用提交前的相对时长。真实 Neton HTTP 与独立 PostgreSQL 用延迟触发器让领取在提交时跨过租约，验证无首次网络发送；下一尝试只以原 invocationId 查证，404 保持未知且无库存副作用。macOS ARM64 fixture SHA-256 `ca25a7c5316106e5f1e3a0017081d650538b6aa52b9311f8d31721aa46d45421`，六组 Saga HTTP、14 项 Saga PostgreSQL Native、备份隔离、恢复容量和 Outbox 追踪均通过。`237b25c` 的 Linux Durable 和签名候选作业通过，公开应用 Linux x64 在配置阶段遇 Maven Central 429，统一验收未完成。

`c57c173`（DC-41/DC-42/DC-54）：V027 管理型载荷引用通过 `db.transaction(catalog)` 提前登记写入，`attach`/`detach` 复用同会话、同 coroutine 的证明，不持 owner 锁再争取迁移门。真实 Neton HTTP、PostgreSQL 和 MinIO：让引用更新先阻塞在业务 owner 行，排空尝试已被挡住；未准备事务和子协程拒绝，嵌套 JOIN 后外层回滚不留引用。管理型载荷排空、联合激活、备份隔离、恢复容量和 Outbox 追踪同一构建复跑通过，macOS ARM64 fixture SHA-256 `5878d448ad23a59bfa0cad4bc1c8fcacf858292361f1b9cb2789f21e3e246c55`。旧载荷 profile 未改。`b709873` 的 Linux Durable 作业通过；PostgreSQL 与 ARM64 传输作业遇 Maven Central 429，签名候选取消，统一验收未完成。

`e6d0f95`（DC-33/DC-38/DC-54）：真实 PostgreSQL 和 MinIO 验证分片引用只允许原 broker 在准备后的事务内挂接和解绑；未准备事务、不同 broker 的证明和不匹配的 owner、上传令牌或存储命名空间不能修改引用，通用目录也不能绕过。解绑回滚后原引用仍阻止回收，提交后才可回收；复跑在 MinIO 中止成功后强杀、重启仍保留不确定状态的场景。macOS ARM64 原生测试 SHA-256 `9f503be87eaafaa086acd0e85f8408f49e1c498553435985037262c1525d3316`。同源码的 Neton HTTP fixture（SHA-256 `b8d7ef2099368bee5f9142197224fc4a07195d7eeb2a3e96154a78f238148161`）复跑托管排空、普通载荷、备份隔离、Checkout 恢复容量、Outbox 持久追踪五组通过。独立直传、通用跨库迁移及同一签名候选未验收。`c57c173` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48381490167) Linux Durable 作业通过，签名候选取消，汇总未过。

`333c438`（DC-38）：V041 将每个分片的最近成功回执和大小与 PART 结算一起提交。真实 PostgreSQL、MinIO 和第二连接池验证过时 ETag、错分片 ETag、过小的非末尾分片不发出 Complete，原上传保持 OPEN；正确清单完成后仍按原规则校验摘要和回收。强杀后的中止恢复与不重放未知操作继续通过。macOS ARM64 原生测试 SHA-256 `49cd5f9255162831619caaee4dd6964453f74241fd51f97f8c92ef61e27f8015`。V041 不回填旧 OPEN 分片回执，升级时先停旧 worker，未过期的 OPEN 上传可重新上传选定分片或中止；未知操作不能重放。`e6d0f95` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48387367322) Linux Durable 通过，PostgreSQL 和 Linux ARM64 传输作业依赖解析遇 Maven Central 429，签名候选取消，汇总未过。

`94ea3a2`（DC-18）：真实 Neton HTTP 协调实例用回执屏障占住唯一普通 worker 名额，再让已持久化扣款意图到期可领。旧版返回 IDLE；修复后 PostgreSQL 在扣款期间同时记录 NORMAL 和 RESULT，扣款响应丢失后只查原 invocation，支付库始终只有一笔。首个前向步骤仍受普通限额约束，未增加总并发。macOS ARM64 fixture SHA-256 `8e8b3337af2fa54ccc87634a1da81ad9abb45eafa9af6507a64e1a5c9ffc4aa0`，七组串行 Saga HTTP、Checkout 恢复容量、备份隔离、Outbox 追踪通过；Saga Native PostgreSQL 14 项通过（SHA-256 `1b22df094f8b11859b59a25c90d0ded82439f78e21357687ad64821929bed11d`）。`333c438` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48393017805) Linux Durable 与签名候选作业通过，但 Linux x64 参考发布及 ARM64 传输门槛失败，不能计作统一验收。

`06a12e3`（DC-05/DC-30）：真实 Neton HTTP 接收方已持久化原回执，用独立 PostgreSQL 连接让发送端结算在租约尚有效时等待目标行，再用数据库时钟跨过原截止。旧版误写 `HANDED_OFF|1`；修复后先锁定目标及 token，再用独立语句复核租约，第二次重投保留同一信封和回执，最终仅一次业务效果。查询调度收尾复用同样的锁后复核；此故障注入直接覆盖交接。macOS ARM64 fixture SHA-256 `0578891c5f8d20ff9bce0b6c4984a151c68d862d7ea6bf843f9fe5bc29cd9e62`，QUERY、CALLBACK、备份隔离、持久 Outbox 追踪和 Checkout 恢复容量五组通过。`94ea3a2` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48399127739) Linux Durable 和签名候选通过，Linux x64 Core 在依赖解析遇 Maven Central 429，汇总未过。

`36ab37d`（DC-11）：QUERY 自动投递在同一写入事务内，每轮最多更新 32 条耗尽记录，跳过已被其他事务锁定的行。真实 Neton HTTP 和 PostgreSQL 用独立会话锁定耗尽记录，旧版健康命令无法交接；修复后健康命令在旧锁仍持有时已交接，接收端业务只生效一次。解锁后耗尽记录进入 `NEEDS_ATTENTION`，从未发出。macOS ARM64 fixture SHA-256 `0dd48839df04115fc634ad65127cc714e448cc7a092ed50b362289979e5e7a94`，QUERY、CALLBACK、备份隔离、恢复容量和 Outbox 持久追踪五组通过；未替代长断网及偏钟组合验收。`06a12e3` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48404569319) Linux Durable 与签名候选通过，Linux ARM64 传输与 Linux x64 KSP 在解析依赖时遇 Maven Central 429，汇总未过。

`c188300`（DC-21/DC-36）：真实 Neton HTTP 用独立接收端回执对账，PostgreSQL 独立会话持有原投递行，确认请求阻塞后撤权。旧版解锁后返回 APPLIED；修复后返回 FORBIDDEN，不写证据、持久回执或尝试次数，恢复库仍封存。随后两个获授权的实例并发对账只结算一次，重启仍查到原结算，不重投。锁后以有时限的本地授权检查复核，独立网络查证仍在事务外。macOS ARM64 fixture SHA-256 `f01b7dc04a3487d2a59edf32a002763d0954933c746c3904afba1841a491c209`，备份隔离、常规 Outbox 对账与归档、恢复容量和持久投递追踪四组通过。`36ab37d` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48410330648) Linux Durable 和签名候选通过，Linux x64 Core 下载依赖遇 Maven Central 429，汇总未过。

`763ea63`（DC-21/DC-36）：在真实 PostgreSQL 封存库持有 writer 表的冲突锁，确认 Neton HTTP 对账等待后撤权。旧版返回 FORBIDDEN 但仍向原接收端发出查证；修复后在读取完成、发起 HTTP 前复核授权，接收端观察到零次查询，代次和 READY 状态不变。原有结算撤权、并发证据、备份重建与不重投断言保持。macOS ARM64 fixture SHA-256 `0528e5705060b81271f2268f564701d2d46a8c5e1e3d13130bcbb7ba5753415c`，备份隔离、Outbox 对账与归档、恢复容量、持久追踪及串行 Saga HTTP 均通过。

同提交修正 [`c188300` Linux Durable](https://github.com/netonframework/neton/actions/runs/48416089214/job/148704441375) 的 DC-18 测试竞态：两条 Saga 不再被同一条测试 SQL 同时置为立即到期，避免随机 invocationId 决定下一次调度。仍要求原扣款发送一次、只按原键查询一次、账目生效一次。真实 Neton HTTP 与 PostgreSQL 本机专项连续四次通过，并随全套再次通过。旧轮签名候选作业通过；发布依赖及 PostgreSQL 作业另有 Maven Central 429，旧轮不能算统一验收。

`87a0ffa`（DC-21）：恢复后对账在表锁保护下核对完整的 ALWAYS、语句级 BEFORE 写入封存，而不是只核对触发器名称和函数。真实 PostgreSQL 和 Neton HTTP 证实旧版会接受仅覆盖 INSERT 的同名封存并写入证据；修复后，缺少事件及 UPDATE 限制列两种不完整封存均返回 UNKNOWN，不发起对端请求，不改原状态。恢复完整封存后，撤权、并发结算、重启及二次恢复仍通过。macOS ARM64 fixture SHA-256 `1676bf0caa088d3cd55e11e38df97102285bd4c94c64b58300ad62049c2b6637`，备份隔离、恢复容量、持久追踪、历史对账四组通过。`763ea63` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48421598234/job/148724031469) 已通过上轮两项回归；同轮独立 PostgreSQL 门槛遇 Maven Central 429，另有 Linux x64 KSP 与参考发布失败、签名候选取消，汇总未过。

`36ff019`（N12-05/DC-30）：COMMAND HTTP 传输新增默认关闭的逐次诊断，派发和查询分别记录耗时、响应分类，以及存在时的持久 trace 和本次 span；没有凭据、载荷、业务键及回执原文，传输分类不宣称本地结算。真实 Neton HTTP 与 PostgreSQL 验证 QUERY 重启后复用原 trace、尝试 span 独立，传播关闭时对端无 trace 头；错配的终态回执仍不写入，logger 在终态响应处抛异常不影响合法结算。CALLBACK 切库后重投仍关联原 trace，日志 span 与线上一致。macOS ARM64 fixture SHA-256 `b1aeb1b67d41af825001775332a1a1deabb84e6fb3fee6d8bf34dcfc51145d71`，QUERY、CALLBACK、备份隔离、恢复容量和 Outbox 持久追踪五组通过。未对 COMMAND 单独注入超时或取消，也不替代统一候选性能验收。`87a0ffa` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48426576545/job/148741678227) 三次在解析 Kotlin 依赖时遇 Maven Central 429，测试未运行；签名候选作业成功，汇总未过。

`6923f9f`（N12-05/DC-05/DC-30）：真实 Neton HTTP 接收端提交原交接回执，代理保留应答。分别等待真实发送超时、通过受独立凭据保护的测试入口取消并等待 worker；日志准确分类 TIMEOUT 和 CANCELLED。超时后自动重投；取消保持原 token、租约和尝试数，不写成功回执，按 PostgreSQL 原期限到期后重启接管。第二次交接前仍无终态，重投持有原信封和回执、同 trace 不同 span；接收端业务只生效一次。macOS ARM64 fixture SHA-256 `07df79303dad8abe0ca2af3446e5067d2df6121ca49dc94b567169b0ebb96cd9`，QUERY、CALLBACK、备份隔离、Outbox 持久追踪和恢复容量五组通过。`36ff019` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48431958453) 已确认 Linux Durable 与签名候选作业通过，不代表本轮或统一候选验收。

`056515d`（DC-18/DC-54）：PostgreSQL 返回 `53100` 时，Durable 自管 Inbox 与 Outbox 桥在退出事务后抛 `DurableStoragePaused`，由宿主映射暂停响应和脱敏告警。隔离 PostgreSQL 的两个测试关系在有界 Darwin 卷分别触发实际 ENOSPC，日志确认两次 `53100`。接收侧不确认，发送侧为 UNKNOWN；Outbox 的 JOIN 业务、提交键及 Outbox 信封全部回滚。释放空间后，Inbox 原信封及 Outbox 原键均只提交一次，再次提交 Outbox 原键返回同一操作 ID。macOS ARM64 fixture SHA-256 `42a9e6ba3a326ec8a8fd8ba4f516de1ca07b712d40af5c41cf83009ae3d0bd74`，实盘耗尽、事务/回执边界、异步 Inbox、QUERY、备份隔离、持久追踪和恢复容量七组通过。本证据不涵盖 COMMIT 结果不明或其他存储驱动。`6923f9f` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48436174400) Linux Durable（包括 COMMAND 超时与取消）和签名候选通过；Linux x64 Core 和传输依赖遇 Maven Central 429，汇总未过。

`09f92f8`（DC-18/DC-23）：Async Inbox worker 可选非阻塞存储暂停告警；原入口继续报告通用故障。真实 Neton HTTP、独立 PostgreSQL 和有界 Darwin 卷让 RESULT 持久队列写入实际收到 `53100`，不是模拟异常或逻辑配额。告警发生后原 202/RECEIVED 不变，业务账本、回传队列和发送方终态均未提交；腾出空间后不再提交接收请求，同一 worker 原回执只执行业务一次、回传一次并确认。macOS ARM64 fixture SHA-256 `b7bf7a52b9890aac0c5f222d1b99efa01faa7dde029d0051f7527876f295e260`，磁盘故障、异步 Inbox、RESULT 全套、备份隔离、持久追踪、恢复容量六组通过。`056515d` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48441030195) Linux Durable 和签名候选通过，Linux ARM64 传输解析远端依赖遇 Maven Central 429，汇总未过。

`1629392`（DC-18/DC-23）：RESULT 结算保留 `DurableStoragePaused`，不把失败吞成无原因的 UNKNOWN。对真实 Neton HTTP 原调用方的 `nd_remote_result` 表隔离注入实际 ENOSPC，PostgreSQL 日志确认 `53100`。业务端已提交一次，原调用方零条终态、返回暂停 503 且没有确认；释放空间后后台用同一 RESULT 信封结算原回执，业务未重执行。macOS ARM64 fixture SHA-256 `003fd6be28b7eee871ca5df692c27f2503c528b611c48b8b66cc5766903191d7`，实盘耗尽、RESULT、QUERY、备份隔离、持久追踪和恢复容量六组通过。物理耗尽覆盖的是 HTTP push 结算，不代表不同数据库驱动或 QUERY 自动轮询的实盘故障已验证。`09f92f8` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48445226011) 签名候选 通过，Linux Durable 三次在解析 Kotlin 依赖时遇 Maven Central 429，测试未执行，汇总未过。

`4e4b08a`（DC-18/DC-23/DC-30）：QUERY worker 独立报告 `DurableStoragePaused`，保留原入口与退避。真实 Neton HTTP 与有界 Darwin 卷上的 PostgreSQL 验证 `nd_remote_result` 实际收到 `53100`：远端账本已有一次效果，本地无终态，原轮询 token 和租约未清理。释放空间后按数据库原期限恢复，查询至少两次但只发送一次命令，同一回执结算一次。macOS ARM64 fixture SHA-256 `dcd2a84d3a1c7bd937373efd9e9fb265d54ce24dd1f825824d850040e00ae36a`，实盘耗尽、QUERY、CALLBACK、备份隔离、持久追踪与恢复容量六组通过。`1629392` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48449428638) Linux Durable 和签名候选作业通过，Linux ARM64 传输遇 Maven Central 429，统一汇总未过。

`86da0ba`（DC-18/DC-23）：EVENT Outbox 后台 worker 对领取和结算事务单独报告存储暂停。真实 Neton HTTP 和 PostgreSQL 在隔离的有界 Darwin 卷上验证两次 `53100`；触发器只把对应状态迁移的写入送到隔离关系，不注入伪造的 SQLSTATE。领取失败时原消息保持 READY，尝试数仍为零，对端无效果；结算失败时保持原租约和空回执，对端已经提交一次。释放空间后同一 worker 继续，结算场景按原消息重投并保存原持久回执，两种场景业务均只生效一次。macOS ARM64 fixture SHA-256 `952d5d292bf4f45faf940878b6684c68cd756b161eb73016155ce24ed4299ba8`，实盘耗尽、Outbox 自动投递、备份隔离、持久追踪和 Saga 恢复容量五组通过。前一轮 `4e4b08a` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48453389574) Linux Durable、Windows、签名候选及汇总门槛全部通过；该结果不替代当前提交或同一最终候选的统一验收。

`7626760`（DC-18/DC-23）：异步 Inbox 的 RESULT 发件箱在本地领取和确认事务单独报告存储暂停，保留已有的通用失败、耗尽告警及恢复退避。真实 Neton HTTP 和隔离 PostgreSQL 的物理 ENOSPC 分别阻断 `LEASED` 和 `CONFIRMED` 写入。前者保留 PENDING、未领取且调用方无终态；后者保留原租约、调用方已有匹配的持久终态。腾出空间后同一 worker 继续，必要时沿用原信封与回执重投；业务和调用方终态各只提交一次。macOS ARM64 fixture SHA-256 `dd878898aabd97089f194bfa04220bfe587f99c7916097458c405d082729a7e1`，实盘耗尽、RESULT（含跨库恢复）、CALLBACK fanout、备份隔离和 Saga 恢复容量五组通过。前一轮 `86da0ba` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48457479559) 全绿；这不替代最终统一候选验收。

`417640c`（DC-21/DC-30）：真实 PostgreSQL 归档同时包含一条未发送和一条已交接未结算的 QUERY 命令。原库在归档后通过真实 Neton HTTP 将两条命令结算为成功，随后在独立库恢复并同事务封存。两代 worker 启动后均观察到新事务回滚，不是未启动造成的零发送；代理未收到命令或查询，恢复库原信封和派发状态未变，也没有构造终态，原接收方两笔业务保持各一次。复用 `7626760` 同一 macOS ARM64 二进制，通过 QUERY、EVENT 备份和 CALLBACK 三组；本项不声称恢复库可主动对账 QUERY，也不替代 CALLBACK 备份专项。前一轮 `7626760` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48461348998) Linux Durable 在 Maven Central 返回 429 时未进入测试，汇总失败；签名候选通过。当前凭据没有重跑旧作业的权限，本次推送触发原样检查。

`bced047`（DC-21/DC-23）：CALLBACK 在派发前备份，原库随后通过真实 Neton HTTP 和独立 PostgreSQL 提交业务并确认 RESULT。旧备份恢复并原子封存后，两代真实 worker 都运行了派发事务但没有重发；用接收方保存的原 RESULT 和真实凭据重投到恢复库，两代均返回 `503 UNKNOWN`，未写入终态或改变原信封。向原库重投得到匹配确认，业务仍只提交一次。复用 `7626760` 同一 macOS ARM64 二进制，CALLBACK、QUERY 及 EVENT 备份三组通过。前一轮 `417640c` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48465302910) 全绿，且 [Linux Durable 日志](https://github.com/netonframework/neton/actions/runs/48465302910/job/148875671420) 确认 QUERY 备份专项执行；不替代最终统一候选。

`03d02b8`（DC-38）：broker 持久进入 COMPLETING 后、发送实际 MinIO 完成请求前，由测试推进 PostgreSQL 上传截止；MinIO 真正写成对象后，再卡住回执落库。独立连接确认期间不能暂存、附加或回收；匹配回执落库证明上传已终止，但即使提供正确摘要与 owner 也不能暂存或附加过期对象。回收可终结责任，原分片 ID 不能再写。macOS ARM64 测试二进制 SHA-256 `db989b9765a9dc1f183e6eaa2593c48c5a5ff6506efff3f00be49585e8e371bc`；真实 MinIO/PostgreSQL 分片套件（含 SIGKILL 重启）及 EVENT 备份回归通过。不覆盖独立直传适配。前一轮 `bced047` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48468889991) 依赖基线、Linux 传输、Linux Durable 均遇 Maven Central 429，汇总未过；Linux Durable 未执行 CALLBACK 专项。旧作业重跑权限被拒，新推送仍使用原检查。

`2f160d0`（DC-18/DC-54）：载荷引用桥仅在其拥有的最外层事务边界识别物理存储耗尽，不提前裁决 JOIN 结果。隔离 PostgreSQL 在有界 Darwin 卷向真实 `nd_payload_ref` 写入时产生 `53100`：真实 Neton HTTP 返回暂停 503 并告警，对象保持 STAGED、无部分引用，MinIO 原对象仍在。释放空间后同一服务按原对象与 owner 两次重试只保留一条记录，变为 LIVE 并可读取原内容。macOS ARM64 fixture SHA-256 `7f6be182e88256f2702ff6e89f0400966cf467ae851d8f46d2458eea96f2c1f2`，物理耗尽、载荷排空、分片 SIGKILL 恢复与 EVENT 备份四组通过；物理耗尽并未覆盖其他载荷写入入口或驱动。前一轮 `03d02b8` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48472887144/job/148901239047) 已通过并实跑 CALLBACK 备份，签名候选通过；Linux 参考发布构建解析 Maven Central 依赖遇 429，汇总未通过。

`2278bdf`（DC-18/DC-33）：载荷回收标记与删除结算分别分类 PostgreSQL 存储耗尽，不包裹外部 DELETE。真实 Neton HTTP、隔离 PostgreSQL 和 MinIO 实测两次 `53100`：标记失败返回 503、告警，原对象仍在且未进 RETIRING；物理删除后结算失败同样暂停，原行保留 RETIRING 和未完成清理责任，拒绝重新挂接。腾出空间并重启后，支持幂等删除的后台清理按原 key 补完，保留最终墓碑。迁移排空模式仍不重试未结算的 DELETE，不能据此认为该模式已自动恢复。macOS ARM64 fixture SHA-256 `06006638a324e5af06bcf823f29a714cb93e9ec6329e47d24cda10b07d96743a`，物理耗尽、载荷回收/租约/容量和托管排空三组通过。前一轮 `2f160d0` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48476698655) 依赖基线、Linux Core、PostgreSQL、Durable 遇 Maven Central 429，未通过汇总；旧作业重跑权限被拒。

`3fbb234`（DC-18/DC-43）：载荷读取租约的预约、即时获取及消费原预约在各自事务边界分类物理存储耗尽，不提前启动对象 I/O。真实 Neton HTTP、PostgreSQL 与 MinIO 在同一对象上实测预约和消费各一次 `53100`：预约失败无租约，消费失败保留原 token、版本和可用状态；两次均返回暂停 503、告警且未进入 GET。释放空间后仍使用原 token，只成功读取一次并正常释放租约，重复消费被拒绝。macOS ARM64 fixture SHA-256 `34dcc77d963c28ea816e296596b2379c0cba1f1499fbd01ee8fbc4ed4ab18be9`，物理耗尽、载荷回收/租约/容量、托管排空三组通过；不覆盖续期或释放事务的实盘耗尽。前一轮 `2278bdf` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48480493988) 含 Linux Durable、签名候选与汇总全部通过，不替代最终统一候选。

`15064f5`（DC-18/DC-43）：载荷读取续租和释放的 PostgreSQL 事务独立报告存储暂停。真实 Neton HTTP、PostgreSQL 和 MinIO 实测：续租收到 `53100` 时无 GET、无续租记录，正常收尾仍释放原租约；释放收到 `53100` 时已读取但不交付对象内容或成功响应，原 token 已消费不可重放，仍阻止回收。释放空间后依原期限清理租约及同一 MinIO key。macOS ARM64 fixture SHA-256 `8c1b2680d7dbeef38524884756b805593452878cd315964edbc54ac18054b747`，物理耗尽、载荷回收/租约/容量及托管排空三组通过。前一轮 `3fbb234` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48484327156) Linux Durable 通过，Linux 发布参考构建和 Linux 传输失败（传输已确认 Maven Central 429），汇总未过。

`707d759`（DC-18/DC-42/DC-54）：串行 Saga 容量门闩绑定 Neton 当前事务身份和拥有协程，关闭的门闩不能借原事务或下一事务继续改名额。用两个独立 PostgreSQL 连接验证子协程尝试增加/释放待处理名额或扫描 worker 名额都被拒；原名额未变，合法事务仍可同时使用补偿、结果和普通名额。15 个真实 PostgreSQL Native Saga 测试以及真实 Neton HTTP 串行 Saga、Checkout 容量、工作流版本回归通过。macOS ARM64 HTTP fixture SHA-256 `809031f06bbd828d24d27fadd99cd180b9b7668b640801682a9246ee814562ad`，Native 测试 SHA-256 `c6c72f2884beb5fda98e8d13605f8db721c9c44b22da83c3fad9d36c62694970`。前一轮 `15064f5` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48488494519) Linux Durable 通过；Linux KSP clean 在解析 `sqlx4k-postgres:1.18.0` 时遇 Maven Central 429，增量未执行、汇总失败。旧作业重跑权限被拒。

`0dd8b29`（DC-18/DC-54）：串行 Saga 在拥有的本地写事务边界复用 Durable 存储暂停类型，后台暂停与普通故障分别告警。三个真实 Neton HTTP 服务和独立 PostgreSQL 实测两个容量表的物理 `53100`：启动返回 503，启动键、Saga 和名额均无残留；后台领取失败保留原待处理名额，尝试数为零，参与方未执行业务。释放空间后按原键找回同一 Saga，同一 worker 按原调用推进，库存、扣款及反向补偿各只生效一次，两个容量表排空。macOS ARM64 HTTP fixture SHA-256 `1a3efd06149a603ea4003a70ee7dd4ccaa27683c967ddff30e320767b03e05ef`，物理耗尽、真实 HTTP 串行 Saga 与 Checkout 容量回归及 15 个 Native PostgreSQL 测试通过；没有把 Saga 结算写入的实盘耗尽或其他驱动记为通过。前一轮 `707d759` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48492473519) 全绿。

`cdcbaf7`（DC-18/DC-23）：三真实 Neton HTTP 服务与独立 PostgreSQL。参与方成功提交退款后扣住响应，在协调器隔离卷分别让原 RESULT 推送与后台结算实际遇到 `53100`。推送返回 503，后台告警；原退款的尝试、租约与补偿名额不变，协调器无结果、库存未提前释放。释放空间并等待原持久租约到期后，同一 worker 使用逐字节相同信封查询原退款，无再次派发；重复回执返回 DUPLICATE，退款和库存释放各一次。复用 `0dd8b29` 同一 macOS ARM64 HTTP fixture，物理耗尽、串行 Saga HTTP 与 Checkout 容量三组及 15 个 Native PostgreSQL 测试通过。本项不代表其他驱动或最终统一候选通过。前一轮 `0dd8b29` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48496843032) Linux Durable 通过，发布依赖基线和 Linux ARM64 KSP 依赖解析遇 429，Windows Core 未解析到 `kotlinx-serialization-protobuf:1.13.0`，汇总未过。

`2d42fcc`（DC-11/DC-18）：真实 Neton HTTP 和独立 PostgreSQL 以普通、补偿、结果三个持久待处理名额满载，复现过期前向步骤需要新的补偿名额时卡住队首。修复在原事务回滚后最多另开一次短事务，只领取已到期可运行、尚未派发且业务期限未过的任务，释放其待处理名额；无合格任务仍返回 503 CAPACITY，不扩大容量。旧二进制在已有补偿可运行时仍返回 503；新二进制先推进既有退款，再完成过期流程的补偿，原退款只派发一次、只查证一次，两笔库存各释放一次，未选中的普通任务不变。macOS ARM64 fixture SHA-256 `142da9178ec03255bd138bea58bbbeb351898c02fbac7a0f22a5414670398257`，串行 Saga HTTP、Checkout 容量、真实物理耗尽及 15 个 Native PostgreSQL 测试通过。不代表长时发布级压测或其他驱动通过。前一轮 `cdcbaf7` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48501082136) Linux Durable 和 Linux ARM64 传输在 Maven Central 429 时未执行测试，汇总未过。旧作业重跑权限被拒。

`1a3e053`（DC-16）：两个真实 Neton 协调实例使用同一 PostgreSQL，库存与支付各自独立。支付已提交扣款，测试用数据库锁确认取消、真实 RESULT、接管查询及旧 worker 矛盾回复全部排队，分别让取消与回调先提交。取消先胜只启动反向补偿；回调先胜则拒绝旧 revision 的取消，按正常前向处理至已知拒绝后补偿。两种次序只接纳一个扣款结果，原取消回执可查，重复 RESULT 返回 DUPLICATE，扣款、退款和库存释放均只执行一次。复用 `2d42fcc` 同一 macOS ARM64 HTTP fixture，串行 Saga HTTP、Checkout 容量及 15 个 Native PostgreSQL 测试通过。前一轮 `2d42fcc` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48505969006) 已确认 Linux Durable 与签名候选通过；不以单项状态替代最终汇总或统一候选。

`14f8af7`（DC-16/DC-39）：V016 使已认证的矛盾回调由当前权威端给原调用记一个持久标记，通过 Saga 历史读取；不保留冲突正文、不改原结果或业务版本。真实 Neton HTTP 与 PostgreSQL 验证重复冲突不二次写行、旧 worker 与错配回调不写标记、缺 V016 的目标激活全量回滚，补迁移后用原计划接续且标记不丢，归档与重启后仍保留。macOS ARM64 fixture SHA-256 `5a251ba2e580b2c52e1dfaa5358187b88e710e5840186594270d05f51bb796f1`，串行 Saga HTTP（含四方竞态及跨库）、实盘耗尽和 15 个 Native PostgreSQL 测试通过。前一轮 `1a3e053` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48510591948/job/149027535478) 已实际跑通两种四方竞态；Linux Core 和传输依赖解析遇 Maven Central 429，汇总未过。

`87592be`（DC-16）：串行 Saga worker 在结算事务结束后通过宿主 observer 报告被丢弃的非空回复，只输出 `STALE_CLAIM` 或 `FENCED_WRITER`，不包含业务载荷或身份，也不授予旧 worker 持久写权限。真实 Neton HTTP 和 PostgreSQL 验证四方竞态两种次序中，接管查询及过期 worker 各只报告一次，原业务版本及回执不被覆盖；独立 PostgreSQL 迁移用例验证退休源上的迟到回复报告写入方已隔离，即使 observer 抛异常仍不改变结算。macOS ARM64 fixture SHA-256 `f7467aff93cc992714e951d29df561bc1357b5d9ca2b91b84541d34efa3efd87`，串行 Saga HTTP、实盘耗尽和 15 个 Native PostgreSQL 测试通过。前一轮 `14f8af7` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48516046789/job/149046272985) 通过；同轮 PostgreSQL 和 Linux ARM64 传输解析遇 Maven Central 429，Linux KSP 亦未通过，不能计作统一验收。

`271f92c`（DC-21）：串行 Saga 增加 PostgreSQL 离线恢复封存。真实 Neton HTTP 原库在备份后完成扣款与补偿；备份把步骤还原到仍可派发的初始状态。预留目标错误使归档与封存一起回滚；正确目标同事务封存后，原 epoch 和新恢复 epoch 的运行账号均不能发起、领取、补记结果或出具迁移退休证明，HTTP 参与方无额外调用。非所有者账号不能移除封存或禁用触发器，即使绕过运行时校验直接写领取行也被拒绝。macOS ARM64 fixture SHA-256 `14a043850474dba3db94a1fa3316ad65617b4a3fb4b761e65d0ad21737b840a2`，Saga HTTP 专项、15 个 Native PostgreSQL 测试及 EVENT 备份回归通过。不自动解封、不接管别的数据库，不涵盖未执行封存流程的克隆或参与方库恢复。前一轮 `87592be` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48521051648) Linux Durable 通过，Linux Core 在 Maven Central 429 时未执行测试，汇总未过。

`eeffd38`（DC-21）：串行 Saga 恢复改为准备、归档、封存三段同事务。准备段用数据库级有界互斥先核对现有目标代次；封存再核对归档代次和准备事务身份。真实 PostgreSQL 验证，归档代次 2 不能把目标代次 4 退回代次 3，跳过准备的还原回滚，并发恢复立即拒绝；随后代次 5 可用同一归档恢复，原步骤仍封存。真实 Neton HTTP 复验原代次、归档代次与新代次均不发起业务调用，源参与方无重复补偿。复用 `271f92c` macOS ARM64 fixture，Saga HTTP、EVENT 备份和 15 个 Native PostgreSQL 测试通过；仍要求离线恢复及外部代次预留。前一轮 `271f92c` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48526734937) Linux Durable 和签名候选通过；macOS 参考发布作业取消，汇总未过。

`0f6e02b`（DC-21）：Outbox 恢复同样在导入旧归档前核对目标资源和代次，并在同事务完成封存。真实 PostgreSQL 验证封存归档代次 2 不能把已恢复目标代次 11 降到 3，跳过准备、错误资源或目标表被占用均失败，已保存的匹配回执和原封存保留。真实 Neton HTTP 复跑 EVENT、QUERY 和 CALLBACK 三组，恢复库仍不派发；EVENT 已确认回执仍可按原身份查证。复用 `271f92c` 的 macOS ARM64 fixture，仍要求离线目标和独立代次预留。前一轮 `eeffd38` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48531769588) Linux Durable 通过；KSP 和 Linux 传输依赖解析失败（传输确认 Maven Central 429），汇总未过。

`f6a6f2e`（DC-21）：Outbox 恢复准备阶段要求外部预留的目标库名，不从连接串推导。真实 PostgreSQL 验证省略目标库名或误把归档指向资源相同、代次较低的原库，均在导入前拒绝；原库仍可写，原持久回执不变。复用 `271f92c` 的 macOS ARM64 fixture，真实 Neton HTTP 的 EVENT、QUERY 和 CALLBACK 三组通过。还需独立核验连接目标，不声称能识别不同集群中的同名数据库。前一轮 `0f6e02b` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48537035497) Linux Durable 与签名候选通过，记录时汇总未完成。

`f524a91`（DC-18/DC-39）：有界 Outbox 的提交键和恢复审计各用独立配额。真实 Neton HTTP 和 PostgreSQL 在 4096 个提交键满额时拒绝新提交；两个实例竞争第 4096 个恢复名额，只有一个应用，另一命令没有留下键或审计。服务重启后原命令重试和查证都返回原回执，随后在冻结 writer 下生成含 8192 条记录的快照摘要。macOS ARM64 fixture SHA-256 `7f5352f327ee0f8bedbb21f9338c5e93e411ccb6b322afdeeca4f1d24fd4d4a1`，常规跨库复制、Outbox 审计、EVENT fan-out、QUERY 与 CALLBACK 回归通过。未在满额下跑完整目标端导入，也不代表通用存储容量保障。升级前核对既有审计量，不删除旧回执；恢复 writer 和迁移控制器需协调升级。`0f6e02b` 的 Backend CI 最终全绿；`f6a6f2e` 的 [Linux Durable 和签名候选](https://github.com/netonframework/neton/actions/runs/48542193205) 已通过，记录时汇总仍未完成。

`36b2856`（DC-18/DC-39/DC-50）：补验同一 macOS ARM64 fixture 上的满额目标导入。两套独立 PostgreSQL 数据库、真实 Neton HTTP 复制 4096 条提交和 4096 条恢复审计；第 512 批提交后不读取响应即强杀导入进程。重启后提交原批次，返回 PostgreSQL 中的原回执；原计划核验、退休、激活完成，源库不重开，目标按原键返回原管理回执、审计不重复。现有 Linux Durable 工作流会执行该脚本；`f524a91` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48548056600/job/149157368721) 在 Maven Central 429 后未进入测试，签名候选作业通过。`f6a6f2e` 汇总最终失败，Linux Core 和 Published Transport 下载依赖均遇到 429。未替代通用存储验收、跨平台统一候选或发布性能验收。

`83fad1a`（N12-05/DC-05/DC-41）：V017 保存串行 Saga 首次提交的 trace ID 和启动 span，网络传播仍由宿主对可信对端显式开启。三真实 Neton HTTP 服务与独立 PostgreSQL 验证：源派发和目标重启后的原调用查证共用 trace、每次使用不同 span，不传播 baggage 或 tracestate，幂等重试不覆盖原 trace。目标缺 V017 时激活全量回滚，补迁移后按原计划恢复，不改业务信封或重复执行。macOS ARM64 fixture SHA-256 `9604b68a499568fb82d43a8aae49fd3f5482a4c46e0fadd5ed1d0805c088bcc5`，串行 Saga HTTP 全组、15 个 PostgreSQL Native 测试、真实 PostgreSQL 53100 套件及 HTTP ABI 校验通过。`36b2856` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48552780908/job/149173896458) 仍在依赖下载阶段遇到 Maven Central 429，未运行专项；签名候选作业通过，汇总失败。

`2690cca`（DC-21/DC-23 接收端）：真实 PostgreSQL 归档包含已确认同步回执、异步 `RECEIVED` 与待投 `RESULT`。原库在备份后完成原业务；恢复库原子封存，跳过准备会回滚，已封存代次 11 不可降到 3。真实 Neton HTTP 重启接收端后，同步与异步接收及查询都返回 `503 UNKNOWN`，待处理业务与结果原样保留，没有网络回传；直接尝试修改 RESULT 也被数据库拒绝。macOS ARM64 fixture SHA-256 `a05171e54301b3bde54dfab44b0b067627571be7ec527cde92a3fcc7d755bd9f`，新恢复专项、Inbox 崩溃恢复、正常跨库迁移、RESULT 全套均通过。该流程不恢复原权威、不封存任意业务表；旧二进制不可暴露在恢复库上。`83fad1a` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48559048106) ABI 与签名候选通过，Linux Durable 和独立 PostgreSQL 作业因 Maven Central 429 未执行专项，汇总失败。

`e8d0873`（DC-21/DC-48）：Inbox 封存后，通用迁移控制入口拒绝权威凭证的读取和重放，并为底层控制表加写封存。真实 PostgreSQL 跨库迁移后分别备份已退休源和已激活目标；原库的真实 Neton HTTP 仍返回原凭证，两份封存恢复库返回 409，原凭证只留在历史记录，直接 SQL 修改也被拒。macOS ARM64 fixture SHA-256 `78116fac984c250e8fddd0fd659f7e0718e522949165d2c0a65c760685b39f79`，Inbox 恢复、跨库、分组迁移和批次原子性通过。`2690cca` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48564674611/job/149216063754) 已实际通过 Inbox 恢复、满额 Outbox 迁移及 Saga 追踪；Linux x64 Core 和 KSP 失败，签名候选取消，汇总未通过。

`2e3d83f`（DC-21/DC-48）：Outbox 也识别封存标记并拒绝发布迁移权威凭证，恢复步骤对迁移控制表加写封存。两个独立 PostgreSQL 的退休源和激活目标分别做真实归档与恢复；原库的真实 Neton HTTP 按原计划返回原凭证，恢复库拒绝读取和重放，保留原凭证供维护查询，直接 SQL 修改被拒。独立接收端的匹配交接回执仍可对账。macOS ARM64 fixture SHA-256 `81c33c7ee2382c6dbf76985a860472b982f6ffdf78fa5eae65d7ef2b964b32a8`，Outbox 跨库和 EVENT、QUERY、CALLBACK 备份回归、Inbox 与分组迁移均通过。`e8d0873` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48570648230/job/149237421831) 已实际执行并通过 Inbox 凭证隔离；签名候选取消，汇总未通过。

`3b0255d`（DC-18/DC-23）：内置 PostgreSQL CALLBACK 在首次 canonical Inbox 接收事务预留未来 RESULT 名额。真实 Neton HTTP 与独立 PostgreSQL 已验 256 条未确认满额、4096 条保留满额，以及 255 条未确认加一条待处理 canonical 收件记录：新请求返回 503，未留下收件键或执行业务。释放名额后按原信封恢复，业务与持久终态各一次；重启后原键即使在 RESULT 闸门被持有时也返回原回执。macOS ARM64 fixture SHA-256 `5b052628d11b56e20914d1245235089da94388971528dbe087625dcc1100754e`，RESULT 全套及待处理名额专项通过。此保障限专用 CALLBACK scope，不替代通用存储治理。`2e3d83f` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48576192328/job/149257227692) 实跑通过 Outbox 凭证隔离；Linux ARM64 传输作业失败，签名候选取消，汇总未过。

`0c9ad21`（DC-05/DC-23）：真实 Neton HTTP 对端已持久化 RESULT，独立 PostgreSQL 行锁令匹配 ACK 的本地结算跨过发送截止。旧构建写成 `CONFIRMED`；修复后租约不超过发送截止，锁后拒绝旧 ACK，原记录标记 `NEEDS_ATTENTION/DEADLINE_ELAPSED`，不重发，业务和对端终态仍各一次。`3b0255d` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48583503055/job/149283417740) 实际失败在旧 CALLBACK 测试：闸门挡住了新接收，而非拒绝结算。测试改用独立数据库见证，待初次接收及领取已提交后才制造原闸门竞争，保留业务回滚、失败回传与精确重投断言。macOS ARM64 fixture SHA-256 `35a45b4d40de24d5d0e9b1fcf43bb3d2db9354b55add569a59e1aa5e93dd69f7`，RESULT、CALLBACK fan-out、Inbox 迁移和真实 PostgreSQL 53100 套件通过；修订后 Linux 待实跑。

`b13a0c7`（DC-05/DC-30）：真实 Neton HTTP 和独立 PostgreSQL：接收方已提交 QUERY 命令的原 202 回执，发送方行锁让匹配 ACK 的结算跨过接收截止。旧构建仍记为 `HANDED_OFF`；修复后派发租约不越过截止，锁后拒绝旧 ACK，记录 `NEEDS_ATTENTION/DEADLINE_ELAPSED`，不重发或自动查询，已接受的原接收端业务只生效一次且仍可按原键查证。macOS ARM64 fixture SHA-256 `3dbcdf593addce277fa38f871fb69290cf83c819fe32fb2f57a4106e5b7d5cce`，QUERY、CALLBACK fan-out、RESULT 全套通过。`0c9ad21` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48588786678/job/149302570432) 确认实跑通过 RESULT 截止和 CALLBACK 闸门回归，签名候选取消，汇总未过。

`80bc440`（DC-05/DC-17）：真实 Neton HTTP 接收方独立提交 EVENT 后释放匹配 ACK，独立 PostgreSQL 行锁将发送端结算挡至接收期限结束，但未触发行锁超时。旧构建写成 `HANDED_OFF`；新租约不跨接收期限，旧 ACK 不确认，原记录进入 `QUARANTINED`。在保留期内经独立接收端查到原交接回执才结算，重复对账返回 `ALREADY_APPLIED`，没有重发，账本仅变化一次。macOS ARM64 fixture SHA-256 `b529ef79978e3b0684adac7db000ffaad3e471a43ca950a777a34c451408c4b5`，Outbox 证据、满额迁移、排空、自动投递和 fan-out 回归通过。`b13a0c7` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48594803980/job/149324328752) 实跑通过 COMMAND 交接截止；KSP 作业失败、签名候选取消，汇总未过。

`4929663`（DC-05/DC-41）：QUERY 查证租约和下次轮询不越过保留期限；冻结只等待仍可合法收尾的派发或查证。真实 Neton HTTP 和独立 PostgreSQL 中，旧构建将查证租约和轮询写到保留期之后；修复后，扣住原终态响应时，保留期内冻结拒绝，到期后源库冻结，迟到响应不会写入源库，没有重发或重复业务。macOS ARM64 fixture SHA-256 `31221c3a97109ae2bb5af73d7e97cb989dfab0c1e862e3ec418267ea743ebee7`，QUERY、Outbox 排空和 CALLBACK fan-out 全套通过。`80bc440` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48600719629) 全绿，Linux Durable 日志确认实跑 EVENT 截止及独立对账；不替代 1.2.0 统一签名候选验收。

`b34331b`（DC-18/DC-38）：普通管理型载荷预留、PUT 领取和结算统一暴露 `DurableStoragePaused`。真实 Neton HTTP、独立 PostgreSQL 和 MinIO，三个阶段分别将实际写入导到有界卷内不同关系，数据库日志核对各自的 `53100`。预留失败不留键，领取失败无对象、原键仍可继续；结算失败时对象已持久化而原键停在 `IN_FLIGHT`，释放空间后拒绝重传和暂存，不把未知结果当成回滚。macOS ARM64 fixture SHA-256 `5293cf895cd1fa85a3b54ef840b2ea19332ffc259b5dae6f0a55514f4b46c3c6`，实盘耗尽全套、载荷恢复及外部上传关闭回归通过；不声明独立直传或分片上传的实盘故障验收。`4929663` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48605710872/job/149363923945) 因 Maven Central 429 未进入测试，签名候选取消，汇总未过。

`30dc0ad`（DC-18/DC-38）：真实 Neton HTTP、PostgreSQL 和 MinIO 分别验证分片预留、创建回执、分片领取和分片回执四处物理耗尽。每处校验对应关系的 PostgreSQL `53100`、HTTP 503 和暂停告警；预留及领取失败均未调用相应对象存储操作，MinIO 成功而回执无法写入时保留 `CREATING` 或 `PART`。释放空间并重启后，原分片不能重传或终止，MinIO 中的分片无变化。macOS ARM64 fixture SHA-256 `6246d1ea10b5e8811bec8a79ad567f87fb967e6d101b42594c7898b1e273404c`，实盘耗尽全套通过；分片 owner 与 abort 回执丢失的 MinIO 专项也通过。不声明直接上传或完成和终止阶段的实盘故障已验。`b34331b` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48612344963) Linux Durable 和签名候选已过；Linux KSP 增量与签名仓库应用入口均遇 Maven Central 429，汇总未过，旧作业重跑权限被拒。

`872b047`（DC-18/DC-38）：继续用真实 Neton HTTP、独立 PostgreSQL 和 MinIO 验证完成及终止的领取、回执共四处物理耗尽。每处均实测 PostgreSQL `53100`、HTTP 503 和暂停告警；领取失败保留 `OPEN` 且远端上传未改，回执失败保留 `COMPLETING` 或 `ABORTING`，远端已完成或终止。释放空间、推进到期并重启后，原操作不重放，未决对象不被回收；同批健康到期会话正常终止和回收，完成的未决对象仍可从 MinIO 读回原始字节。macOS ARM64 fixture SHA-256 `eb7cbeac2abb8665b459358e9581514453c00ed81396a388ff31839254ea2431`，实盘耗尽全套通过。直接上传适配及分片跨库迁移仍未据此验收。`30dc0ad` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48617921601) Linux Durable、签名候选及 Linux/Windows 签名仓库应用入口通过；汇总作业已取消，不计全绿。

`2362d10`（DC-18/DC-38）：真实 Neton HTTP、PostgreSQL 和 MinIO 验证外部单次 PUT 的预留、授权领取和关闭落库分别遇到物理耗尽。对应关系均实测 `53100`、HTTP 503 和暂停告警。领取失败保留原预留且不返回领取成功；到期后的实际 PUT 在旧凭据撤销前不能回收。夹具宿主通过独立 MinIO 轮换与探针取得可信关闭证据；关闭落库失败仍保持 `EXTERNAL_CLAIMED` 和对象，重启后只按原 token 结算一次，之后才能回收。macOS ARM64 fixture SHA-256 `73234fd2f8bf9a4d2ecf0c72e06053eca01c3e3d9081b7ab2373605ea9c267f2`，实盘耗尽全套通过。这不是通用直传授权/撤销适配或分片跨库迁移。`872b047` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48623693119) Linux Durable 和签名候选已过；PostgreSQL 合同和 Linux Reference release 依赖下载均遇 Maven Central 429，汇总取消，当前凭据无权重跑。

`f918af9`（DC-18/DC-33/DC-38/DC-54）：V042 为外部单次 PUT 增加显式 owner 绑定，旧记录不回填。真实 PostgreSQL 和 MinIO 验证错 owner、错租户、错 token 和旧接口不能越过绑定；挂接在 `db.transaction(catalog)` 中复用事务桥，裸事务拒绝、嵌套 JOIN 可用，外层回滚后不能预约读取。真实 Neton HTTP 用绑定后的路径复跑物理耗尽全套，释放空间后原令牌结算和回收仍各一次；macOS ARM64 fixture SHA-256 `b709918f54646716dc39bd1bdedfbf17aa99e4ff11e2dadbfe8aa4af05e26270`。部署须先停止旧写入者；不代表通用直传授权适配或跨库迁移已完成。`2362d10` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48629637089) 签名候选通过；Linux Durable 和已发布传输作业在依赖下载时遇 Maven Central 429，整体失败，重跑权限被拒。

`6ad04f9`（DC-38/DC-41）：V043 让外部单次 PUT 和 broker 分片预留与同租户托管排空竞争同一把 PostgreSQL 事务锁。两个真实 Neton 进程及 MinIO 验证两种顺序：外部预留尚未提交、已提交及到期但未回收时排空均拒绝；排空锁已取得但尚未提交、或已经提交且外部服务重启时，两类预留均明确暂停，不留新记录或新的 MinIO 分片会话。macOS ARM64 fixture SHA-256 `b10399df2ca9603956806e352fec27f34f0a3f2f86951c114f83740f38a9c0c2`，托管排空与联合迁移套件通过。互斥不等于跨库迁移或存储静止证明。`f918af9` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48635973426) Linux Durable 和签名候选通过；Linux ARM64 KSP 遇 Maven Central 429，Windows Reference 第二轮健康探测超时，整体失败，旧作业重跑权限被拒。

`5cec659`（DC-18/DC-41）：真实 Neton HTTP、两个独立 PostgreSQL 数据库和 MinIO，在源排空控制行、源封存证明写入分别制造物理满盘，核对对应 PostgreSQL 关系的 `53100`、HTTP 503 和脱敏告警。排空开始失败不留控制行；封存失败保留源退休与原截止，目标仍冻结，不查询外部隔离证据。腾出空间、重启后按原计划封存，且仍须验证旧 MinIO 凭据确已失效才可激活，重复调用返回同一激活回执。macOS ARM64 fixture SHA-256 `ab6c80be28965562facc637d4eb69654c42e02ab1e53ce02b1ca6b4b8bde0860`，满盘和载荷排空回归全套通过。未验证外部直传或分片跨库迁移。`6ad04f9` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48641761450) Linux Durable 在 Maven Central 429 时未运行，签名候选取消，汇总失败；旧作业重跑权限被拒。

`f496fb6`（DC-18/DC-48/DC-52）：受控制的迁移事务统一报告物理满盘暂停。真实 Neton HTTP、独立来源和目标 PostgreSQL 数据库、MinIO，在两个不同目标关系分别实测激活回执写入与回执之后的开放状态更新发生 `53100`。两次均返回 503 并告警，业务写入、目标回执和开放状态均未提交，源库保持退休、封存不变。释放空间并重启后按原计划只激活一次；重启重查返回原回执。macOS ARM64 fixture SHA-256 `4b7cb07c49b2efc43e1fcab048ca83b196edc0b2396af15c175e303fab361db1`，满盘、迁移批次与外部载荷复制回归通过。不是分片/直传跨库迁移验收。`5cec659` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48647185672) Linux Durable 与签名候选成功；Linux 签名仓库应用构建被 Maven Central 429 阻断，汇总作业取消，旧作业重跑权限被拒。

`2f9524e`（DC-21/DC-44/DC-53）：真实 Neton HTTP、独立 PostgreSQL 和两套 MinIO。带读取令牌的普通复制重试也先查原目标，源对象已经删除且两条读路径被阻塞时仍返回原回执和绑定，未另建尝试；错 owner 和不匹配的旧游标不能开始复制。使用真实 `pg_dump`/`pg_restore` 与同事务隔离脚本恢复目标副本：副本保有原批次却拒绝查证及普通复制，原目标仍可按原键查回。macOS ARM64 fixture SHA-256 `a36a44b451b233a9d5e0d4159c2fa7d8dc52ff2d39fd5c9ee00448ed627e4f51`，外部载荷复制、失权接管、进程中断及联合迁移回归通过；不是直传/分片整体跨库迁移。`f496fb6` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48653026323) Linux Durable 和签名候选成功，Linux Reference 与 ARM64 传输依赖下载遇 Maven Central 429，重跑权限被拒。

`4572b02`（DC-18/DC-51）：跨库复制在申请源读取租约前先落库预留目标清理名额。真实 Neton HTTP、独立 PostgreSQL 和两套 MinIO 验证 100 个名额满时不进入被锁住的源读取路径，也不留读取租约；显式调用回收入口释放一个到期名额后，原批次占住最后一个槽，另一批返回 503，原批次随后只提交一次并返回原回执。源 owner 或哈希校验失败时，不留下未发出的 PUT 预留。macOS ARM64 fixture SHA-256 `622c18dbfbe65e14a6d7189ece9c9747b10bcb87ef5c619f1936d01028abeb74`，外部载荷复制、备份隔离和联合迁移回归通过；不替代全局恢复调度和直传/分片跨库验收。`2f9524e` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48658214395) 签名候选通过，Linux Durable 和 KSP 增量均在 Maven Central 429 时未进入测试，重跑权限被拒。

`414b58f`（DC-21/DC-33/DC-51）：真实 Neton HTTP、PostgreSQL 和 MinIO。用数据库锁暂停目标绑定事务，执行真实 `pg_dump` 拿到仍为 `STAGED` 的旧快照；原事务提交后同一物理对象在原目标为 `LIVE`。用生产 Inbox 隔离脚本原子恢复旧快照，恢复库连到同一 MinIO 并令旧记录到期，批量与按键清理均不删除、不改旧记录，原目标的对象、引用和原回执仍可查。macOS ARM64 fixture SHA-256 `7657ffaede161f49c501477e8de0a5a782af146dc0530a985dfc314e06bfe6c0`，外部载荷复制、常规清理和排空回归通过。未声明旧程序的直接对象存储权限也被数据库撤销。`4572b02` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48663611145) Linux Durable 通过，Linux Reference 和传输构建被 Maven Central 429 阻断，签名候选取消、汇总未过，重跑权限被拒。

`441432b`（DC-21/DC-38）：真实 Neton HTTP、PostgreSQL 和同一 MinIO 上，使用 `pg_dump`/`pg_restore` 和 Inbox 隔离脚本恢复带有效上传句柄的旧库。隔离副本拒绝新预留、原托管 PUT、直传领取及分片写入/完成/手动终止；推进到期并重启后，分片回收也不会终止原上传。独立 MinIO 查询确认上传 ID、分片 ETag 和对象均未被副本改写；原库仍可按原句柄领取、写入和完成，读取原字节一致。macOS ARM64 fixture SHA-256 `333fcd40844f60a96dc75395648584e3de8c1cafb4c326912ce1114eca0588e6`，载荷迁移与满盘回归全套通过。不声明外发凭据已撤销或直传/分片整体跨库迁移已验。`414b58f` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48668585138) 签名候选通过，Linux Durable 在 Maven Central 429 时未进入测试，整体失败，旧作业重跑权限被拒。

`4fbadde`（DC-21/DC-35/DC-43）：真实 Neton HTTP、PostgreSQL 与共享 MinIO。备份含有效 owner 引用和已预约的原读取令牌，备份后在原库解除引用，再用真实 `pg_restore` 和 Inbox 隔离脚本恢复。隔离副本在读取与续租路径被锁住时仍拒绝普通读取、续租型读取、新预约、旧令牌领取及引用变更；令牌版本和可用性不变，无 GET。原库按当前授权拒绝读取，重新合法挂接后按原键返回原字节。macOS ARM64 fixture SHA-256 `31d7f145d0ce5dd530fd671cc43618693fb817193264d51998889a8d0e32cdfa`，恢复隔离、常规载荷及排空回归通过。`441432b` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48673646513) Linux Durable 和签名候选通过，记录时 Windows/macOS 应用验收尚未结束，不计汇总通过。

`1c5a72e`（DC-18/DC-50/DC-53）：真实 Neton HTTP、独立 PostgreSQL 和 MinIO，在对象绑定与最终 manifest 推进两个不同目标关系分别实测 `53100`、HTTP 503 和暂停告警。源对象与已写入的不同目标尝试对象仍在；失败时批次回执、业务行、引用、游标和 manifest 均未提交。腾出空间重启后按同一逻辑批次只推进一次，重试返回原回执，清理只删除两份失败尝试。复制入口在同一次请求内复用预查和提交的逻辑摘要。macOS ARM64 fixture SHA-256 `7aaf61e6fa114e1d158b1a259f798aba91fdd20229c4bc01e2bf8ec76b3a4a67`，物理满盘全套及外部载荷恢复通过。`441432b` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48673646513) 最终全绿；`4fbadde` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48677990061) Linux Durable 与签名候选通过，PostgreSQL 合同和 ARM64 KSP 被 Maven Central 429 阻断，重跑权限被拒。均不替代 1.2.0 的统一签名候选验收。

`e92f864`（N12-05/N12-10，DC-06/DC-16/DC-17）：通用串行 Saga 的 Neton HTTP 传输从三服务夹具提到框架。固定派发与查询端点，匹配协议版本、调用身份、参与方、操作和结果 schema，完整回执有 64 KiB 上限。真实 Neton HTTP 和 PostgreSQL 验证：扣款已经提交时返回其他调用的成功回执，协调器不结算、不重发，重启后只查询原键；补偿、接管、取消竞态和迁移后的持久 trace 回归通过。macOS ARM64 fixture SHA-256 `9108e059abb6ed51152b9e834718e4f6d6e9d10323193ed310419597ef74a93e`，串行 Saga HTTP、15 个 Native PostgreSQL 测试和实盘耗尽全套通过。`1c5a72e` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48682729009) 最终全绿；不替代统一签名候选验收。

`0e1db96`（N12-05/N12-10）：串行 Saga HTTP 新增默认关闭的逐次诊断。真实三服务和 PostgreSQL 在扣款回执错配、跨库接管、重启查证时验证：派发与查询日志分别记录结果和耗时，日志 span 与线上逐一匹配，重启沿用原 trace，字段白名单无凭据、载荷或业务键。logger 在匹配回执时抛错仍能完成原结算。macOS ARM64 fixture SHA-256 `3567660ad919d499f5774f30ddeba2775a2e39c5f16761d5d853f438876b4a4f`，串行 Saga HTTP、15 个 Native PostgreSQL 测试和 Checkout 恢复容量回归通过；未单独注入 Saga HTTP 超时或取消来验证对应诊断分类。`e92f864` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48687244748) Linux Durable 与签名候选通过，Linux Core 遇 Maven Central 429，汇总失败，旧作业重跑权限被拒。

`547df3c`（N12-05/N12-10，DC-05）：三套真实 Neton 服务及独立 PostgreSQL 在扣款真实提交后扣住 HTTP 回执，分别触发协调器调用期限和自动 worker 取消。日志区分 `TIMEOUT`、`CANCELLED`；取消保留原调用及租约，重启后租约到期前不领取，到期后只查询原调用。两个场景的查询均使用原 trace、新 span，日志与线上 span 一致；原扣款仅生效一次，结算后无残留 worker 名额。macOS ARM64 fixture SHA-256 `ffa9e8d6e9e0add9ad8f542c8f0a54f002648a6dcf858c0b3f870b8309c5e049`，串行 Saga HTTP 全套和 15 个 Native PostgreSQL 测试通过。`0e1db96` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48691340749) Durable HTTP 合同与签名候选通过，Linux Reference 依赖下载遇 Maven Central 429，汇总未过，重跑权限被拒。本轮不替代统一签名候选验收。

`72289f5`（N12-05/N12-10，DC-05）：Saga 逐次诊断也将 Neton HTTP 客户端自身的类型化超时记为 `TIMEOUT`，不再归为无有效回执；持久结算行为不变。真实三服务与独立 PostgreSQL 验证扣款先提交、回执被扣住，HTTP 客户端在 Saga 租约到期前超时；重启沿原 trace 只查询原调用一次，不重复扣款。macOS ARM64 fixture SHA-256 `60285b76cdc3add699fd4646e087b8da7af42d1db840a978e02ea1bf7bf72c2d`，串行 Saga HTTP 全套、15 个 Native PostgreSQL 测试及 DC-01/DC-03 回归通过。`547df3c` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48695333375) Linux Durable 实跑调用期限与 worker 取消并通过，签名候选和 Windows 公开应用通过；Linux 公开应用候选在 Maven Central 限流重试后失败，汇总未通过，重跑权限被拒。不替代统一签名候选验收。

`08fb913`（N12-05/DC-23）：RESULT 后台投递将 Neton HTTP 客户端超时记为 `TIMEOUT`，与连接断开产生的 `NO_VALID_RESPONSE` 区分；不改变确认逻辑。真实 Neton HTTP 与独立 PostgreSQL 扣住已提交后的 ACK，分别用 worker 期限和更短的 HTTP 客户端期限验证两条路径。客户端超时、断开及错回执均未确认，只重投字节相同的原 RESULT；持久重试耗尽后进入人工处置，远端结果和业务只写一次。macOS ARM64 fixture SHA-256 `16ef6c08cf02385584c7f696ae5a1cf6f417e6be7a6838f0671f7730b125`，RESULT 全套含恢复容量、跨库接续和持久 trace 通过。`72289f5` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48699216514) Linux Durable 实跑了 Saga 客户端超时，签名候选及 Windows 公开应用通过；Linux ARM64 KSP 与 Linux x64 已发布传输均有 Maven Central 429 证据，汇总失败，重跑权限被拒。统一候选仍未验收。

`c538216`（N12-05/DC-05/DC-30）：EVENT 和 QUERY COMMAND 的 Neton HTTP 客户端超时均记为 `TIMEOUT`，不改变结算。真实 Neton 和独立 PostgreSQL 分别在接收端提交后扣住原回执，较短客户端期限先触发；两种入口只重投原信封，沿用 trace、换用新 span，只有匹配的原回执才确认，业务各生效一次。macOS ARM64 fixture SHA-256 `53209119e47afe25b341e0e9e0424376b01c3ae5df5fddbb61c417964e17ba99`，Outbox trace、QUERY COMMAND 及 CALLBACK fan-out 全套通过，含 DC-21 恢复隔离回归。`08fb913` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48703029312) 签名候选通过；Linux Durable 在依赖下载遇 Maven Central 429，未进入测试；Linux 公开应用候选同样被限流，汇总失败且无权重跑。统一候选仍未验收。

`2914802`（DC-18/DC-30）：真实 Neton HTTP 和独立 PostgreSQL 在 QUERY COMMAND 领取与收到匹配回执后的本地交接两处分别实测有界表空间 `53100` 和后台暂停告警。领取失败未发送；交接落库失败保留原租约，无交接确认或终态。腾出空间并重启后，同一提交键返回原操作，恢复只用原信封，终态匹配原回执，业务只生效一次。沿用 `c538216` 的 macOS ARM64 fixture（SHA-256 `53209119e47afe25b341e0e9e0424376b01c3ae5df5fddbb61c417964e17ba99`），物理满盘全套通过。`c538216` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48706737819) Linux Durable 实跑并通过 EVENT 和 QUERY COMMAND 客户端超时；Linux x64 Core 与已发布传输遇 Maven Central 429，重跑权限被拒，汇总未通过。不替代统一签名候选验收。

`f5480b4`（DC-18/DC-23）：普通 Async Inbox 可显式采用 `PostgresResultOutbox.reservedTerminalSink`，将 canonical Inbox 接受与 RESULT 预留绑定在同一事务。绑定固定的数据库、作用域、发送方操作和回传期限；同作用域所有接收实例必须同时采用同一绑定，不覆盖自定义 sink 或动态路由。真实 Neton HTTP 与 PostgreSQL 验证 256 个未结清名额（含已接收尚未生成 RESULT 的记录）和 4096 个总名额满时均返回 503，不留 Inbox 新键且不执行；释放一个名额后，原键只生效一次，重启重放只返回原回执、不重新申请容量。macOS ARM64 fixture SHA-256 `2f1cdd4f31ada15880f0b3f97dc6cacdc4f0f0058a4dc18e3c9e443f9da50afd`，RESULT 全套及 Inbox 备份隔离回归通过。`2914802` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48710476133) Linux Durable 与签名候选通过；Linux x64 已发布传输因 Maven Central 429 未运行，汇总未通过，重跑权限被拒。该 CI 不包含 macOS 专用物理满盘夹具，不替代统一候选验收。

`52d19e5`（N12-05/DC-23）：启用 Neton HTTP trace 的预留型普通 Async Inbox 在首次 canonical 接收时持久保存 trace，复用 V037 与现有 RESULT 投递链路。真实 Neton HTTP 和独立 PostgreSQL 验证未授权请求不留 Inbox，首个 RESULT 已提交后扣掉回执；切库并重启后按原信封重投，两次网络 span 各异，出站日志与线上 span 相符，对端路由导出保留原 trace。同键带不同 trace 重放不会改写原关联，业务只生效一次。macOS ARM64 fixture SHA-256 `c4df451314946493b3a3890998f9e16483f5db5f386b3248d75fcc2ccbe7d43a`，RESULT 全套与 Inbox 备份隔离通过。`f5480b4` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48714385039) Linux Durable 实跑两种预留上限与待处理名额，签名候选通过；Linux 公开应用在 Maven Central 限流后失败，无权重跑，汇总未通过。不替代统一签名候选验收。

`cb3cb64`（DC-18/DC-23/DC-50）：V044 将原 RESULT 操作 ID 与回传期限随 canonical Inbox 接受、预留一起提交。真实 Neton HTTP 与 PostgreSQL 先扣住业务提交，再以另一操作 ID 和更短期限重启 worker；原键仍返回原 RECEIVED 回执，实际回传只用持久的原操作和期限。回执丢失后迁移到缺 V044 的库时拒绝批次，补迁移后按原计划复制并激活，只重投原结果且业务生效一次。macOS ARM64 fixture SHA-256 `845f0e0cb971b5a6d8825d1aeaf493a72eaae9c4994485f6def9cdd0bc74f637`，RESULT、Inbox 迁移及备份隔离通过。启用前须为源和目标应用 V044，并先排空没有绑定的历史待处理记录，停用不识别绑定的 worker；不自动回填历史操作。`52d19e5` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48717998349) Linux Durable 实跑并通过普通 Async Inbox trace，签名候选通过；独立 PostgreSQL 作业下载 `sqlx4k-postgres:1.18.0` 遇 Maven Central 429，汇总未过且无权重跑。不替代统一候选验收。

`5c3a636`（DC-21/DC-23）：V045 在 PostgreSQL 拒绝改写已持久化的 RESULT 绑定，也拒绝未在同一业务事务中写入匹配 RESULT 的首次终态。真实 Neton HTTP 与 PostgreSQL 中，错绑的旧 sink 和无 sink 的 worker 都不能提交终态或业务副作用，也不发送 RESULT；正确 worker 以原操作、期限和 trace 恢复，后续切库仍只生效一次。真实备份回退保留原绑定，但隔离库不能投递、不返回权威回执。macOS ARM64 fixture SHA-256 `c8d5edd589e69ba7490140a0b88a8213c71ce8ea4385eb61561583419d01ec30`，RESULT 全套和 Inbox 备份隔离通过。预留型接入须先应用 V044/V045，仍不得在同一作用域混跑旧入口。`cb3cb64` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48721901472) 汇总全绿，Linux 日志确认 RESULT 绑定专项实跑；不是 1.2.0 统一候选验收。

`a022d69`（DC-23/DC-41/DC-50）：带绑定的 Inbox 批次只允许进入启用 V045 终态保护的目标，源端与目标端都校验终态对应的 RESULT 操作和期限。真实 Neton HTTP 与 PostgreSQL 验证：源端结果期限错配阻止冻结；目标仅有 V044 时拒绝批次，未写入 Inbox、结果、回执或推进游标。恢复原结果期限并补装 V045 后，同一计划迁移、切换及重投通过，业务只生效一次。macOS ARM64 fixture SHA-256 `1f8c30e69ac12ceee56a60be5d83d5c305bf858023f209cdd8373e0b7ade40c4`，RESULT 全套、Inbox 迁移和备份隔离通过。`5c3a636` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48725529792) 全绿，Linux 日志确认 V045 终态保护及 Inbox 备份专项实跑。不替代统一签名候选验收。

`c319b0f`（DC-18/DC-23）：真实 Neton HTTP 与独立 PostgreSQL 在 V044 预留绑定写入事务通过触发器写入受限表空间，日志核对该关系的物理 `53100`。预留请求返回 `503 STORAGE_PAUSED:DISK_FULL` 并告警，无接收回执、绑定、业务或 RESULT；释放空间并重启后，原键只接受一次，持久绑定、发送方原回执和接收方账目一致，重复请求只返回原回执。macOS ARM64 fixture SHA-256 `73268f07b89ea6d6521999ac8bead8bcf4524fb0b6e71404b6c59403a65615bf`，物理满盘全套通过。`a022d69` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48729835812) Linux Durable 实跑迁移保护并通过，签名候选通过；Linux x64 已发布传输在依赖解析遭 Maven Central 429，汇总失败，当前凭据无法重跑。不替代统一候选验收。

`65110a7`（DC-18/DC-23）：两个真实 Neton 接收实例共享 PostgreSQL 作用域，各自绑定不同发送方操作。预置 255 个未结清 RESULT，数据库见证两个接受请求竞争同一个预留锁，同时锁住业务账目以避免提前释放名额。两请求只产生一个 `202` 和一个 `503 RESULT_CAPACITY`；只保存赢家 Inbox 和原绑定，输家无记录。赢家确认、接收实例重启后，输家用原键领取释放的名额；两次各生效并确认一次，没有串用发送方操作。复用 macOS ARM64 fixture SHA-256 `73268f07b89ea6d6521999ac8bead8bcf4524fb0b6e71404b6c59403a65615bf`，专项连续五轮及 RESULT 全套通过。`c319b0f` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48733437988) 全绿；不替代物理满盘专项或统一候选验收。

`757ec49`（DC-11/DC-23）：RESULT worker 在派发前校验持久信封、canonical Inbox 回执及已绑定的原操作和期限，坏记录以原租约 fencing 进入 `NEEDS_ATTENTION`，不发 HTTP、不删除证据。V046 后记录 `INVALID_ENVELOPE`，旧 schema 无此分类仍隔离、不误重投；应用 V046 后重启 worker 读取新 schema 能力。真实 Neton HTTP 与 PostgreSQL 验证：首个回执丢失后分别注入畸形信封、原操作错配及旧 schema 畸形信封，重启只告警一次，原记录不出网，下一个健康结果只确认一次。macOS ARM64 fixture SHA-256 `ec8e5d771d24b6ee743e69752d8b67f90ed00547fa250efacb57ed28c4018bc1`，RESULT 全套、Inbox 迁移和备份隔离通过。`65110a7` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48737465429) Linux Durable 实跑最后一席竞争并通过；独立 PostgreSQL 与 Linux ARM64 KSP 因 Maven Central 429 未过，汇总失败且当前凭据无法重跑。不替代统一候选验收。

`cf6b2ce`（DC-23/DC-39/DC-50）：已明确归为 `INVALID_ENVELOPE` 的 `NEEDS_ATTENTION` RESULT 可随 Inbox 迁移，原信封和分类留作对账，不转回可投递状态。缺 V046 的目标拒绝批次，不留 Inbox、RESULT、批次回执或游标推进；绑定已错配但未带明确隔离分类的旧记录仍拒绝迁移。真实 Neton HTTP 与独立 PostgreSQL 验证，同计划补 V046 后激活，目标按原回执查到原证据，源端不可查询权威状态，目标不重发、不重复告警，新的健康结果仍只确认一次。macOS ARM64 fixture SHA-256 `b6fc856e8de6c41984f89a4ab69efa0a1482d826dad88a85dbb28aed6d3df818`，RESULT 全套、Inbox 迁移和备份隔离通过。`757ec49` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48741810113) Linux Durable 实跑三种坏信封场景且通过；Linux x64 Core 依赖 Maven Central 429，当前凭据无权重跑，汇总未通过。不替代统一候选验收。

`2a54643`（N12-05/DC-23/DC-35）：既有授权 RESULT 摘要在同一 PostgreSQL 快照返回最老未确认结果的年龄，按 canonical Inbox 接收时间与数据库时钟计算；已确认记录不计入，没有未确认记录时不报零龄。真实 Neton HTTP 与独立 PostgreSQL 验证：将隔离记录的接收时间推进至八分钟前，切库后仍保留原年龄，退休源端拒绝摘要查询，新健康结果确认后也不掩盖旧积压。macOS ARM64 fixture SHA-256 `4b71156a3f6b509c548bc7418c5834f147340cced1dff4ccdd79b0520062bcb4`，RESULT 全套、Inbox 迁移与备份隔离通过。`cf6b2ce` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48746443888) Linux Durable 实跑隔离 RESULT 跨库并通过；Linux Core、Reference 与 Linux ARM64 KSP 附件确认 Maven Central 429，汇总失败，当前凭据无权重跑。不替代统一候选验收。

`574aa8c`（N12-05/DC-18）：RESULT 权威摘要新增 `awaitingResult`，在同一 PostgreSQL 快照计入已接收但尚未生成 RESULT 的 canonical Inbox 记录，使用与预留准入相同的筛选条件，不重复计入别名。真实 Neton HTTP 与 PostgreSQL 中，两实例竞争最后一席，阻塞业务提交时两端都看到 255 条已排队加 1 条待生成；用同 invocation 的新消息别名重放仍不增加名额。赢家确认后占用释放，输家以原键重试并只生效一次。macOS ARM64 fixture SHA-256 `7d764039ed6e79b63cd8fd022efce79c78d401e0e7df436fca081c2d1e9f1da1`，RESULT、Inbox 迁移和备份隔离全套通过。`2a54643` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48750983983) Linux Durable 实跑积压年龄切库并通过，签名候选通过；Linux x64 发布传输因 Maven Central 429 未过，汇总失败，当前凭据无法重跑。不替代统一候选验收。

`1e10631`（DC-23/DC-39）：RESULT 新增只读权威证据查询，固定已鉴权 peer，并匹配原操作、完整身份、回执 ID 和终态。真实 Neton HTTP 与独立 PostgreSQL 先扣住上游提交，查询为 UNKNOWN；提交后丢回执、重启发送方仍可查出原证据。无权限、错误租户、错误原键以及代理回传错配结果均不交付证据；重复查询不改本地租约、队列、远端终态或账目，也不重发 RESULT。此轮未新增人工结算命令或审计写入。macOS ARM64 fixture SHA-256 `84d2d0757f2426acb75eb60c2bca49858aa207bc2d70694a2eef0d07a46aa63a`，RESULT 全套与 Inbox 备份隔离通过。`574aa8c` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48755747031) Linux Durable 实跑预留摘要并通过；发布依赖基线及 Linux 应用候选遇 Maven Central 限流，汇总失败，当前凭据无权重跑。不替代统一候选验收。

`2a008d6`（DC-23/DC-39/DC-50）：V047 将已耗尽 RESULT 的人工证据结算与唯一审计同事务提交。真实 Neton HTTP 与独立 PostgreSQL 验证：原发送方已提交，回执丢失；无权限、旧尝试版本、错配操作及同身份错终态均不结算。两次并发同命令返回同一份审计，改参不复用；原 RESULT 信封无法再次投递。目标缺 V047 时批次原子拒绝，补齐后按原计划激活，原发送方下线仍可按原命令查回审计，退休源拒绝。限定为完整信封及已存在的权威证据，不修复损坏记录、不清空审计。macOS ARM64 fixture SHA-256 `9f633b1a59733c03292cc1d16a19ec2d9115888719a61864b34d6e2bb23dd257`，RESULT、Inbox 迁移和备份隔离全套通过。`1e10631` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48760978591) Linux Durable 实跑只读证据查询并通过；Linux x64 Core 被 Maven Central 429 阻断，汇总未过且无权重跑。不替代统一候选验收。

`51343b8`（DC-39）：真实 Neton HTTP 和独立 PostgreSQL 分别在发送方已返回匹配权威证明但代理未放行、接收方已等待 PostgreSQL 结算行锁时撤权。两次均返回 401，RESULT 保持 `NEEDS_ATTENTION`，不写审计、不重发；恢复授权后同一命令可结算，并发重试与跨库后返回同一份原审计。macOS ARM64 fixture SHA-256 `0d8378944970ba5c6dd6cf1f629030e9a74ee3330de04bc01d6ba9a4ce581f9d`，RESULT 全套与 Inbox 备份隔离通过。`2a008d6` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48810097910) 核查时未结束，不替代统一候选验收。

`c690426`（DC-18/DC-39）：真实 Neton HTTP 和独立 PostgreSQL 在人工确认耗尽 RESULT 的审计事务中写入受限表空间，日志核实关系扩展报 `53100`。接口返回 `503 STORAGE_PAUSED:DISK_FULL`，fixture 发出脱敏告警，原信封保持 `NEEDS_ATTENTION` 且不留审计。释放空间并重启后，原命令成功，重试返回同一份审计，未增加投递尝试或重复业务效果。macOS ARM64 fixture SHA-256 `30708965bcb89d60afda238bfe2428f4ec4703c748c2b79304c67d952e8b51b8`，物理满盘全套及 Inbox 备份隔离通过。`2a008d6` 的 Backend CI 最终 Linux Durable 与签名候选通过，但两个 macOS 作业取消、汇总失败，现有凭据无权重跑。`51343b8` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48812422858) 已通过 Linux Durable，其他 Linux 作业有失败，核查时未结束。不替代统一候选验收。

`d76b5aa`（DC-21/DC-39）：用真实 Neton HTTP、独立 PostgreSQL、`pg_dump` 和 `pg_restore`，将已提交原审计、待投递 RESULT 与待执行业务一起纳入归档。恢复并隔离后，重试原结算键返回 `503 UNKNOWN`；数据库仍保留同一份原审计，代理未收到查证或投递请求，业务未重放。复用 macOS ARM64 fixture SHA-256 `30708965bcb89d60afda238bfe2428f4ec4703c748c2b79304c67d952e8b51b8`，Inbox 和 Outbox 备份隔离全套通过。`51343b8` 的 Backend CI 最终 Linux Durable（日志确认两种撤权竞态实跑）和签名候选通过，但 Linux ARM64 已发布传输遇 Maven Central 429，另有失败及取消，汇总未过且当前凭据无权重跑。`c690426` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48817941660) 的 Linux Durable 与签名候选已通过，独立 PostgreSQL 作业失败，核查时汇总未结束。本机物理满盘证据不计为 Linux 或统一候选验收。

`af5ffd4`（DC-18/DC-39/DC-41/DC-53）：串行 Saga 可在原迁移计划中固定 Durable 依赖的目标代次与 manifest，通过受信端点读取持久激活回执后才开放协调器。真实 Neton HTTP、独立 PostgreSQL 与两个 MinIO 实例中，缺回执、错摘要和删除依赖均拒绝；载荷目标提交后丢响应并强杀，仍可按原计划查回回执。Saga 目标随后提交激活并强杀，重启返回原激活回执、原启动键和原审计，原扣款只查询不重发，退款与释放各执行一次，补偿使用自己的预留车道。事务提交键返回原载荷绑定；仅孤儿回收，已绑定对象仍在。macOS ARM64 SHA-256 `9b885bd2e4654b33f1d58ab41a7dc9d9f8a22f61770d1519bb8af1cf38d08e5c`，串行 Saga 全套、托管载荷独立及组合用例通过。此为协调器最后开放，不承诺所有成员共享同一个原子激活事务，也未覆盖任意业务表或其他上传 profile。

`13015e4`（DC-39/DC-41）：V018 将已核验的依赖激活回执和 Saga 目标开放放入同一事务。真实 Neton HTTP、独立 PostgreSQL 与 MinIO 中，目标缺 V018 时，在依赖已激活的情况下仍整笔回滚：不开放 writer，不留下意图或恢复名额。补齐 schema 后按原计划激活；提交后丢响应并强杀，重启按原计划查回相同回执和原依赖证据，不需要再次访问依赖端。没有依赖的独立切换不要求 V018；此前已提交但没保存依赖证据的记录不伪造历史证据。macOS ARM64 SHA-256 `2859ddd21292dc4477deb9c62a682ae7190adee73e20aaac0e590179a4127b71`，联合用例、串行 Saga 全套和无 V018 的独立切换通过。统一候选仍待验。

`f787402`（DC-21/DC-39）：串行 Saga 的迁移权威查询和写入与备份恢复共用 PostgreSQL 事务锁，恢复占锁时直接拒绝，不读取旧激活证据。真实 Neton HTTP、独立 PostgreSQL、MinIO 和 `pg_dump` / `pg_restore` 中，持有恢复锁但旧 `ACTIVE` 行仍可见时，激活查询、重试和预约查询均拒绝；同事务恢复并封存后，库内保留完全相同的回执和依赖证据，HTTP 不返回权威回执，也未对依赖查证、领取或重新执行业务。macOS ARM64 SHA-256 `5dfe8c6a60a6a566c906ef8f644306d49da2c8e9188d6d06d8512dac0abc5316`，联合切换与备份回退用例、以及串行 Saga HTTP 全套通过。`af5ffd4` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48829491470) Linux Durable 和签名候选通过，独立 PostgreSQL 依赖解析和 Linux 应用候选未通过，汇总失败，当前凭据无权重跑。统一候选未开始。

`b3fee8a`（DC-21/DC-35/DC-39）：串行 Saga 权威状态、原启动键和审计共用恢复门，查证前及收到远端证明后分别校验，本地锁不跨网络 I/O。真实 Neton HTTP、独立 PostgreSQL 与 MinIO 中，先扣住原源端已经生成的真实退役证明，待目标恢复占锁后放行；管理审计返回 `503 UNKNOWN`。恢复持锁和封存后的新审计查询均未访问旧源；原审计仍保留，未重放业务。macOS ARM64 SHA-256 `538a9b7be8e2be70baa47f3faddbac997d24bc9f6d950029a92f73206a4b34fa`，联合切换、串行 Saga HTTP 全套及 15 个原生用例通过。`f787402` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48836828149) Linux Durable 与签名候选通过，Linux ARM64 已发布传输遭 Maven Central 429，汇总失败且当前凭据无权重跑。统一候选仍待验。

`9d2d9ea`（DC-18/DC-21）：串行 Saga 运行时的 scope gate 也持有恢复共享锁，恢复持独占锁时拒绝新启动、领取和迟到结果写入。真实 Neton HTTP、PostgreSQL 与 MinIO 联合切换后留下真实可领取意图，再执行同事务归档恢复：持锁和封存后均无派发，原待办保留同一调用键及容量名额。此锁不撤销已在网络上的请求，恢复仍须部署方先隔离业务流量。macOS ARM64 SHA-256 `fc877d5f59adebbd6d2ef56e7e2c0ba5b49b6e74c6218cd679a117e2f4ec98f9`，联合用例、Saga HTTP 全套和 15 个原生用例通过。`b3fee8a` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48842105258) Linux Durable 和签名候选通过，Linux 公开应用候选链接失败，汇总未过。统一候选仍待验。

`d69076f`（DC-29/DC-35/DC-41）：把框架已有的原批次和槽位权威查询接入托管载荷的独立及 Saga 组合真实 HTTP 夹具。独立 PostgreSQL 与 MinIO 验证：目标未激活或读门被独占时返回 `503 UNKNOWN`，不创建读租约；无凭据返回 401。目标开放并重启后，原键通过有界流和摘要校验只读取目标对象，确定不存在的槽位才返回 404；读取结束无残留租约，回收孤儿后原对象仍可读。macOS ARM64 SHA-256 `82647fe2b06fdc29724af4848ac65dce29f41cec5acbee0e085dc3748b7d983c`，独立和 Saga 组合用例通过。不代表任意载荷 profile 已接入。`9d2d9ea` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48847446765) Linux Durable 通过，签名候选作业取消、汇总未过，现有凭据无法重跑。

`8e562ef`（DC-35/DC-43）：权威载荷读取可传入实时授权判定，在查证、绑定、对象读取和返回之间复核。用真实 Neton HTTP、PostgreSQL 行锁和 MinIO 扣住已读完对象但未返回的请求，再撤权，接口只返回 403，不交付字节或泄露槽位是否存在，读租约正常释放。恢复授权后原键仍读回同一内容。macOS ARM64 fixture SHA-256 `1be36965735da63c514d88a2983e8bdca927ae48795b83d439bf273aee174e9d`，独立托管切换、Saga 组合切换及 Inbox/载荷权威回归通过。`d69076f` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48852920985) 核查时 Linux Durable 和签名候选通过，Windows Reference 作业失败，汇总未结束。统一候选未验收。

`febfdfb`（DC-19/DC-35/DC-41）：权威载荷读确认绑定和授权后，成功读取但内容摘要错配使用现有持久完整性隔离。真实 Neton HTTP、PostgreSQL 与 MinIO 中，替换为同长度错误内容首次读取即返回 `503 UNKNOWN` 并记录 `DIGEST_MISMATCH`；重启并恢复正确字节后也不解除隔离、不再 GET。原引用保留，无残留读租约。macOS ARM64 fixture SHA-256 `018fc3da83f733b965a04b09f7caeb4cea7c300e8ee074fe8c53dbe44e9db5e6`，独立、Saga 组合与 Inbox/载荷权威回归通过。`8e562ef` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48858317891) Linux Durable 在 Maven Central 429 时未进入测试，签名候选取消，汇总未过，当前凭据无权重跑。

`ce46d5a`（DC-23/DC-39/DC-40/DC-41）：真实 Neton HTTP、独立 PostgreSQL 和 MinIO 的同一计划纳入串行 Saga、Async Inbox/RESULT 与托管载荷。载荷已开放而 Inbox 无激活回执时 Saga 保持待命，删掉 Inbox 不可绕过。两个真实目标回执持久化后，Saga 激活丢响应并重启仍按原计划恢复，保留两份依赖证据、原启动键和审计。退休 Inbox 拒绝旧请求；目标返回原回执，并将原 RESULT 信封向原发送方确认一次，业务没有重放。macOS ARM64 fixture SHA-256 `086416d56c55b50bedd319b31743b160d9d07ab816834d3bd48e6264f11ee303`，联合用例、Inbox 迁移/备份及独立 RESULT 对账回归通过。不代表已移动任意业务表、通用事件 Outbox 或定时器。`febfdfb` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48863399427) Linux Durable 通过，独立 PostgreSQL 遭 Maven Central 429，签名候选取消，汇总失败且当前凭据不能重跑。

`a07a4a1`（DC-32/DC-37/DC-39/DC-40/DC-41）：原 Saga 计划追加类型化计时器依赖；只有返回与原 move 绑定的持久目标回执才开放协调器，V019 在同一事务保存计时器证据。真实 Neton HTTP、独立 PostgreSQL 和 MinIO 组合中，已有 Inbox 和载荷的目标回执仍不能代替计时器回执，删除该依赖同样拒绝，缺 V019 时整笔回滚。按原计划恢复后可以查回同一证明；未执行计时器保留原 owner/世代，拒绝旧 token，只以目标的新 token 执行一次。macOS ARM64 fixture SHA-256 `9f858c65ff45ff89e46aae3146f1583491532e950e07a3f3045e8d87f06fbf99`，组合验收、独立计时器迁移以及无依赖串行 Saga 迁移通过。计时器的受信查证夹具通过对等控制转发读取真实 PostgreSQL；不代表任意计时器业务表或发布级候选通过。`ce46d5a` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48869100608) 核查时未结束。

`1500927`（DC-02/DC-29/DC-39/DC-40/DC-41）：同一联合切换计划增加内联事件 Outbox。真实 Neton HTTP 的接收方已提交后丢回执，源 worker 强杀且收束到原消息；目标清单核验、退休和激活均使用独立 PostgreSQL。目标激活响应也丢失，重启仍按原计划查得相同回执和提交键；目标自动派发只重投原消息并确认原回执，业务累计一次。缺该成员证明时 Saga 仍待命，原计划的其他成员不能替代。macOS ARM64 复用 SHA-256 `9f858c65ff45ff89e46aae3146f1583491532e950e07a3f3045e8d87f06fbf99`，真实 Neton HTTP、PostgreSQL 与 MinIO 联合用例和独立 Outbox 跨库复制、追踪、备份隔离均通过。此轮没有覆盖任意业务表或其他 Outbox profile；统一候选仍待验。

`34f9e7c`（DC-29/DC-40/DC-41/DC-50）：同一联合计划加入应用拥有的有界预留表。真实 Neton HTTP、独立 PostgreSQL 与 MinIO 中，业务行、原回执与批次检查点故障整笔回滚，同批次重试只导入一次；通用激活无法绕过应用写入门。目标业务写入门与真实激活回执同事务提交；丢弃响应并强杀，重启按原业务键返回同一回执和值，退休源拒绝新旧键写入。缺该成员回执时 Saga 仍不开放。macOS ARM64 fixture SHA-256 `9cd4660920392e399b410a9ced08d0e3706d928d4e4ef6e3c9baaab1ce2e98f2`，业务独立与联合用例、独立 Outbox 回归通过。此为显式应用资源，不是自动发现或复制任意数据表；仍未通过统一候选验收。

`974352f`（DC-21/DC-33/DC-39/DC-41/DC-44 验收入口）：Linux Backend CI 的必需 Durable 作业新增真实 PostgreSQL/MinIO 套件，固定 MinIO 源码版本 `v0.0.0-20251015172955-9e49d5e7a648` 与 Go `1.24.8`。排空、外部载荷切换和多资源 Saga 联合切换都必须执行并出现对应的通过证据，且完整日志随作业保留。使用同版本源码构建的 MinIO、真实 PostgreSQL 16.9 和上述 `34f9e7c` macOS ARM64 fixture 运行同一入口，三组通过。新增 Linux 作业步骤结果仍待确认；不计为 Windows 或签名候选通过，也不提升台账状态。

`a6d436e`（DC-38 验收入口）：Linux 必需 Durable 作业增加分片 owner 绑定与强杀恢复。真实 PostgreSQL 和固定源码版 MinIO，在 macOS ARM64 已发布依赖模式（`-Pnetonstream.local=false`）通过。MinIO 中止回复已到达后发出 SIGKILL，PostgreSQL 保留 OPEN/ABORTING，重启后 MinIO 独立确认原分片上传 ID 已消失。原生测试 SHA-256 `279ee76c91ff7da6a305716ebae6cef3b1563008933b083799132de0fa4e2387`。新增 Linux 步骤仍待实跑。另复核 `d69076f` 的 [Windows Reference](https://github.com/netonframework/neton/actions/runs/48852920985/job/150222919951)：就绪并返回 32 次 HTTP 200 后，持续健康阶段读取 HTTP 状态行超时。PostgreSQL 已启动且迁移已执行；日志不足以确认传输或应用根因，汇总仍判失败。

`e6a51f9`（DC-33/DC-38/DC-54）：真实 PostgreSQL 与固定源码版 MinIO 验证 owner 绑定的直传在租约过期后仍可能写入。重建数据库上下文后，缺 owner 或 owner 错误都不能结算；存储侧撤销旧凭据并确认静止后，合法 owner 可结算，但原过期对象仍不能暂存或挂接，只能回收；MinIO 独立确认对象消失。macOS ARM64 已发布依赖模式通过，原生测试 SHA-256 `d11eef389030556c4897cc89046f346fefb1d771da1b01bf359319508d1676e2`，报告 1 执行、0 跳过。Linux 必需 Durable 作业增加该用例和执行标记；未确认 Linux 结果，不代表已有生产用通用凭据撤销适配器、HTTP 入口或直传跨库迁移。

`4864851`（DC-33/DC-38/DC-54）：同一闭合路径补真实 Neton HTTP 验收入口。源进程拒绝未授权认领；已认领的过期上传在真实 MinIO 迟到成功，进程 SIGKILL 并重启后，没有闭合凭证仍拒绝结算。隔离 MinIO 轮换凭据并核验旧凭据被拒绝后，原键才能结算和回收，重复回收保持成功，独立 HEAD 证实对象消失且 PostgreSQL 保留终结墓碑、无引用。未过期对象可正常挂接，重复请求只保留一条 owner 引用。macOS ARM64 已发布依赖模式 fixture SHA-256 `2d38ae1983fa1ef0638bcb97ebcde65c99a8471dceb23fc932fc7b88699634e7`，完整 PostgreSQL/MinIO 对象套件及 Saga 联合切换通过，Linux 门槛要求此 HTTP 用例执行标记。轮换和凭证写入属于隔离 fixture，不能证明通用生产凭据适配器或直传跨库迁移完成。

`89a7027`（DC-33/DC-38）：`PayloadCatalog.reconcileExpiredExternalUploads` 供宿主持有的后台任务使用，先在 PostgreSQL 记录下次尝试，再在事务外调用部署方的可信 verifier。已闭合才进入原回收路径；无证明继续占名额。真实 Neton HTTP、PostgreSQL 与固定源码版 MinIO 验证强杀重启后无客户端回调也能回收；排在前面的无证明对象原样保留，不阻塞有证明的对象，未过期对象仍可挂接。macOS ARM64 已发布依赖模式 fixture SHA-256 `4f0c8bb495f5b21c02822f894f9614793bcf730c1284e83249ff6c4a5b2311ab`，定点与完整对象套件均通过。存储侧证明仍由部署方提供，不构成统一候选证据。

`6f46593`（DC-21/DC-33/DC-38）：真实 `pg_dump`/恢复隔离脚本复制了已到期的直传记录与真实 MinIO 闭合凭证。恢复库即便记录已到复核时间，也不能排程、结算或删除共享 MinIO 对象，原库恢复 worker 后仍按原键回收。macOS ARM64 已发布依赖模式 fixture SHA-256 `16a48b869d565df9d16f522eab11f7b9671c54f2f4df7c7482fdabba0bf83f6e`，定点用例及完整对象与 Saga 联合套件通过；Linux 必跑项要求实际恢复用例标记。`a6d436e` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/48874676720) Windows Reference 通过；Linux ARM64 传输和 KSP clean 的保留日志均确认在 Maven Central 依赖解析阶段遇 429，相关验收未执行，不计为通过。

`fbf9cb0`（N12-02 构建门槛）：POSIX KSP 仅在 `clean` 调用现有 Maven Central 429 限次重试；仅在任务未开始且明确依赖解析限流时生效。其余四个阶段和 Windows 不重试，原有生成内容、二进制与执行断言不变。11 项验证测试通过；同提交干净工作树 macOS ARM64 `clean`、`no-op`、`add`、`modify`、`delete` 全部构建并原生执行成功。Linux ARM64 重验待 CI。另复核 `a6d436e` 的 [Linux Durable 作业](https://github.com/netonframework/neton/actions/runs/48874676720/job/150300123818)，固定源码版 MinIO、真实联合切换和分片强杀恢复三个步骤均通过；这是旧提交的证据，不计为统一候选通过。

`ef85620`（DC-34/DC-41/DC-50）：联合切换的业务预留适配复用 Durable 映射与批次事务。两个分区旧 ID 均为 `42`，映射、业务行、批次回执和检查点同进退；错绑目标 UUID 时开放失败。真实源库退休，目标首笔领取提交后未读取 HTTP 回应就强杀，重启按原键保留原目标 UUID 与领取回执，没有重复效果。macOS ARM64 已发布依赖模式 fixture SHA-256 `32d342960093e096d8f64a223c41ffab6808a93a191eb4659b8af789ea3c617c`，定点、批次和 PostgreSQL/MinIO/Saga 联合套件均通过。Linux 联合门槛新增该领取标记。另外 `e6a51f9` 的 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48875262199/job/150302152077) 已实跑并通过直传、分片和联合切换；`fbf9cb0` 的 Linux ARM64 KSP 交叉构建也已通过，原生执行与汇总未据此标记通过。

`0172f7b`（DC-49）：串行 Saga 维护使用 PostgreSQL 非阻塞独占 scope lock，保持部署更紧的语句与锁等待上限。真实 Neton HTTP 下，旧实现遇持续共享锁返回 500；新版明确返回 `503 MAINTENANCE_BUSY`，不写排空阶段、截止时间或预留；共享锁释放后原计划正常冻结和切换。macOS ARM64 已发布依赖模式 fixture SHA-256 `ecd916feb033ef8953e16e0acf928b388b48b9b5edac6a6376042e9afcdffb76`，15 项真实 PostgreSQL 原生 Saga 用例及完整 PostgreSQL/MinIO 联合套件通过，Linux 联合门槛要求该执行标记。此轮不证明通用 Saga 已可在排空截止后持久接纳迟到 RESULT。

`a0d3ad6`（DC-41/DC-47/DC-49）：V020 让通用串行 Saga 在排空截止后、冻结前短事务持久记录原 invocation 的可信 RESULT；`RECORDED` 不代表业务完成。真实 Neton HTTP 与独立 PostgreSQL 验证未认证、错身份、错 schema、独占 gate 或 checkpoint 锁竞争均不确认；相同证据去重、矛盾证据不覆盖，源端强杀重启后原计划快照仍包含原结果。没有 V020 的目标拒绝激活且不残留导入；恢复 schema 后激活，目标本地消费原结果，未增加 dispatch/query 或扣款，退休源仍拒绝。macOS ARM64 已发布依赖模式 fixture SHA-256 `5480831960b45e687ca31be43e7e948162ccfad9987df891f6ebf8d2964a5821`，完整 Saga HTTP 回归、15 项原生 PostgreSQL 用例及 PostgreSQL/MinIO 联合套件通过。Linux 联合门槛要求该用例实跑；统一候选未验收。

`a0fa204`（DC-41/DC-47/DC-49）：迁移期间 RESULT 证据事务不持容量门，正常推进仍受容量门保护。真实数据库提交屏障验证两个顺序：证据先获共享锁，冻结明确返回忙碌，提交后原计划快照带走证据；冻结先获独占锁，旧端以 HTTP 503 `RETRY_AUTHORITY` 明确不确认，调用方用原身份向激活目标重投。两条路径均不增加参与方网络调用或扣款，原回执可重放。macOS ARM64 已发布依赖模式 fixture SHA-256 `57129c88a6cbb21579d0584555c5c03f542104868789abab16d5b2b8468ccbb1`，两种顺序、完整 Saga HTTP、15 项原生 PostgreSQL 测试及 PostgreSQL/MinIO 联合套件通过。Linux 联合门槛分别要求两个执行标记。[上一轮 Linux x64 KSP](https://github.com/netonframework/neton/actions/runs/48882577383/job/150327745704) 的三次构建前依赖解析均遇 Maven Central 429，未执行 KSP 验收；未增加重试上限。

`3861662`（DC-17/DC-41/DC-49）：目标 worker 可消费超时或尝试耗尽关注记录上已经迁移的持久 RESULT，而不授权再次派发。真实 Neton HTTP 与 PostgreSQL 验证超时子场景的两个顺序：证据先提交时，旧二进制在目标仍返回 IDLE；新目标只用恢复的原证据进入退款补偿，不再调用支付参与方。冻结先提交时，旧端返回可重试拒绝，目标没有证据则保持 IDLE，直至原结果重投。两种情况都只记录一笔原扣款。macOS ARM64 已发布依赖模式 fixture SHA-256 `7f9c0237e3c1d2362f7abd7d06f8957b9209f7c2386187dbbc08d39517b92394`，完整 Saga HTTP、15 项原生 PostgreSQL 测试及 PostgreSQL/MinIO 联合套件通过，Linux 新增两个超时顺序标记。尝试次数耗尽的同类 SQL 分支未独立实跑；统一候选仍待验。

`d81431f`（DC-17/DC-41/DC-49）：补验 `ATTEMPTS_EXHAUSTED` 的两个切换顺序。真实 Neton HTTP 支付参与方执行一次扣款，随后收到四次原键查询；relay 不转交有效结果，worker 实际耗尽五次尝试，未改写尝试计数。证据先提交时目标消费迁移后的原回执；冻结先提交时目标在原结果重投前保持 IDLE。两条路径均验证恢复不重新派发原扣款、退款首回执丢失后按原键查询结算、退款一次且先于库存释放。相同 macOS ARM64 fixture（上述 SHA-256）的六个结果顺序场景与 PostgreSQL/MinIO 联合门槛均通过；Linux 门槛新增两个尝试耗尽顺序标记。此证据不替代同一签名候选的 Linux、Windows 或性能 A/B 验收。

`7a161df`（DC-10）：通用串行 Saga 用真实 Neton HTTP 与协调器、库存、支付各自的 PostgreSQL 验证版本切换。v1 扣款提交但匹配回执未送达；仅加载 v2 的进程不会发出 v1 网络请求或结算原结果，也不会把 v1 启动键改绑到 v2。v2 按不同操作独立完成。重新同时加载两版后，按原键取回两个实例；v1 用原回执结算，不重复扣款，退款和库存释放严格反序且各生效一次。macOS ARM64 已发布依赖模式 fixture SHA-256 `d7e3a8196e56e4e2e43b58f7054a92a69c4ab6ecaac0a6def6d0b3680cdaf193`，通用 Saga HTTP 全套和 PostgreSQL/MinIO 联合切换通过；Linux 门槛随既有 Saga 套件执行此用例。上一轮 `3861662` 的 Linux PostgreSQL 作业解析 `kotlinx-datetime:0.8.0` 时收到 Maven Central 429，未执行用例，单作业重跑请求未获接受。统一候选仍待验。

`c140bee`（DC-21/DC-32/DC-39）：定时器新增显式 PostgreSQL 恢复封存。用真实 `pg_dump`/`pg_restore` 分别恢复含退休凭证的源库和含激活凭证及待执行定时器的目标库；错误库名、未准备和竞争恢复均拒绝。恢复副本保留原历史，但旧凭证不得作为权威结果，正常定时器操作不领取、不写入，原目标仍按原身份只执行一次。macOS ARM64 已发布依赖模式 fixture SHA-256 `33d36c61fafc687696412c323254024e6abbcaa63b44c18236616bec850f6b97`，定时器原生 PostgreSQL 专项、真实 Neton HTTP Saga 前向迁移和 PostgreSQL/MinIO 联合切换通过。封存专项进入既有 Linux 定时器门槛；旧版本凭证读取端和绕过流程的数据库克隆不是此验收范围。统一候选仍待验。

`9c07749`（DC-21/DC-31/DC-39）：通用串行 Saga 的取消、证据恢复和归档单命令回执查询，在同一只读事务中校验作用域、写入代次和恢复封存，再读取原回执；查询不登记作用域、不重执行命令。真实 Neton HTTP 与独立 PostgreSQL 验证三条入口在排他维护、目标待命和源退休时均拒绝；激活目标重启后按原命令键返回相同的确定性拒绝及回执 ID，封存备份不能返回归档原回执。本机原生测试另核对已应用的取消和归档可在目标查回。macOS ARM64 已发布依赖模式 fixture SHA-256 `46e4e4cfcd2b3acc3ad8f07de82f810ed879277418c15d8c1ab8f842cb03367b`，Saga HTTP 全套、15 项原生 PostgreSQL 测试、通用管理命令回归和 PostgreSQL/MinIO 联合迁移通过。此为本机结果，不替代统一候选验收。

`0b12b81`（DC-21/DC-29/DC-35）：通用串行 Saga 的本地状态、历史和原启动键查询在同一事务检查范围、代次及恢复封存；原键与检查点一次 SQL 绑定。真实 Neton HTTP 和独立 PostgreSQL 验证排空源仍可读，排他维护、待命目标、退休源及封存备份不能返回业务状态或权威未找到；目标激活并重启后按原键查得原 ID，只有权威库的真实缺失返回 404。原生测试另核对退休历史入口被拒，审计 SQL 仍可读原未结结果。macOS ARM64 已发布依赖模式 fixture SHA-256 `fee9fb0cbf45d474b69a5027ec96122404d25e26e0c8cdc802aba97204030979`，Saga HTTP 全套、15 项原生 PostgreSQL 测试和完整 PostgreSQL/MinIO 联合门槛通过，含六种迟到结果顺序；跨库调用方仍须用认证的源证明和目标绑定，不以本地代次校验替代路由。统一候选仍待验。

`0fe2730`（DC-18/DC-23/DC-50）：V048 用原作用域队列 gate 保护 PostgreSQL 中已绑定的 RESULT 预留。真实 Neton HTTP 的两个 worker 分别验证 256 条未结和 4096 条保留容量：旧入口执行到业务写入后回滚，不发 RESULT；已预留任务占用自己的名额，腾出空间后旧入口按原键自动恢复，两边各只生效一次。目标缺 V048 时迁移批次没有写入数据、回执或游标；安装后按原计划继续。源和目标须在启用预留或迁移绑定前应用 V044/V045/V048；不因此支持旧 worker 接手绑定任务。macOS ARM64 已发布依赖模式 fixture SHA-256 `90daee64e5fbae3d6a30cf81ffb8779f0a6e8df24c544d167a918e74b1d6c545`，RESULT 全套、真实 PostgreSQL `53100` 准入、Inbox 备份隔离和 PostgreSQL/MinIO 联合切换通过。上一轮 [Linux Durable](https://github.com/netonframework/neton/actions/runs/48889582672/job/150352319578) 三次下载 `kotlin-reflect:2.4.21` 均遇 Maven Central 429，未进入测试，单作业重跑未获接受；统一候选仍待验。

`eeb3f9c`（DC-29/DC-30/DC-35）：`OutboxAuthorityRead.senderResultStatus` 校验原退休与激活凭证、当前授权及目标写入围栏后，用一次 SQL 快照返回固定 COMMAND 目标及终态；不读取旧库业务行、不触发派发。真实 Neton HTTP 与独立 PostgreSQL 中迁移两个 CALLBACK 目标，激活后原提交键仍查得同一操作，成功和拒绝回执逐项保持原身份；待命、缺源证明和 writer 锁冲突均拒绝，真实缺失才返回 404。macOS ARM64 已发布依赖模式 fixture SHA-256 `eaf6cd3a44df08988c421772619f2e661c437ade8d7500379fcec75141d24e83`，CALLBACK、QUERY 和 Outbox 复制及备份回归通过。此轮不新增跨库 COMMAND 写入口，不替代统一候选验收。

`4f3817c`（DC-29/DC-30/DC-54）：沿用原迁移证明接入 COMMAND 目标登记、CALLBACK 信封挂接、QUERY 入队及同事务本地业务效果。三种写入口只用预配置目标，不回退旧库，证明期限不包住实际提交。真实 Neton HTTP 与独立 PostgreSQL 验证待命、缺源证明、目标失权时皆拒写；迁移来的原提交键与 CALLBACK 信封可重试，新 CALLBACK 双目标写入一次。新 QUERY 双目标写入及本地业务同事务：明确回滚无提交键或效果；随后提交丢响应，重启后按原键查回同一操作，异参拒绝，源库无新写入。macOS ARM64 已发布依赖模式 fixture SHA-256 `09f9525f40ef20d060a066f6100b03bd6329cbbf57549fc7e201b7e583b2d5f0`，CALLBACK、QUERY 全套及 PostgreSQL/MinIO 联合切换通过；统一候选仍待验。

`8b4e4d2`（DC-29/DC-42/DC-54）：QUERY 复用公开 `DbContext.transaction` 桥；本地嵌套 JOIN 复用已准备的 writer，跨库先验证原目标再开事务。入队只返回未提交引用，子协程、逃逸的入队能力和提交前的原键查证均被拒绝。真实 Neton HTTP 与独立 PostgreSQL 中，第二目标写入失败不留首目标或提交键；内层捕获业务异常后外层仍整笔回滚。提交后丢响应，重启按原键查到同一操作，独立提交入口和 JOIN 入口重试均不会重复执行。macOS ARM64 已发布依赖模式 fixture SHA-256 `32260b3567cabdee7395652ad98e76881edd4bd319175cec5677223029c3ecb9`，QUERY、CALLBACK、有界 Outbox 及 PostgreSQL/MinIO 联合切换通过。上一轮 [Linux KSP](https://github.com/netonframework/neton/actions/runs/48892634754/job/150362889532) 留存日志证实依赖下载遇 Maven Central 429，未进入 KSP 测试，单作业重跑未获接受；统一候选仍待验。

`a2df904`（DC-29/DC-50/DC-54）：已登记 CALLBACK 的信封挂接复用公开事务桥，可与一次本地业务操作同事务提交。V049 持久区分纯信封和带本地业务的挂接，两者不能互相冒充提交证据；迁移快照保留该标记，未启用时不改旧记录摘要。真实 Neton HTTP 与独立 PostgreSQL 验证：业务异常即使被内层捕获，双目标信封仍一起回滚；目标缺 V049 时批次无数据、回执或游标推进，补齐后同计划继续；迁移后同模式重试不执行原业务，新增操作提交丢响应后重启也只生效一次。源和目标须先应用 V049 才能使用带本地业务的模式，不自动迁移任意应用业务表。macOS ARM64 已发布依赖模式 fixture SHA-256 `2bfb29524b68edc595301c64da598581e4852aff25fdbec2c3ee752d21dd6cc1`，CALLBACK、QUERY、Outbox 复制及 PostgreSQL/MinIO 联合切换通过。上一轮 [Linux Reference](https://github.com/netonframework/neton/actions/runs/48893606283/job/150366296472) 留存日志显示 NetonStream 依赖下载三次遇 Maven Central 429，单作业重跑未获接受；统一候选仍待验。

`cbfca6a`（DC-29/DC-42/DC-54）：多目标 EVENT/NONE 复用公开事务桥，跨库入口先验证原计划，再在目标同事务写入整组信封和一次本地业务；带业务的操作与纯信封提交不共享输入身份。真实 Neton HTTP 与独立 PostgreSQL 验证嵌套 JOIN、本地及目标回滚、待命和失权拒写、迁移后原组与两个原成员 ID 保留。目标提交后丢响应，重启以原提交键查证、重试不再执行；源库无新写入。macOS ARM64 已发布依赖模式 fixture SHA-256 `70baf466d2fcb3342e4def93e5b1594f9c40e19402115311cbb597426f2365b2`，EVENT 扇出、CALLBACK、Outbox 复制及 PostgreSQL/MinIO 联合切换通过。上一轮 Linux Reference 与 PostgreSQL 作业的留存日志均确认 Maven Central 429，未执行对应门槛；统一候选仍待验。

`40a8514`（DC-29/DC-42/DC-54）：一次迁移证明核验后，`DbContext.transaction(authority, scope)` 在同一目标 writer 事务内提供单目标 EVENT、扇出和 COMMAND 入队能力，不在事务内查询远端。真实 Neton HTTP 与独立 PostgreSQL 验证同一事务先提交到 SQL 层的扇出、业务行和 QUERY 意图，在最后单目标 EVENT 键冲突且被应用捕获时全部回滚，两把新键均无回执；改用原计划目标上的正确键后一次提交，各操作按自身原键重试不重复。CALLBACK 的已登记挂接共享此入口并通过原契约回归。macOS ARM64 已发布依赖模式 fixture SHA-256 `4b24f4017802fde3945cded4bbb60777412f980d9a09ac9e3df1293e542fa53b`，EVENT 扇出、CALLBACK、有界 Outbox 及 PostgreSQL/MinIO 联合切换通过；不承诺多数据库原子提交、整个用户定义组合自动去重或统一候选通过。

`65ac95d`（DC-21/DC-35/DC-38/DC-43）：独立载荷目录不再依赖 Inbox 或 Outbox 恢复标记。真实 Neton HTTP、PostgreSQL 16.9 与 CI 同源 MinIO `9e49d5e` 验证：遗漏同事务准备、恢复库名错配均拒绝且不留下归档数据；恢复副本保留原引用和租约但不能读对象、改引用、认领直传或推进分片，重启后的到期扫描不对原 MinIO 分片发出中止，原库仍可完成并读回原字节。封存也拒绝实际 DML 与 TRUNCATE，已签发的直传授权仍须在对象存储隔离。macOS ARM64 已发布依赖模式 fixture SHA-256 `818f404d47358032a3c76797a5075e4ab0b5b8a4fdaefe6b6dc928a2a3db0f3a`，完整对象与 Saga 联合回归及脚本汇总门槛通过；统一签名候选待验。

`4471624`（DC-18/DC-39）：通用 Saga 的补偿调用在原回执丢失后，查询仍使用补偿预留。三个真实 Neton 实例共用 PostgreSQL；用 HTTP 故障代理同时卡住 NORMAL 派发和前向 RESULT 查询。旧二进制返回 IDLE；修复后补偿只以原调用查询一次、仅推进一次，另两条租约未改变，负载结束无残留名额。V050 在已有终态、已认证的相同目标与相同 receipt 下只持久保存第一条冲突的 SHA-256 和时间，不接受不匹配的 receipt 或锁等待期间撤销的本地权限。真实 HTTP 和独立 PostgreSQL 验证并发冲突只写一条、不覆盖原终态；缺 V050 的目标拒绝相应批次，升级后按原计划重放批次并在目标重启后从授权状态查询读回原诊断。源和目标应在启用该诊断前应用 V050，未安装的旧库不返回已记录冲突。macOS ARM64 已发布依赖模式最终 fixture SHA-256 `2ce5498b40a28e3f4486b549e1f1eea2fa535fcf6fdc28da56bf2e5c0829c10f` 的定点容量回归、sender RESULT、CALLBACK、QUERY 及 Outbox 复制通过；同轮 Saga 全套 HTTP 与 15 个原生测试通过。另有本机 PostgreSQL 强制测试和报告门槛通过。上一轮 `65ac95d` 的 Linux PostgreSQL 已通过，Linux ARM64 KSP 在 Maven Central 429 时未跑到增量断言；统一签名候选仍待验。

`1cab210`（DC-29/DC-37/DC-42/DC-54）：`DbContext.transaction(timers)` 和 `DbContext.transaction(timerAuthority)` 在业务块之前准备同库写闸门。真实 Neton HTTP 与 PostgreSQL 验证排他闸门竞争时业务块未执行；嵌套 JOIN 复用能力和 PostgreSQL 会话及事务；未准备、跨定时器作用域、子协程和逃逸能力均被拒绝。业务行与原代次定时器一起回滚，即使业务捕获过时 owner 错误；重建和退役原子更新 owner。跨库证据只在事务外获取一次，待命或缺失／错配证明不写入；目标响应丢失重启后按原代次查到同一定时器，源无新写入。macOS ARM64 已发布依赖模式最终 fixture SHA-256 `8da4afbd9c00274d8ce24072ce9e217d870f94a1ff95349c67f5b0930ec0337f` 的定时器控制、两端迁移封存和 PostgreSQL/MinIO 联合切换通过；同轮 Checkout 取消、回执竞态及恢复容量通过。旧管理命令所需的隐式 JOIN 暂保留，命令入口的闸门前置仍待统一。上一轮 Linux PostgreSQL 契约通过；统一签名候选仍待验。

`6c1e714`（DC-31/DC-36/DC-42/DC-54）：Checkout 取消与定时器管理命令在首次决策中按命令键、定时器闸门、业务 owner 的顺序取锁，保留原命令摘要、固定决策及审计。真实 Neton HTTP/PostgreSQL 同时持有排他定时器闸门和 Saga 根行（或定时器 owner 行）。旧二进制的取消请求返回 500；修复后在锁仍被持有时返回 `503 TIMER_PAUSED`，没有已提交的键、审计、状态或定时器变更。放锁后按原键只提交一次；再持锁可重放原回执，异参冲突、越权拒绝，确定性的旧 owner 冲突仍是固定决策。最终 macOS ARM64 已发布依赖模式 fixture SHA-256 `d6c46d0f4fb00302058d347c56ce542df57b2c558f40a7e4b8e7750f36f1a06b` 的定时器控制、备份与迁移、Checkout 取消跨库接续和恢复容量回归通过。上一轮 Linux PostgreSQL 契约通过；统一签名候选待验。

`bbfb447`（DC-11/DC-51）：真实 HTTP、独立 PostgreSQL 和 MinIO 验证 owner 直传闭合与分片 VERIFIED 的证明在源读租约事务中绑定，缺证明以及 owner、存储 profile 或期限错配不复制；目标使用独立 key，经校验的字节与不短于源的保留期限随赢得批次原子提交。重启后原证明查回原回执，无存储 I/O；改变证明拒绝。目标仍是待命迁移 pin，不作为 owner 迁移或凭据切换证据。另以 PostgreSQL 期限和实际 HTTP 丢 ACK 验证 66 条到期记录的首轮只隔离 64 条，锁住旧头时两条活消息仍确认，65 条未发归 EXPIRED_UNSENT、1 条已提交但无 ACK 归 UNCONFIRMED，仅用只读接口找回原回执。macOS ARM64 最终 fixture SHA-256 `c55d435f7fb06de9e24279f50b372a4ddf3bfddcd7a386c8ccc996f382c32212`，Outbox 派发和 PostgreSQL/MinIO 对象与 Saga 联合门槛通过。上一轮 Linux PostgreSQL 通过，依赖基线与 Linux 发布参考构建遇 Maven Central 429；统一签名候选待验。

`ac34f85`（DC-33/DC-35/DC-41/DC-43/DC-50/DC-51）：V051 按原批次持久记录源资源和租户、目标 owner 和物理 key；目标在待命时保持 STAGED 和系统防回收 pin，普通读／挂接和泛用激活不能开放。真实 Neton HTTP、独立 PostgreSQL 和两套 MinIO 验证 manifest 绑定目标 key、owner、批次身份和保留期，缺独立外部写隔离证明拒绝；目标 owner 安装后注入失败仍全回滚，丢弃激活响应并重启后只返回原回执。owner A 可读、B 拒绝；在 GET 已发生时解绑，读租约仍挡回收且字节不再交付；释放后仅目标对象回收，源对象和回执保留。源使用既有管理型排空，未放宽直传／分片源隔离。macOS ARM64 已发布依赖模式 fixture SHA-256 `fce0b634f5aca416d885dbe4584614cc112443d5be1d1c1b4ec2e7ab1fc27fa0` 的完整对象存储与 Saga 联合门槛通过。Central 依赖元数据核验拒绝重定向并在固定预算内遵守 Retry-After，耗尽保持失败，不替换来源或使用缓存；22 项测试与本机在线核验 10 个源版本、30 项坐标通过，不算候选证据。上一轮 Linux PostgreSQL 通过，Linux Core 遇 Central 429；统一签名候选待验。

`a5ca3e2`（DC-33/DC-38/DC-41/DC-44/DC-51）：V052 增加显式 `CLOSED_EXTERNAL` 源目录排空 profile，沿用原闸门，不以授权或租约过期视为存储静止。真实 Neton HTTP、PostgreSQL 16.9 和 MinIO `9e49d5e` 验证：本地过期后仍可迟到 PUT，凭据轮换和匹配闭合证明后才准入；未验证完成或未清理的分片阻断，挂起的校验 GET 有跨事务持久见证并拒绝重复探测；持有中的读租约过期后仍能阻止封存，已确认结算并匹配原退役回执才可封存。重启后拒绝新读、改引用、认领和清理，未触发额外 MinIO I/O。macOS ARM64 已发布依赖模式 fixture SHA-256 `7f1db3ae98bae118416a2017f8d4102a1ef950cfc19e4f9d63c96ec90690b59f` 的完整对象与 Saga 联合门槛通过。结果只证明源端封存，不证明外部源的目标激活或悬而未决 I/O 的人工解除。上一轮 Linux PostgreSQL 和已发布依赖基线通过，Linux x64 KSP 遇 Central 429，Linux ARM64 传输构建在 APT 初始化退出，非统一签名候选证据。

`33b0d1f`（DC-35/DC-41/DC-50/DC-51）：V053 和目标批次、原回执、游标一起原子持久记录源对象 key、owner、profile、保留期与分片存储；目标摘要覆盖完整批次链，遗漏绑定或目录行不能被默默跳过。新激活路径在源端封存闸门下比对全量活对象，再要求匹配原计划、租户与摘要的独立写隔离证明。真实 Neton HTTP、独立 PostgreSQL 16.9 和两套 MinIO `9e49d5e` 验证：已预复制后源解绑并回收的对象，即使有本地封存及真实凭据轮换也不能开启目标；正例同一计划发布直传和已验证分片两个 owner，源旧凭据不能写，丢弃已提交的激活响应后重启仅返回原回执；正确 owner 按原批次键读取，错 owner 和内部 pin 均被拒绝且不触发 GET。macOS ARM64 已发布依赖模式 fixture SHA-256 `731efa94645666b1f334441494b8bfefce26f4cb4552263b61f68b07d830ef8f` 的完整对象与 Saga 联合回归和脚本汇总通过。专用外部源已验，不代表外部载荷和 Saga 等资源共用屏障、冻结后复制或统一签名候选已验。上轮 Linux Core 因 Maven Central 429 在依赖解析退出，未运行测试。

`36cbeaa`（DC-41/DC-50/DC-51）：V054 在复制前锁定外部载荷 profile 与原组成员计划清单；物理对象产生后，在目标闸门下核对完整批次并一次固定真实组摘要及已验证检查点。真实 Neton HTTP、独立 PostgreSQL 和两套 MinIO 验证：提前退休、替换成员、缺第二资源退役证明、通过通用组激活绕过专用 profile，以及缺独立存储隔离证明均拒绝。凭据轮换和原组证据齐备后原子发布直传与分片 owner，丢弃响应、重启仍返回原激活回执和原键，不再复制。本机已发布依赖模式的完整对象与 Saga 联合回归通过；组内第二成员是独立 PostgreSQL 迁移资源，不是活跃 Saga 实例。上一轮 Linux ARM64 KSP 在 Maven Central 429 时未能执行增量断言；统一签名候选待验。

`4ce07c9`（DC-18/DC-29/DC-54）：V055 可在同一写入权行下，随已接受的普通父 Outbox 命令事务性固定一个精确的恢复 continuation 键与信封摘要。两个 Neton HTTP 进程共享真实 PostgreSQL，跨命名空间竞争最后名额只有一个接受；普通流量触及上限后，已承诺的子键仍能提交，普通扇出与发送方 RESULT 注册返回暂停且无部分写入。无权限、跨域、修改信封或冒用子键均不获准；父与子回滚不留下对应业务写入。强杀丢弃已提交的响应后，按原键重试只返回同一回执，业务效果不重复。macOS ARM64 已发布依赖模式 fixture SHA-256 `edfeac9773071d5cfb7e288355a418e7c9aeb06dfa78a96a9361ac9d644c376c` 的专项与原有自动投递、丢回执和混合积压回归通过，专项纳入 Backend CI。上限是持久身份槽，不是磁盘空间或派发资源；尚不支持将这份新预留状态随权威迁移转移，已启用该 profile 的源端拒绝启动不携带预留的迁移，保留原库权威；统一候选待验。

`f84589f`（DC-35/DC-39/DC-41/DC-51）：串行 Saga 可在原迁移计划固定依赖组，不把两个独立合法回执视作同一组。组回执由目标 PostgreSQL 同一快照读取已提交激活、原 manifest 和持久化组要求；协调器在本地激活事务中保存审计。真实 Neton HTTP、独立 PostgreSQL 和 MinIO 验证活跃 Saga 与 V054 闭合外部载荷、第二组成员切换：只有一个成员激活或两个均激活但最后回执组摘要错配，均保持 STANDBY、不得接单；两份同组证明齐备才开放。丢弃协调器激活响应并重启，按原键和审计读回原结果，不重取组证明。macOS ARM64 已发布依赖模式 fixture SHA-256 `4480d40e513fc90ad8835f61f8e726cf1e5755641aa28b5e873d135e890da898` 的完整对象与 Saga 联合回归通过，保留原 Inbox/Outbox/业务表/定时器联合验收。本次不代表任意业务模块的组成员或统一签名候选已验。上一轮 Linux x64 发布参考构建受 Maven Central 429 阻断。

`6ecc3c0`（DC-18/DC-35/DC-41/DC-50/DC-53）：V056 要求源排空前实际预留指定目标和 incarnation；源 manifest 将限额、完整父子键和原 offer ID 纳入摘要，目标以原页、回执和游标原子接续，并在写入权开放事务中安装目标代次的 profile。真实 Neton HTTP、两套独立 PostgreSQL 验证提前用旧入口排空、替换目标、带有效页摘要的错 offer 均拒绝，错 offer 不推进游标、不安装 profile；首批和激活响应丢失后重启按原批和回执恢复。旧库拒绝；满额的目标对已消费预留仅重放，对未消费预留只用原先分配的 ID 生效一次。macOS ARM64 已发布依赖模式 fixture SHA-256 `19be0cd2478055c5de4d404c214e4502cb61699f94f846bc76873a9cb5c27b41` 的专项、现有预留和旧 Outbox 跨库回归通过，专项纳入 Backend CI。预留 profile 的备份恢复代次重绑、共享总容量与统一签名候选尚未通过验收。

`21244ff`（DC-18/DC-21/DC-35）：已启用 V055/V056 的 Outbox 备份恢复，在同一 PostgreSQL 事务检查原 profile 和 writer、将两者推进至独立预留代次，并封存预留、本次迁移、归档键及批次记录；保留原对象和回执，不开放兑换。真实 `pg_dump` / `pg_restore` 验证移除预留表或调错 profile 代次均回滚；正常还原保留已兑换和未兑换原键，独立非所有者应用账号即使有表写权限也无法改写或 TRUNCATE。真实 Neton 验证在线库仍能按原键兑换一次，隔离库在旧、新两个代次均不返回权威查找结果、不兑换、不向接收端派发。macOS ARM64 fixture SHA-256 `19be0cd2478055c5de4d404c214e4502cb61699f94f846bc76873a9cb5c27b41` 的迁移后归档专项及既有备份、证据结算、并发还原门槛通过，专项纳入 Backend CI；统一签名候选待验。

`91d33a6`（DC-18/DC-35/DC-39/DC-41/DC-50/DC-51）：真实 V056 Outbox 和 V054 闭合外部载荷同组，替换原先的占位资源。使用多个 Neton 进程、独立 PostgreSQL 与两套 MinIO，在可信控制 HTTP 上校验源退役回执、原批次和组摘要。错误组、缺源退役、缺存储隔离、缺依赖激活及摘要串组均保持相应目标／协调器关闭；两个依赖提交后，活跃 Saga 才最后开放。丢弃复制、依赖激活及协调器激活响应，再重启按原计划恢复，原业务键与审计可查；已兑换预留只返回原回执，未兑换者仅在新权威以原 ID 生效一次。macOS ARM64 已发布依赖模式 fixture SHA-256 `682474f07aa09a2911d7b00a1c99c3b8c5e45f9452c92058ee0a06a56c59c72c` 的完整对象／Saga 门槛（含三方组用例）、旧 Outbox 复制和预留还原回归均通过。未声称跨库原子提交、任意存储或统一签名候选已验。

`7d390e3`（DC-18/DC-23/DC-54）：V057 可为同一 PostgreSQL 的受信任 Async Inbox 作用域配置共享待确认 RESULT 上限。规范化接受在原事务内绑定并占用一个名额，已接收回执和别名不再扣名额，RESULT 物化沿用绑定，只有原结果确认才释放。两个不同命名空间的真实 Neton 接收端争最后一个名额，一方成功，另一方 503 且无 Inbox、绑定或业务残留；旧未绑定生产者在未满时也被拒。真实发送端提交后截断 ACK、杀进程并重启，原名额不提前释放；另持有准入闸门时原 RESULT 仍可确认释放，拒绝方在空间释放后按原键成功，两笔各生效一次。macOS ARM64 已发布依赖模式 fixture SHA-256 `84c36385e79676589d23535a0d35d14bfb00bf7ff67f4b645d66e0e02eb71ac6` 的共享池专项与既有单作用域并发、RESULT 跨库、旧 schema 拒绝和追踪回归通过；专项纳入 Backend CI。已配置池的作用域目前拒绝通过不保留池状态的迁移入口；不能以此推导共享磁盘或 worker 配额，统一签名候选待验。

`c4ad19a`（DC-33/DC-38）：V058 将 owner 直传原始写回执的对象版本与摘要原子绑定，数据库拒绝重写，按 key 读取或回收不能处理已绑定的行。真实 Neton HTTP、PostgreSQL 16.9 和启用版本控制的 MinIO `9e49d5e` 验证：同 key 的两个版本字节相同，撤销旧写凭据、重启后只接受原回执的版本；回收后原版本明确不存在，新版本仍可查，重复回收不发起新的删除。macOS ARM64 已发布依赖模式 fixture SHA-256 `91514cc139be816635c2eae8c8dbd62092c4e5433092f45b8e3dd558ddc1a587` 的完整对象及 Saga 联合门槛通过，存储模块 58 项原生测试通过；版本专项纳入 Backend CI。本轮不覆盖版本化分片、冻结后版本化跨库复制或版本删除中断后的自动接管，统一签名候选待验。

`9481a92`（DC-18/DC-23/DC-35/DC-40/DC-49/DC-50）：V059 使用一个持久计划迁移整池，包括没有消息的作用域、上限和原回执名额。真实 Neton HTTP 与独立 PostgreSQL 16.9 中，一个 Inbox 保持 `RECEIVED`，另一个已执行业务且发送端提交后丢 ACK。部分名册、仅预留的目标写入和活跃 RESULT 租约均被拒；目标激活事务在写入名额时注入故障，所有成员和开放标记回滚。随后丢弃已提交的激活响应并重启，原激活回执和名额可查，旧库拒写；目标沿用已执行项的原始 RESULT 字节，另一项仅执行一次，两方各产生一次业务效果，确认后原名额全部释放。macOS ARM64 已发布依赖模式 fixture SHA-256 `acad094e635c552d985c1d8668ded36df9b2a9066b9e7ca80b80b0e6e1147b3d` 的整池专项、V057、普通 RESULT 跨库以及既有 Inbox 备份和审计隔离回归通过；专项纳入 Backend CI。此证据不覆盖整池再次迁移、业务表同迁或 V059 专用的整池还原；统一签名候选待验。

`eeff6cb`（DC-33/DC-38）：V060 在分片发起前持久化随机标记，Complete 前固定顺序清单。真实 Neton HTTP、PostgreSQL 16.9 和版本化 MinIO `9e49d5e` 验证：请求未到 MinIO 时查不到版本不允许关闭；MinIO 提交后截断成功应答并杀进程，只发出一次 Complete；两个带原标记的候选拒绝绑定，去除冲突后后台重启找回原版本而非同字节新版本。错误摘要、错误句柄、解绑后读取及旧 broker 路径均被拒；原 owner 挂接后可按精确版本读取，回收仅删除原版本。macOS ARM64 最终 fixture SHA-256 `5282d6eec446b4c77a02e94ae0fd27d03dbf9825d2b13d77fe6766c6715f277d` 的直传和分片版本专项通过；新增 owner 读取入口前的 fixture `ea6c45268d668818f65df8923253e2537c10d3c8748662c326b61a61ad2a255d` 完整对象／Saga 联合门槛及旧版分片崩溃恢复回归通过，存储模块 62 项原生测试通过。专项纳入 Backend CI；未验证中断后的精确 DELETE 接管、未知分片发起或终止恢复、冻结后版本化跨库复制；统一签名候选待验。

`f220481`（DC-33/DC-38/DC-41）：V061 在精确 DELETE 前持久化原始尝试和存储身份，恢复只允许在独立执行端静止证明后查询原版本是否缺失，不重发 DELETE。真实 Neton HTTP、PostgreSQL 16.9 和版本化 MinIO `9e49d5e` 的直传与分片各一次：MinIO 已提交 DELETE 但响应扣住时，恢复不触发 GET、排空拒绝；杀进程、回复通道静止后，错误尝试 ID 仍拒绝，普通 404 不结算。后台重启得到匹配 bucket/key 的 `NoSuchVersion` 后原子提交原墓碑和回执，较新的同字节版本保留，探针退场后排空通过。macOS ARM64 fixture SHA-256 `db717cf53502d7450d6155e63f0084f7cd1eb4f3eaac3b3fda224c1345a8c2e0` 的完整对象与 Saga 联合门槛和 64 项原生存储测试通过，专项纳入 Backend CI。不覆盖未发送 DELETE、证明探针本身崩溃后无外部证据的处理或版本化跨库复制；统一签名候选待验。

`f4a270c`（DC-35/DC-41/DC-44/DC-50/DC-51/DC-53）：V062/V063 将直传与受控分片的原始版本、owner、摘要、存储和保留期绑定到源封存清单。真实 Neton HTTP、独立 PostgreSQL 16.9 与两套 MinIO `9e49d5e` 验证：源冻结并获独立隔离证明后才发布，旧凭据无法 PUT 或删除精确版本，目标只 GET 已封存版本而不是内容不同的新版本。源控制者在隔离确认期间过期、目标控制者在 GET 期间被接管均拒绝旧提交。目标批次故障不留回执、绑定或游标，owner 安装失败不激活；通用退役和激活无法绕过原证明，完整清单封存才允许退役。丢弃激活响应并重启后按原计划恢复同一回执、批次和 owner，不再 GET 或 PUT。macOS ARM64 已发布依赖模式 fixture SHA-256 `cd377578cca4d5f038de1c09d4ee3f09bcb48579b8b95a10def3f3762548a7ee` 的精确复制专项、完整对象与 Saga 联合门槛及 V059 整池迁移回归通过，专项纳入 Backend CI。本轮新 profile 为独立切换，不覆盖同组 Saga／Outbox 的版本化载荷成员、混合管理型库存或统一签名候选。

`b378151`（DC-21/DC-39/DC-41/DC-50/DC-51）：V064 将冻结后精确复制的直传／分片载荷加入原多资源屏障，与真实 Outbox 续接及活跃串行 Saga 同计划验收。真实 Neton HTTP、独立 PostgreSQL 16.9 和两套 MinIO `9e49d5e` 验证：本地封存未绑定组、错误成员或组摘要、缺少对端退役及通用激活均不能开放载荷目标。Outbox 先开放后 Saga 仍为 STANDBY；载荷 owner 安装故障整笔回滚；随后丢弃激活响应并重启，即使对端证据地址不可达也返回原回执，不重复制、不重装 owner。Saga 只在两项原组回执可查时最后开放，未兑换 Outbox 预留仅在新权威生效一次。对就绪与已激活目标分别实际 `pg_dump` / `pg_restore`：封存保留原证据和 owner，但拒绝权威查证、激活和对象读取。macOS ARM64 fixture SHA-256 `6088962f7e199cd672461eff42e68848748349cb91e50f834738bf5859ba400f` 的完整对象与 Saga 门槛通过；专项纳入 Backend CI。不是跨库原子开放，不覆盖混合管理型库存或统一签名候选。
