# Neton 1.2.0 组合验证与剩余门槛

本轮源码：框架 `ae1d5afb5f3f1006612a62398244ff2ea978293f`，macOS ARM64 原生 debug，使用已发布的协议依赖（`netonstream.local=false`），未发版。此页记录同一提交的本机组合回归，不替代 §13 发布验收。

| 项目 | 已有证据与当前边界 |
|---|---|
| N12-01 | 记录源码、运行平台和依赖来源；本轮未重跑最低工具链及签名候选的全平台矩阵。 |
| N12-02 | 应用 Manifest 与已编译路由投影已有实现（`37dcce7`）；本轮未重跑 Linux Native KSP 的生产增量矩阵。 |
| N12-03 | 已有生产 OpenAPI bundle、链接产物绑定与签名候选入口（`cb60060`、`0d72997`）；本轮未消费签名候选重验 OA-01～28。 |
| N12-04 | 本机 Core/HTTP/WebSocket 回归；真实管理员/会员与 Windows、Linux 的 WS-AUTH 门槛要以目标 runner 的报告为准。 |
| N12-05 | 有界路由诊断与受信 HTTP 跨服务关联：两个真实监听器、并发跨 dispatcher、入站/出站尝试/下游父子 ID、拒绝畸形或重复传播头。未验自动重试/后台投递追踪、全链路导出器及发布级开销。 |
| N12-06 | 实际 TLS 节点摘除：新请求不再到已摘除节点，已入场请求可排空；刷新仍由请求触发或生命周期显式调用。 |
| N12-07 / N12-10 | 现有真实 HTTP/PostgreSQL/MinIO 故障回归。动态验收范围和仍未闭环的条目见 [DC-01～54 台账](2026-12-01-n12-durable-matrix.md)；历史组合构建不替代完整验收。 |
| N12-08 | 未取得发布级隔离负载证据。普通 HTTP、WebSocket 和多服务混合负载须按预先固定的硬件、负载和阈值比较，不能用 debug 测试代替。 |
| N12-09 | ACL 隔离的 Consul 与两个真实 Neton 进程，验证注册、续租断网、TTL 过期、恢复、滚动摘除；未视为多 agent 或跨平台结论。 |
| N12-11 | 真实 HTTP/PostgreSQL 单流 CQRS 投影通过：重复、乱序、重建代次与原子切换；不宣称通用事件溯源。 |
| N12-12 | 已有隔离 PostgreSQL/Consul/MinIO 与进程故障夹具；未完成签名候选跨平台统一门槛。 |
| N12-13 | [外部网关比较](2026-12-01-n12-gateway.md) 是调研与烟测，不等于发布自研网关。 |
| N12-14 | 同一构建重跑两个 Neton 进程的 CFG-01～05，覆盖旧请求、原定重试、迟到响应与滚动重启。 |

| 可执行文件 | SHA-256 |
|---|---|
| `durable-dc03.kexe` | `dc73498c83489281c4114d9c55ce80e330ea5ddafdce6975768576293f1f0fb2` |
| `external-config-contract.kexe` | `bddb757ad6e518387ea781a7135d94e49a8f2311c4fda6c8d7f41e626664df3e` |

Core 97、HTTP 328、WebSocket 64，本机均通过；Core/HTTP ABI 对照通过，不用 ABI 检查替代 Windows 或 Linux 运行验证。对应的 [Backend CI](https://github.com/netonframework/neton/actions/runs/46521709564) 与 [外部配置工作流](https://github.com/netonframework/neton/actions/runs/46521709691) 已触发，未据此宣称全平台通过。

后续 `ffd2bdc` 仅在原 URL 明确返回 Maven Central 429 时有限重试，不更换制品、仓库或校验。之前 `901ff1d` 的 Linux Durable/Saga 和三平台签名候选应用通过；两个被 429 拦截的作业在 `ffd2bdc` 的 [依赖基线](https://github.com/netonframework/neton/actions/runs/47261805243/job/144802800244) 和 [ARM64 传输构建](https://github.com/netonframework/neton/actions/runs/47261805243/job/144802800561) 复跑通过。两份提交不是同一个签名候选。

`a300ca7` 的两点增量：

- N12-05：两个真实本机 Neton 监听器，第一次尝试明确 503，第二次成功。两次尝试保留同一个 operation/trace、使用不同 span，对端父 span 与尝试一致；不传播 baggage/tracestate。未验持久后台投递追踪或发布级开销。
- N12-08：`tools/ci/release_perf_gate.py` 校验预先固定的计划摘要、签名候选及实际链接清单、服务端和压测端隔离、交替 A/B、普通 HTTP / WebSocket / 多服务混合三种负载。15 项门禁测试通过；未提供独立机器上的真实性能样本，故未通过发布级性能门槛。

复核 [`a300ca7` Backend CI](https://github.com/netonframework/neton/actions/runs/47262991136) 的最终结果：汇总门槛、Linux Durable/Saga、签名候选和三个系统上的候选应用均通过。该历史候选不代表后续源码通过统一发布验收。

`59d9261` N12-05：Outbox 在同一提交中保存已校验的追踪 ID 和原操作 span ID，迁移保留两者，重复提交不覆盖。真实 Neton HTTP/PostgreSQL 验证 503、接收已提交后发送进程强杀及重启重投的完整序列；每次尝试 span 不同，父 span 始终是原操作，原始消息和回执不变，接收业务只执行一次。未显式选入的对端不收到传播头；不持久化 baggage、tracestate 或认证头。不替代全后台组件和发布级开销验收。

`d6fb588`（N12-03 候选门槛）：公开应用入口仅在 Gradle 任务开始前确认原 Maven Central 请求返回 429 时有限重试，保留每次日志，不替代签名或应用验收。候选相关 40 项测试通过，含插件解析的实际日志格式、次数耗尽和非 429/任务已开始不重试。使用 `5a982fa` 的[已签名 CI 候选](https://github.com/netonframework/neton/actions/runs/47946038629) 本机复跑 macOS ARM64：两次链接、两轮健康与正常退出、OpenAPI 3.2.1 外部校验和生成客户端 HTTP 往返通过，bundle SHA-256 `db054d6a54c3f601270a46f311576d49afceec95e049c022dda0b54ef4e67cf8`。不替代新提交的 Linux/Windows 或统一候选性能验收。

`d6fb588` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47952001232) 中三平台公开应用候选和 Linux Durable 均通过；公开依赖基线被新增测试夹具误改全局 `time.sleep` 拦截，Linux 的子进程内部等待误计为候选重试。`a976a93` 将替换限制在候选重试模块，保留同样的断言与生产门槛；本机 40 项通过，新一轮 Linux 尚待复验。
