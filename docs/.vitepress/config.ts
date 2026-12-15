import { defineConfig } from "vitepress";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HOSTNAME = "https://neton.tech";
const DOCS_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// locale 路径前缀 → hreflang 值。root locale（英文）没有前缀。
// 增加语言时只改这里：路径用小写（zh-hans），hreflang 用 BCP 47 大小写（zh-Hans）。
// hreflang 必须和 sitemap 里生成的值一致（sitemap 取 locale 的 lang），否则两处信号互相矛盾。
const LOCALES: Array<{ prefix: string; hreflang: string }> = [
  { prefix: "", hreflang: "en-US" },
  { prefix: "zh-hans", hreflang: "zh-Hans" },
];

/** 去掉 locale 前缀，得到各语言共用的相对路径，如 guide/cache.md */
function stripLocale(page: string): string {
  for (const { prefix } of LOCALES) {
    if (prefix && page.startsWith(`${prefix}/`)) return page.slice(prefix.length + 1);
  }
  return page;
}

function sourceFileFor(prefix: string, sharedPath: string): string {
  return join(DOCS_ROOT, prefix, sharedPath);
}

/**
 * 页面源路径（如 zh-hans/guide/cache.md）→ 站点上的规范 URL。
 * 目录索引收敛到 / 结尾：GitHub Pages 会同时以 /guide/ 和 /guide/index.html 返回 200，
 * 静态托管没法 301 掉其中一个，只能靠 canonical 指定哪个是正主。
 */
function urlForPage(page: string): string {
  const html = page.replace(/\.md$/, ".html").replace(/(^|\/)index\.html$/, "$1");
  return `${HOSTNAME}/${html}`;
}

function urlFor(prefix: string, sharedPath: string): string {
  return urlForPage(`${prefix ? `${prefix}/` : ""}${sharedPath}`);
}

// root locale = English（/guide/cache.html），中文走子路径（/zh-hans/guide/cache.html）。

const enGuideSidebar = [
  {
    text: "Getting started",
    items: [
      { text: "Introduction", link: "/guide/" },
      { text: "Framework vs Application", link: "/guide/application" },
      { text: "Quick start", link: "/guide/quick-start" },
      { text: "Application entry (1.2)", link: "/guide/application-entry" },
      { text: "Services and messages", link: "/guide/services" },
      { text: "Payment delivery and typed contracts", link: "/guide/typed-business" },
      { text: "API documentation (proposal)", link: "/guide/api-docs" },
      { text: "Concurrency and backpressure", link: "/guide/concurrency" },
      { text: "Commands and one-shot tasks", link: "/guide/commands" },
      { text: "What Neton gives you", link: "/guide/capabilities" },
      { text: "Project structure", link: "/guide/project-structure" },
    ],
  },
  {
    text: "Core features",
    items: [
      { text: "Routing and controllers", link: "/guide/routing" },
      { text: "Parameter binding", link: "/guide/parameter-binding" },
      { text: "Configuration", link: "/guide/configuration" },
      { text: "Logging", link: "/guide/logging" },
    ],
  },
  {
    text: "Security",
    items: [
      { text: "Security guide", link: "/guide/security" },
      { text: "Admin operation audit", link: "/guide/operation-audit" },
    ],
  },
  {
    text: "Data and caching",
    items: [
      { text: "Database", link: "/guide/database" },
      { text: "Cache", link: "/guide/cache" },
      { text: "Redis and distributed locks", link: "/guide/redis" },
      { text: "Domain events", link: "/guide/events" },
    ],
  },
  {
    text: "Advanced",
    items: [
      { text: "Middleware", link: "/guide/middleware" },
      { text: "Route interceptors", link: "/guide/route-lifecycle" },
      { text: "Deployment and targets", link: "/guide/deployment" },
      { text: "Toolchain known issues", link: "/guide/tooling-known-issues" },
    ],
  },
];

