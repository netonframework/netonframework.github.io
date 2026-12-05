# N12 本机组合验证：节点摘除、注册与投影

这是实现增量证据，不是发布验收。框架源码为 `3dc1388` 加本轮尚未提交的改动。macOS ARM64，使用已发布协议依赖，Consul 1.16.2、PostgreSQL 16.9。没有推送或发布。

| 项目 | 实际验证 | 范围限制 |
|---|---|---|
| N12-06 | 两个真实 TLS origin 绑定同一逻辑服务的 IPv4、IPv6 地址；旧节点先接收请求并挂起。新快照摘除旧节点后，新请求只到替代节点，原请求仍完成；另有过期强关和空快照拒绝的可控时序测试 | 採用请求触发或由生命周期显式调用 `refresh()`，不宣称具备后台订阅；未跑发布级负载 |
| N12-09 | 一个 ACL 默认拒绝的隔离 Consul agent、两个真实 Neton 实例；目录读权限不能注册。只断开 A 的续租链路，A 过期、B 继续服务；恢复 A 后重新出现。滚动退出时先看到目录撤出，已进入的请求仍完成，替代进程使用新 ID。Neton 自己的读取器也核对初始成员和过期后的目录 | 未验证多 Consul agent 故障转移、远程 TLS 与 Linux runner |
| N12-11 | 真实 Neton HTTP / PostgreSQL；重复返回原回执，乱序回滚 Inbox，冲突与不兼容 schema 被拒。重建版本不覆盖读头，重启后仍不可见；追上权威版本才原子切换，旧代次不能再推进 | 单流、单权威库的有界示例，不是事件溯源或通用投影调度器 |

本机同批回归：Core 97、HTTP 326、WebSocket 64，无失败；Core/HTTP ABI 只增不删，检查通过。CFG-01～05、DC-01/DC-03 和现有八个 Saga HTTP 场景通过，**不等于 DC-01～54 已全部验收**。

| 本机 debug 二进制 | SHA-256 |
|---|---|
| `external-config-contract.kexe` | `3be1848a1791d934590dc5734bd6ce8bfeb3a5360ca6f4e923dee625d1cd8902` |
| `durable-dc03.kexe` | `0a295d2f49516d18c134997e30def35c4fca8dabb623c4f60ae221c0e9926cb7` |

复跑入口位于框架的 `tools/ci/consul_neton_contract.py`、`tools/ci/cqrs_projection_contract.py`。Consul 与 CQRS 已接入现有 Linux 工作流，本次只记录本机实测。跨服务追踪、完整 Durable/Saga 矩阵、发布级隔离性能对照及同一候选的跨平台统一验收仍未完成。

## N12-06 出站双限额增量

框架 `58f006c` 为 `ReliableHttpCalls` 增加可选的 `maxInFlightAttempts`，保留原构造签名和默认单次尝试。不配置时不创建第二个许可器；未包装客户端、入站拦截器和鉴权链未改动。逻辑许可覆盖退避与收尾，尝试许可只覆盖传输及其本地收尾；两种准入失败分开报告，不重试。

macOS ARM64 使用发布版传输依赖运行 `:neton-http:macosArm64Test`，332 项通过；`:neton-http:checkKotlinAbi` 通过。真实 Neton TLS origin 验证尝试满额时第二个请求未到达上游、归还后可继续。可控传输另验证等待取消清理时不借出许可、退避时尝试许可已归还但逻辑许可仍被占用，以及取消退避后不再请求。

这是 §11.6 子场景证据。传输交接前的取消和期限还缺可控时钟的边界测试；真实网关加两个上游的重试责任分配、客户端和网关不叠加重试、发布级快路径 A/B 与统一候选跨平台验收仍待完成。
