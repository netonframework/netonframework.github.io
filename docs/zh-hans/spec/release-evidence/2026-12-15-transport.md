# 1.2.0 锁定源码与本机 HTTP 基线

## 源码与执行范围

[Neton 7ab5e8e6](https://github.com/netonframework/neton/commit/7ab5e8e6) 锁定 IO ad7f0550、HTTP b1a92f37、TLS a7021892、WebSocket eef3db25 和 OpenSSL 7e1ae0f4。独立检出六仓，执行 checkout-protocols.sh 验证完整 SHA 和工作树。macOS ARM64、Apple M1 Max、JDK 17、Kotlin 2.5.0，使用已有 Gradle 依赖缓存。126 个任务全部执行，HTTP 348、WebSocket 64 无失败和跳过。OpenSSL 4.1.0 从源码构建。独立构建目标仍沿用各库配置。

```sh
bash tools/ci/checkout-protocols.sh
./gradlew --offline --warning-mode=fail -Pnetonstream.local.openssl=true \
  :examples:bench:linkReleaseExecutableMacosArm64 :neton-http:macosArm64Test :neton-websocket:macosArm64Test
```

## 本机回环测量

b1 在上述提交运行。b2 同步至 [04dc9c06](https://github.com/netonframework/neton/commit/04dc9c06)，重新执行链接任务，两次 Release 二进制 SHA-256 均为 `fdeae947ad8f359b2c1d561609d35cc15788542db0c33848232cc407f5a3d799`。不包含后续诊断示例改动。

服务端与 ApacheBench 2.3 同机，分别启动独立进程，监听 127.0.0.1:18992。先验证响应对象，每端点预热 1 万次。每轮每端点 5 万次，Keep-Alive 并发 32，交替先后顺序。/plaintext 也使用 JSON 包装。记录 [逐轮样本](./2026-12-15-transport.csv)，每一组后静默 1 秒采样。首两行是各次运行的预热。b2 增加约 50 ms 间隔的 RSS 采样。采样最大值不代表精确峰值。

| 批次 | 每端点轮数 | /plaintext 中位 req/s | /json 中位 req/s | 两端点各轮 P99 最大值 | 失败及非 2xx |
|---|---:|---:|---:|---:|---:|
| b1 | 5 | 79,387 | 79,512 | 3 ms | 0 |
| b2 | 30 | 79,173 | 79,010 | 3 ms | 0 |

两次共 350 万正式请求。b1 预热后 RSS 40,576 KiB，结束 5 秒后 49,376 KiB。b2 预热后 42,784 KiB，负载期间最高采样 62,992 KiB，结束 15 秒后 48,432 KiB。b2 首末各 10 组空闲 RSS 中位数分别为 47,240 和 50,240 KiB，上升 2.93 MiB。两次所有空闲采样均为 34 个数字文件描述符、1 个网络 socket，SIGTERM 后退出码均为 0。

结果用于后续同机同参数比较。没有旧版本 A/B、独立压测机、WebSocket 吞吐或 24 小时长稳证据，不能据此认定性能提高、内存无泄漏或发布门禁完成。

## 诊断与远端验收

[跨层运行示例](../runtime-contracts.md) 以 Actor 678001b8、msgtrans 3e6a1660、IO ad7f0550 运行。macOS ARM64 默认模式和观察器故障模式交替各 20 次通过，覆盖消息、Actor、IO 和 RPC。运行时示例改动见 [74dafb42](https://github.com/netonframework/neton/commit/74dafb42)，按默认与 --fail-observers 两种参数执行。

[Backend CI](https://github.com/netonframework/neton/actions/runs/49495945738) 和 [Consul 实例契约](https://github.com/netonframework/neton/actions/runs/49495945679) 独立记录。DC-11 真实主机调时缺少隔离虚拟机，保留待验。数据库时钟注入仅覆盖 SQL 路径。

## 首次远端验证和纠正

- [真实 Consul 双实例](https://github.com/netonframework/neton/actions/runs/49495945679/job/152373867321) 通过授权拒绝、TTL 过期及恢复，CFG-01～05 包括分区、无效后继、迟到响应、请求固定版本和滚动重启。注册与滚动摘除步骤同样通过。
- 04dc9c06 的 [Linux x64 锁定源码](https://github.com/netonframework/neton/actions/runs/49495945738/job/152373868427) 通过。Windows 首次检出失败，CRLF 文件本机复现提交号尾随回车。[b3de218d](https://github.com/netonframework/neton/commit/b3de218d) 去除末尾回车并要求完整 40 位提交号，LF 与 CRLF 都与五个远端 HEAD 匹配。该提交的 [Windows x64 锁定源码](https://github.com/netonframework/neton/actions/runs/49497416988/job/152378885972) 通过，Linux 复跑在生成 XML 前失败。macOS 独立检出重跑 Core、Net、HTTP、WebSocket 合计 557 项无失败和跳过。
- 04dc9c06 的 Debug 前置作业失败造成 Release 跳过。b3de218d 的 Debug 作业通过，Release 在构建步骤失败。[1d390b92](https://github.com/netonframework/neton/commit/1d390b92) 改为独立构建固定版本 MinIO 与 Release，配对成本、热点读取、SQL 时钟跳变分开验收。

## 同修订复验 1d390b92

[Linux x64](https://github.com/netonframework/neton/actions/runs/49498872302/job/152383906195) 和 [Windows x64](https://github.com/netonframework/neton/actions/runs/49498872302/job/152383905465) 的锁定源码作业均成功。分别执行 Core、Net、HTTP 和 WebSocket 的原生测试任务。macOS ARM64 独立检出同修订强制重跑 135、10、348、64 项，共 557 项，零失败和跳过。三个平台使用相同协议锁。macOS 额外启用了 OpenSSL 源码替换，Linux 和 Windows 仅替换 IO、HTTP、TLS、WebSocket。

[Linux Release DC-45](https://github.com/netonframework/neton/actions/runs/49498872302/job/152383905948) 分别执行 --paired-postgres 和 --minio-only。两步均成功。前者每组 128 请求、并发 16、九个变体、四轮交替。后者阻塞 16 个并发读者，验证超额拒绝、回收互斥、释放后的内容与清理。原始证据在 durable-release-cost 作业附件，独立于本机 HTTP 测量。

[分片上传恢复](https://github.com/netonframework/neton/actions/runs/49498872302/job/152388687931) 在本次运行失败，[上一修订](https://github.com/netonframework/neton/actions/runs/49497416988/job/152383410709) 通过。作业日志下载返回 403，失败根因待查。另有 [Linux ARM64 KSP 增量](https://github.com/netonframework/neton/actions/runs/49498872302/job/152383905476) 和 [发布依赖基线](https://github.com/netonframework/neton/actions/runs/49498872302/job/152383905461) 失败。上述局部通过不代表整个工作流成功。

### DC-45 四轮中位数

数据来自同一 Linux Release 作业的公开注解。SQL 和 WAL 按每组 128 次请求统计，耗时为毫秒。槽位列对应 slotAdmission。

| 路径 | 槽位 | SQL | 语句 WAL 字节 | P99 | 请求/秒 |
|---|---|---:|---:|---:|---:|
| no-schema | 关 | 384 | 18028.0 | 18.51 | 2151.35 |
| plain | 关 | 384 | 17436.0 | 16.21 | 2171.60 |
| status | 关 | 640 | 16884.0 | 42.27 | 889.09 |
| join | 关 | 1289 | 143564.0 | 77.80 | 365.88 |
| join | 开 | 1289 | 211585.0 | 57.79 | 631.65 |
| batch | 关 | 3977 | 1079456.0 | 201.64 | 96.77 |
| batch | 开 | 3977 | 1527513.5 | 122.36 | 191.56 |
| batch-join | 关 | 3977 | 1098992.0 | 200.41 | 96.70 |
| batch-join | 开 | 3977 | 1541476.5 | 122.53 | 193.92 |

批量 JOIN 在本次负载下，槽位准入开启后吞吐中位数约为原来的两倍，语句 WAL 增加约 40%。两组 SQL 数相同。测试未覆盖生产争用与容量分布，不据此改变默认策略。MinIO 读者路径覆盖读取、拒绝与 GC，nd_payload_reader 语句统计差值为 70 次、52 行、9,866 字节 WAL。

同一作业的 DC-11 断网 300 秒、发送库 SQL 时钟多次跳变通过。未调整宿主机时钟，真实主机验证按约定保留待验。

相同修订的 [Objects 联合切换](https://github.com/netonframework/neton/actions/runs/49498872302/job/152388687855) 和 [Result](https://github.com/netonframework/neton/actions/runs/49498872302/job/152388687867) 均通过。分片上传恢复具有独立的验收条件。

[Delivery](https://github.com/netonframework/neton/actions/runs/49498872302/job/152388687871) 与 [Saga](https://github.com/netonframework/neton/actions/runs/49498872302/job/152388687954) 也通过。Durable 共 7 项，含新增的 Release 作业，6 项通过、Uploads 失败。