const zhGuideSidebar = [
  {
    text: "入门",
    items: [
      { text: "简介", link: "/zh-hans/guide/" },
      { text: "Framework 与 Application", link: "/zh-hans/guide/application" },
      { text: "快速开始", link: "/zh-hans/guide/quick-start" },
      { text: "应用入口 (1.2)", link: "/zh-hans/guide/application-entry" },
      { text: "服务与消息处理", link: "/zh-hans/guide/services" },
      { text: "支付交付与类型化契约", link: "/zh-hans/guide/typed-business" },
      { text: "API 文档（候选设计）", link: "/zh-hans/guide/api-docs" },
      { text: "并发与背压", link: "/zh-hans/guide/concurrency" },
      { text: "命令行与一次性任务", link: "/zh-hans/guide/commands" },
      { text: "能力总览", link: "/zh-hans/guide/capabilities" },
      { text: "项目结构", link: "/zh-hans/guide/project-structure" },
    ],
  },
  {
    text: "核心功能",
    items: [
      { text: "路由与控制器", link: "/zh-hans/guide/routing" },
      { text: "参数绑定", link: "/zh-hans/guide/parameter-binding" },
      { text: "配置管理", link: "/zh-hans/guide/configuration" },
      { text: "日志系统", link: "/zh-hans/guide/logging" },
    ],
  },
  {
    text: "安全与认证",
    items: [
      { text: "安全指南", link: "/zh-hans/guide/security" },
      { text: "后台操作审计", link: "/zh-hans/guide/operation-audit" },
    ],
  },
  {
    text: "数据与缓存",
    items: [
      { text: "数据库操作", link: "/zh-hans/guide/database" },
      { text: "缓存", link: "/zh-hans/guide/cache" },
      { text: "Redis 与分布式锁", link: "/zh-hans/guide/redis" },
      { text: "领域事件", link: "/zh-hans/guide/events" },
    ],
  },
  {
    text: "进阶",
    items: [
      { text: "中间件机制", link: "/zh-hans/guide/middleware" },
      { text: "路由拦截器", link: "/zh-hans/guide/route-lifecycle" },
      { text: "部署与跨平台", link: "/zh-hans/guide/deployment" },
      { text: "工具链已知问题", link: "/zh-hans/guide/tooling-known-issues" },
    ],
  },
];

function ecosystemSidebar(prefix: string, zh: boolean) {
  const link = (slug: string) => `${prefix}/ecosystem/${slug}`;
  return [
    { text: zh ? "技术栈" : "Technology stack", items: [
      { text: zh ? "全栈概览" : "Overview", link: link("") },
      { text: zh ? "接入与版本" : "Integration and versions", link: link("versions") },
      { text: zh ? "支持与验证" : "Support and validation", link: link("support") },
    ] },
    { text: zh ? "网络与协议库" : "Networking libraries", items: [
      { text: "I/O", link: link("io") },
      { text: "HTTP/1.1 & HTTP/2", link: link("http") },
      { text: "TLS", link: link("tls") },
      { text: "OpenSSL Kotlin", link: link("openssl") },
      { text: "WebSocket", link: link("websocket") },
      { text: "QUIC", link: link("quic") },
      { text: "HTTP/3", link: link("http3") },
    ] },
    { text: zh ? "RPC 与消息" : "RPC and messaging", items: [
      { text: "msgtrans", link: link("msgtrans") },
    ] },
  ];
}

