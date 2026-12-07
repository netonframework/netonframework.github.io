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

`7fd96db` 补齐交接前边界测试：可控时钟在尝试许可取得后触发到期或调用方取消，均未调用传输、未重试，下一调用成功取得两个许可。macOS ARM64 全套 334 项及 ABI 检查通过；生产构造器仍用单调时钟。

`d0d2db2` 使用同一虚拟时钟驱动总期限和单次取消：调用方给 125 ms，首轮在 100 ms 取消并清理，次轮在原总期限 125 ms 取消并清理，不启动第三轮，之后新调用可重获两个许可。使用发布版传输依赖在独立 macOS ARM64 工作树重建，HTTP 全套 335 项通过，包括原有真实 Neton TLS 用例。

`f6edea8` 以真实 TLS 转发端和 IPv4/IPv6 两个真实 TLS 上游验证三种明确分配：仅客户端重试、仅转发端重试、两边关闭。上游分别实收 3、3、1 次，两节点均核对原始服务 authority；转发端实收分别为 3、1、1 次。macOS ARM64 HTTP 全套 336 项通过。

`6a7955e` 补两个默认客户端的真实 TLS 负例：GET 收到带 `Location` 的 307 后原样返回，重定向目标实收为零；POST 的请求体已在上游处理、连接在响应前断开时，调用返回网络失败，不重发，也不把失败解释为未处理。随后的探测请求正常返回，两个名额均可继续使用。macOS ARM64 HTTP 全套 338 项通过。

`289fc66` 验证真实 TLS 改址：IPv4 节点返回 503，重试选到目录中的 IPv6 节点，但后者不在既有 egress 允许网段，返回 `TargetRejected(ADDRESS)`，节点实收为零，逻辑调用也未触发第三次尝试。随后同一客户端的探测成功，两个名额仍可用。macOS ARM64 HTTP 全套 339 项通过。

`e036ffb` 验证真实慢节点：首个 TLS 节点收完整个请求后不返回响应，达到 2 秒尝试期限后，客户端用同一次调用的剩余预算选择第二个节点。两个节点各实收一次，健康节点收到原 authority 并返回成功；macOS ARM64 HTTP 全套 340 项通过。上一提交 `289fc66` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47935902238) 与[外部配置工作流](https://github.com/netonframework/neton/actions/runs/47935902430) 已通过，不代表本轮 Linux 实测。

`5a982fa` 验证换节点时重新校验证书：两个真实 TLS 节点都满足 egress，证书主机名相同；首节点的 503 触发重试，次节点因不同信任根被拒绝，未收到 HTTP 请求且没有第三次尝试。显式信任次节点证书后，同一节点可正常服务。macOS ARM64 HTTP 全套 341 项通过。上一提交 `e036ffb` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47941174923) 中 Linux Durable 通过；Linux 公开应用候选在下载 KSP 插件时遇 Maven Central 429，未实跑应用。

这是 §11.6 子场景证据。转发夹具和单层负例不替代生产网关验收；仍需验证网关上的同类负例、发布级快路径 A/B 和统一候选跨平台结果。

## N12-09 / N12-14 配置工作流复跑

`f6edea8` 的 [Backend CI](https://github.com/netonframework/neton/actions/runs/47671790484) 汇总通过；独立 [Consul 工作流](https://github.com/netonframework/neton/actions/runs/47671790599) 在链接前因 Maven Central 429 未开始测试。`f9eede4` 复用现有有界重试入口，仅处理任务开始前的 Central 429，并保存每次 Gradle 输出。注入 429 后确认重试，注入测试失败后确认不重试；macOS ARM64 用发布依赖重新链接（SHA-256 `84235e45f2917f8708dde9c5408516c7f5efc1256128d9449a2d1aebe7fc4997`），真实 Consul 上 CFG-01～05 和真实 Neton 注册、续租、滚动退出全部通过，不替代本轮 Linux 结果。
