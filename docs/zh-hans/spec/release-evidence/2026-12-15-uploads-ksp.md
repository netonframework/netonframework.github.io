# 1.2.0 Uploads 和 Linux ARM64 增量验证

## 失败证据与修复范围

[初次 Uploads](https://github.com/netonframework/neton/actions/runs/49498872302/job/152388687931) 在分片崩溃恢复步骤退出 1，公开日志未给出内部异常，不能将根因定为网络限流。原先同一套测试已经随 Linux 产物归档并校验 SHA-256，分片和直接上传仍会分别启动 Gradle。现在两者直接使用该归档里的 test.kexe，保留测试过滤、执行标记、真实数据库检查、进程崩溃恢复及 MinIO 独立核验。手工运行的 Gradle 入口保持兼容。

[第一轮 Uploads](https://github.com/netonframework/neton/actions/runs/49505708560/job/152412236537) 的分片崩溃恢复和直接上传均通过。[该轮 ARM64](https://github.com/netonframework/neton/actions/runs/49505708560/job/152407190952) 的首次构建日志检测到 Maven Central 429。早期测试模拟的 modify 编译错误也被误报为作业注解，实际失败发生在 clean。后续仅从主入口发布真实失败。Linux CI 遇到首次构建限流时保留失败记录，按相同 Git SHA 重新检出，最多四次。不得把中途失败的增量序列清理后当作一次成功运行。

[第二轮 ARM64 交叉构建](https://github.com/netonframework/neton/actions/runs/49507267248/job/152412539967) 通过，同轮 Durable 上游构建失败，未运行 Uploads。后续将 Durable 的构建和执行分步，ARM64 原生执行仅依赖本目标的交叉构建。其余平台仍属于发布门禁。

## 本机回归

macOS ARM64、JDK 17。KSP 85、Saga 27、Durable 10 项测试通过。两次独立检出的 clean、no-op、add、modify、delete 均编译、链接并运行成功。另有 18 项脚本测试通过，含限流分类、重新检出、拒绝额外任务、空跑时缺少标记及测试过滤。拆分后的 Native 链接和离线 Saga 测试也通过。本机单元测试不作为 Linux MinIO 或 ARM64 执行证据。

[6bc7c59d 的 Uploads](https://github.com/netonframework/neton/actions/runs/49509431266/job/152425107356) 再次通过。[ARM64 交叉构建](https://github.com/netonframework/neton/actions/runs/49509431266/job/152419988086) 的 clean 仍报 429，Gradle 将依赖解析错误归入失败任务，旧条件阻止了新检出。10c20f15 单独识别带有限流与依赖解析错误的失败任务。连续三次确认限流后，最后一次允许切换到发布规则已接受的 repo1.maven.org，仅限本轮 KSP 项目依赖。编译或链接错误、增量阶段失败不重试。本机强制备用地址首次遇到 TLS 握手中断，随后独立重新检出，五个阶段全部执行通过。

## 同一提交验收

[10c20f15 的 Backend CI](https://github.com/netonframework/neton/actions/runs/49511322836) 已完成本轮两个目标的复验。

- [Durable 前置作业](https://github.com/netonframework/neton/actions/runs/49511322836/job/152426519373) 和 [Uploads](https://github.com/netonframework/neton/actions/runs/49511322836/job/152433004928) 通过。Linux 共享归档校验、真实 PostgreSQL 与 MinIO 分片崩溃恢复、直接上传闭环分别成功。
- [Linux ARM64 交叉构建](https://github.com/netonframework/neton/actions/runs/49511322836/job/152426519249) 和 [原生执行](https://github.com/netonframework/neton/actions/runs/49511322836/job/152432190048) 均通过。原生作业验证候选 SHA、五阶段清单、各二进制 SHA-256 和进程执行标记。Linux x64 和 Windows 增量作业也通过。该轮未观察到备用地址重试注解，不能将成功归因于地址切换。
- 本轮范围外仍有发布依赖基线、Linux x64 发布制品传输稳定性和签名候选作业失败。本记录不用于声明整个版本可发布。