export default defineConfig({
  // 兜底值；每个 locale 用自己的完整标题覆盖（见下方 locales）。
  // 浏览器标签与搜索结果里出现的是那句完整定位，导航栏用 themeConfig.siteTitle 保持短名。
  title: "Neton",
  base: "/",
  lastUpdated: true,
  // Internal contracts/audits stay private to the docs build; public library guides live in ecosystem/.
  srcExclude: ["zh-hans/spec/**", "zh-hans/api/**", "zh-hans/stack/**"],

  sitemap: {
    hostname: HOSTNAME,
  },

  // 各语言版本互指 hreflang，否则搜索引擎会把它们当成重复内容。
  // 只在对应语言的源文件真实存在时才发 alternate——指向 404 比不指更糟。
  transformHead({ page }) {
    const shared = stripLocale(page);
    const tags: Array<[string, Record<string, string>]> = [];

    // 404 页不该声明 canonical——它不是任何 URL 的正主。
    if (page !== "404.md") {
      tags.push(["link", { rel: "canonical", href: urlForPage(page) }]);
    }

    for (const { prefix, hreflang } of LOCALES) {
      if (!existsSync(sourceFileFor(prefix, shared))) continue;
      tags.push(["link", { rel: "alternate", hreflang, href: urlFor(prefix, shared) }]);
    }
    // 语言都不匹配时的兜底，指向 root locale
    if (existsSync(sourceFileFor("", shared))) {
      tags.push(["link", { rel: "alternate", hreflang: "x-default", href: urlFor("", shared) }]);
    }
    return tags;
  },

  markdown: {
    lineNumbers: true,
  },

  themeConfig: {
    socialLinks: [
      { icon: "github", link: "https://github.com/netonframework/neton" },
    ],
    search: {
      provider: "local",
    },
  },

  locales: {
    root: {
      label: "English",
      lang: "en-US",
      title: "Neton - Kotlin/Native Backend Application Framework",
      description:
        "Build backend services and business applications with Kotlin/Native. Neton Framework provides the foundations; Neton Application adds reusable business modules. Native deployment, no JVM required.",
      themeConfig: {
        // 导航栏只放短名；完整定位句留给 <title> 与搜索结果。
        siteTitle: "Neton",
        nav: [
          { text: "Home", link: "/" },
          { text: "Framework", link: "/guide/" },
          { text: "Application", link: "/guide/application" },
          { text: "Architecture & Ecosystem", link: "/ecosystem/" },
          { text: "1.1.2 Stable", link: "/guide/quick-start" },
        ],
        sidebar: {
          "/guide/": enGuideSidebar,
          "/ecosystem/": ecosystemSidebar("", false),
        },
        footer: {
          message: "Neton Framework & Application Documentation",
          copyright: "Copyright 2025-present",
        },
        outline: { level: [2, 3], label: "On this page" },
      },
    },

    "zh-hans": {
      label: "简体中文",
      lang: "zh-Hans",
      link: "/zh-hans/",
      title: "Neton - Kotlin/Native 服务端应用框架",
      description:
        "使用 Kotlin/Native 构建后端服务和业务系统。Neton Framework 提供通用框架能力，Neton Application 提供可复用业务模块。原生部署，无需 JVM。",
      themeConfig: {
        siteTitle: "Neton",
        nav: [
          { text: "首页", link: "/zh-hans/" },
          { text: "应用框架", link: "/zh-hans/guide/" },
          { text: "业务应用", link: "/zh-hans/guide/application" },
          { text: "技术架构与生态", link: "/zh-hans/ecosystem/" },
          { text: "1.1.2 稳定版", link: "/zh-hans/guide/quick-start" },
        ],
        sidebar: {
          "/zh-hans/guide/": zhGuideSidebar,
          "/zh-hans/ecosystem/": ecosystemSidebar("/zh-hans", true),
        },
        footer: {
          message: "Neton Framework 与 Application 文档",
          copyright: "Copyright 2025-present",
        },
        outline: { level: [2, 3], label: "目录" },
        docFooter: { prev: "上一篇", next: "下一篇" },
        lastUpdated: { text: "最后更新" },
        returnToTopLabel: "返回顶部",
        sidebarMenuLabel: "菜单",
        darkModeSwitchLabel: "切换主题",
        langMenuLabel: "切换语言",
      },
    },
  },
});
