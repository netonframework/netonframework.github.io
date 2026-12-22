# RC-07～11 · 同进程传输与回收

2026-12-18，框架基线 `01a6873b` 加本轮可选探针。Apple M1 Max，macOS 27.2.1 ARM64，Kotlin/Native 2.5.0 Release，JDK 17，正式协议依赖，默认 GC。客户端和服务端共用主机。两次运行各 300 秒，每次 232 轮。仅作为功能回归和本机对照。

## 复跑

在框架根目录运行。Python 使用 websockets 14.1，macOS 读取 lsof，Linux 读取 /proc。保留两个独立的输出文件，避免第二次链接覆盖第一次的记录。

```bash
set -eu
target=macosArm64
task=MacosArm64  # Linux x64 分别使用 linuxX64、LinuxX64
sample=examples/service-http-tcp
mkdir -p build/rc
for enabled in true false; do
  ./gradlew --no-daemon --max-workers=2 -Pnetonstream.local=false \
    -Pservice.websocket="$enabled" ":examples:service-http-tcp:linkReleaseExecutable${task}"
  cp "$sample"/build/bin/"$target"/releaseExecutable/*.kexe "build/rc/$enabled.kexe"
  args=""
  if [ "$enabled" = true ]; then args=--mixed; fi
  python3 -u "$sample/mixed.py" "build/rc/$enabled.kexe" $args --seconds 300 >"build/rc/$enabled.log"
done
```

每轮先跑 HTTP + TCP，再跑该构建的全部协议。每协议一个持久连接、500 次串行请求，同步起跑，轮间最多休息 1 秒。HTTP 读取 /status，TCP 完成 HELLO 后 GET，WebSocket 访问 /probe/status。三个入口共享 StatusLogic，验证返回值。每个协议按自己的活跃时长计速，表中取每轮速率中位数和最差单轮 P99。不能将各行相加推算容量。预热每协议 100 次。短测要求每轮 P99 小于 250 ms、没有错误、轮末 FD 增量不超过 8、RSS 增量不超过 64 MiB。超时、断言失败、进程异常均退出非零。

| 构建与阶段 | HTTP 次/s、P99 ms | TCP 次/s、P99 ms | WS 次/s、P99 ms |
| --- | --- | --- | --- |
| 默认，双协议阶段 | 4580 / 4.179 | 11321 / 3.038 | 未装配 |
| 启用 WS，双协议阶段 | 4709.5 / 3.369 | 11368 / 1.793 | 空闲 |
| 启用 WS，三协议阶段 | 4612.5 / 5.218 | 9131.5 / 0.596 | 8609.5 / 0.494 |

- RC-08/09 三协议阶段每协议 116000 次。另一路 WS 连发 64 次暂不读取，随后中断连接，再中断半帧 TCP。故障时和恢复后各协议再验证 250 次。未证明发送缓冲已饱和。随后复用 smoke，48 个 TCP 客户端共 2400 次 GET，2320 成功、80 BUSY，同期 HTTP 48 次成功。停机时留一个 TCP 半帧，要求 8 秒内正常退出、对端 EOF、两个端口均可重新绑定。
- RC-10 默认和启用 WS 的轮末 FD 最大值均为 43，轮末 RSS 最大值分别为 38768 和 42288 KiB。仅为轮末快照。改用 `--seconds 86400` 可复跑混合长稳，还需检查整段资源趋势、连接、计时器、队列与缓冲回收。Linux 低速 HTTP 继续使用 `tools/ci/http_soak.py`，两组证据各自留档。
- RC-11 默认 11250152 B，启用 WS 11853912 B，增加 603760 B。两次增量构建耗时约 69 秒和 79 秒，缓存状态不同。此处只测可选 WS 装配。AR-13 仍需固定相同驱动、目标、缓存和负载，对类型化协作开关做交替对照。
- RC-07 正式验收需独立 Linux 服务端和压测机，按路线图 §13 预先冻结容量、延迟和资源门槛，记录 CPU 拓扑、quota、worker、GC、CPU/request、分配与错误。示例仅绑定回环，跨机须使用隔离测试网络下的专用部署，禁止直接暴露演示握手。

默认 SHA-256 为 `53a4709e1fb615b869f653122ccaa8bd8c6a14a1ccbeb9d9b9e1e49cf3881954`。启用 WS 为 `6955d6971b11996f11b02e3219c2b4352a821e5dd78cf9675944c20e18ad6dbd`。

## 2026-12-22 · RC-11 / AR-13 支付装配对照

Apple M1 Max、macOS ARM64、Kotlin/Native 2.5.0 Release、JDK 17、PostgreSQL 17。框架 6f5edbe7 和应用 a7dc888 加本轮本地改动，finance 69f93b9691f5f471b420c60d995f89b17babb548。按应用 tests/typed/README.md 的 PAYMENT_COST=1 复跑。三组保留相同依赖，用生成的 Controller 经 GET /cost/1 查询真实 finance moneyDeliveryOf，校验 RED_PACKET。ws 仅启用 websocket，typed 启用配置校验和 KSP 事件订阅。分别和 base 比较，未施加 WS 会话或事件投递负载。

消费工程清理后关闭构建缓存，依赖已预热。每组各测一次完整构建及修改一行就绪响应后的重建，均含链接，检查重建摘要变化。运行使用首次构建产物。分阶段计时归 B7。

| 组合 | 清理后 s | 重建 s | 字节 | SHA-256 |
| --- | ---: | ---: | ---: | --- |
| base | 58.682 | 55.971 | 13686744 | `df4703794dde36e6a812bc0e84306827e05d1a2a184f31ad161364901d903f7e` |
| ws | 59.489 | 60.744 | 14004952 | `abb9c704f5d139677d16ba24663d3df52eb65218682e4f62327220b2e4ec8358` |
| typed | 64.744 | 64.314 | 13781832 | `85a47679a880b79f3f2112f419002451d55b5616a7948c0298ef5f6dd39d9927` |

每组启动三个独立进程，各预热 100 次再串行测 1000 次，每次新建 HTTP 连接。下表按轮次列出，括号内为三轮中位数。RSS 取各轮采样中位数。

| 组合 | 请求/s | P99 μs | RSS KiB |
| --- | --- | --- | --- |
| base | 2085.3 / 2486.8 / 2486.4 (2486.4) | 957.167 / 763.708 / 864.25 (864.25) | 33224.0 / 33848.0 / 33944.0 (33848.0) |
| ws | 2145.3 / 2367.3 / 2115.0 (2145.3) | 935.792 / 839.792 / 1125.042 (935.792) | 33768.0 / 33288.0 / 34048.0 (33768.0) |
| typed | 2251.3 / 2526.2 / 2492.9 (2492.9) | 954.75 / 836.75 / 789.75 (836.75) | 34064.0 / 34232.0 / 33960.0 (34064.0) |

9000 次测量均成功。9 次退出码均为 0，最长退出 0.128 秒，销毁测试库前确认端口关闭、数据库连接清零。同机短测仅说明装配代价，不能推断峰值、长期内存趋势或跨机性能。RC-07、RC-10 另验。
