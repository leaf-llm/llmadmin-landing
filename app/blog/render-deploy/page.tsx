import type { Metadata } from "next";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "把模型网关搬到 Render 上 - LLM Admin",
  description:
    "从本地网关那条看不见的边界写起：LLM Admin 的 Render 部署能换来什么、又要付出什么——一个可分享的 https 入口，以及免费模板必须交代的取舍。",
  keywords: [
    "LLM Admin",
    "Render 部署",
    "模型网关",
    "AI 网关",
    "render.yaml",
    "OpenAI 兼容",
    "Anthropic 兼容",
  ],
  authors: [{ name: "LLM Admin" }],
  metadataBase: new URL("https://llmadmin.dev"),
  alternates: {
    canonical: "/blog/render-deploy",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "把模型网关搬到 Render 上 - LLM Admin",
    description:
      "从本地网关那条看不见的边界写起：LLM Admin 的 Render 部署能换来什么、又要付出什么。",
    url: "https://llmadmin.dev/blog/render-deploy",
    siteName: "LLM Admin",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "把模型网关搬到 Render 上",
      },
    ],
    locale: "zh_CN",
    type: "article",
    publishedTime: "2026-11-30T00:00:00.000Z",
    authors: ["LLM Admin"],
  },
  twitter: {
    card: "summary_large_image",
    title: "把模型网关搬到 Render 上 - LLM Admin",
    description:
      "从本地网关那条看不见的边界写起：LLM Admin 的 Render 部署能换来什么、又要付出什么。",
    images: ["/og-image.png"],
  },
};

function CodeBlock({ title, code }: { title: string; code: string }) {
  return (
    <div className="bg-[#1a1f2e] rounded-xl overflow-hidden mb-6">
      <div className="flex items-center justify-between px-4 py-2 bg-[#252b3b]">
        <span className="text-xs text-[#8b92a5] font-mono">{title}</span>
      </div>
      <pre className="p-4 overflow-x-auto text-sm leading-relaxed">
        <code className="text-[#c9d1d9] font-mono whitespace-pre text-[13px]">{code}</code>
      </pre>
    </div>
  );
}

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: "把模型网关搬到 Render 上",
  description:
    "从本地网关那条看不见的边界写起：LLM Admin 的 Render 部署能换来什么、又要付出什么。",
  inLanguage: "zh-CN",
  keywords:
    "LLM Admin, Render 部署, 模型网关, render.yaml, OpenAI 兼容, Anthropic 兼容",
  articleSection: "部署指南",
  wordCount: "约 1900 字",
  timeRequired: "PT5M",
  datePublished: "2026-11-30",
  dateModified: "2026-11-30",
  author: {
    "@type": "Organization",
    name: "LLM Admin",
    url: "https://llmadmin.dev",
  },
  publisher: {
    "@type": "Organization",
    name: "LLM Admin",
    url: "https://llmadmin.dev",
    logo: {
      "@type": "ImageObject",
      url: "https://llmadmin.dev/og-image.png",
    },
  },
  mainEntityOfPage: {
    "@type": "WebPage",
    "@id": "https://llmadmin.dev/blog/render-deploy",
  },
  image: "https://llmadmin.dev/og-image.png",
  about: [
    { "@type": "Thing", name: "LLM Admin" },
    { "@type": "Thing", name: "Render" },
    { "@type": "Thing", name: "模型网关" },
  ],
};

export default function RenderDeploy() {
  return (
    <main className="min-h-screen bg-[#f9f9ff] text-[#151c27]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navigation />
      <article className="max-w-[780px] mx-auto px-4 md:px-6 py-32">
        {/* Header */}
        <header className="mb-12">
          <div className="flex items-center gap-3 mb-6 flex-wrap">
            <time dateTime="2026-11-30" className="text-sm text-[#5c5f5e]">
              2026 年 11 月 30 日
            </time>
            <span className="text-sm text-[#5c5f5e]">·</span>
            <span className="text-sm text-[#5c5f5e]">阅读约 5 分钟</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-[#151c27] leading-tight">
            把模型网关搬到 Render 上
          </h1>
        </header>

        {/* Divider */}
        <div className="w-full h-px bg-[#72796e]/10 mb-10" />

        <div className="space-y-6">
          <p className="text-[#151c27]/80 leading-relaxed">
            在自己的机器上跑一个模型网关，是件很自然的事。密钥收在一个地方，客户端只改一行{" "}
            <code className="bg-[#f0f0f0] text-[#333] px-1.5 py-0.5 rounded text-sm font-mono">
              base_url
            </code>
            ，哪个模型便宜、哪个稳定，在路由里写清楚。用着顺手，边界也很清楚：它只属于这台电脑。
          </p>
          <p className="text-[#151c27]/80 leading-relaxed">
            这条边界平时不显眼，遇到几件小事就会露出来。换一台笔记本，配置要再来一遍；想让同事也用同一个入口，得让自己的机器一直开着；在外面用平板试一句提示词，找不到地方填地址；想给别人看一眼效果，总不能让人连进内网。需求都不大，指向的却是同一个问题：入口需要一个地址，而不是本机上的一个端口。
          </p>
          <p className="text-[#151c27]/80 leading-relaxed">
            过去的答案是买一台小服务器。机器本身不贵，贵的是后面那串工序：域名、证书、反向代理、进程守护，再加一个数据库。等这些配完，人已经不太想调模型了。Render 这类平台省掉了机器和网络，但一个能用的部署，仍然要写 Dockerfile、想清楚配置放在哪、鉴权怎么做。
          </p>
          <p className="text-[#151c27]/80 leading-relaxed">
            LLM Admin 现在把这一段收进了仓库。同一个代码库除了桌面端，也能作为网页服务运行；根目录的{" "}
            <code className="bg-[#f0f0f0] text-[#333] px-1.5 py-0.5 rounded text-sm font-mono">
              render.yaml
            </code>{" "}
            就是一份部署蓝图，把仓库复制一份到自己的账号下，再让部署链接指向这份仓库，Render 就会照着它建一个 Docker 网页服务。不用先有服务器，也不用写部署脚本；证书和域名由平台托管，省掉的恰好是最容易出错的那几步。
          </p>

          <h2
            id="what-you-get"
            className="text-2xl font-bold text-[#154212] pt-4"
          >
            部署完成后，你会得到一个网址和一个管理台
          </h2>
          <p className="text-[#151c27]/80 leading-relaxed">
            一个 https 网址，一个管理台，两个自动生成的令牌。服务起来后，
            <code className="bg-[#f0f0f0] text-[#333] px-1.5 py-0.5 rounded text-sm font-mono">
              ADMIN_TOKEN
            </code>{" "}
            和{" "}
            <code className="bg-[#f0f0f0] text-[#333] px-1.5 py-0.5 rounded text-sm font-mono">
              GATEWAY_API_KEY
            </code>{" "}
            在 Render 的环境变量里生成：前者用来登录{" "}
            <code className="bg-[#f0f0f0] text-[#333] px-1.5 py-0.5 rounded text-sm font-mono">
              /public/admin/
            </code>
            ，后者交给调用方。根路径会跳到管理台，健康检查走{" "}
            <code className="bg-[#f0f0f0] text-[#333] px-1.5 py-0.5 rounded text-sm font-mono">
              /admin/health
            </code>
            。整套东西是一个 Node 服务，没有数据库，也没有挂载磁盘，管理台、管理接口和{" "}
            <code className="bg-[#f0f0f0] text-[#333] px-1.5 py-0.5 rounded text-sm font-mono">
              /v1/*
            </code>{" "}
            都由它提供。
          </p>
          <p className="text-[#151c27]/80 leading-relaxed">
            登录后要做的事和桌面端差不多：填供应商的密钥，选模型，指定路由。区别在客户端那一侧——地址从{" "}
            <code className="bg-[#f0f0f0] text-[#333] px-1.5 py-0.5 rounded text-sm font-mono">
              http://127.0.0.1:8700
            </code>{" "}
            换成{" "}
            <code className="bg-[#f0f0f0] text-[#333] px-1.5 py-0.5 rounded text-sm font-mono">
              https://{"<service>"}.onrender.com
            </code>
            ，密钥换成{" "}
            <code className="bg-[#f0f0f0] text-[#333] px-1.5 py-0.5 rounded text-sm font-mono">
              GATEWAY_API_KEY
            </code>
            。按 OpenAI 格式发来的请求走{" "}
            <code className="bg-[#f0f0f0] text-[#333] px-1.5 py-0.5 rounded text-sm font-mono">
              /v1/chat/completions
            </code>
            ，按 Anthropic 格式发来的走{" "}
            <code className="bg-[#f0f0f0] text-[#333] px-1.5 py-0.5 rounded text-sm font-mono">
              /v1/messages
            </code>
            ，两种鉴权请求头都认。
          </p>

          <CodeBlock
            title="bash"
            code={`curl https://<service>.onrender.com/v1/chat/completions \\
  -H "Authorization: Bearer $GATEWAY_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"model":"deepseek-chat","messages":[{"role":"user","content":"Hello"}]}'`}
          />

          <h2
            id="tradeoffs"
            className="text-2xl font-bold text-[#154212] pt-4"
          >
            免费模板能跑起来，但记不住配置
          </h2>
          <p className="text-[#151c27]/80 leading-relaxed">
            默认模板的取舍写在明面上：配置存在容器的{" "}
            <code className="bg-[#f0f0f0] text-[#333] px-1.5 py-0.5 rounded text-sm font-mono">
              /tmp/llmadmin/conf.json
            </code>
            ，用量统计也落在容器里。Render 重启服务、重新部署，或者免费实例从休眠中醒来，这个文件都可能不在。模板给你的是“几分钟能跑起来”，不是“放着不用管”。
          </p>
          <p className="text-[#151c27]/80 leading-relaxed">
            自己用，这个代价可以接受：重启后重新填一遍，或者先在设置里导出配置，冷启动后再导入。导出文件里带着供应商的密钥，要按密钥保管。真要长期跑，把{" "}
            <code className="bg-[#f0f0f0] text-[#333] px-1.5 py-0.5 rounded text-sm font-mono">
              CONFIG_STORE
            </code>{" "}
            和{" "}
            <code className="bg-[#f0f0f0] text-[#333] px-1.5 py-0.5 rounded text-sm font-mono">
              USAGE_STORE
            </code>{" "}
            换成{" "}
            <code className="bg-[#f0f0f0] text-[#333] px-1.5 py-0.5 rounded text-sm font-mono">
              postgres
            </code>
            ，填上{" "}
            <code className="bg-[#f0f0f0] text-[#333] px-1.5 py-0.5 rounded text-sm font-mono">
              DATABASE_URL
            </code>{" "}
            即可，表会在第一次启动时自动建好。
          </p>

          <div className="bg-white border border-[#72796e]/10 rounded-xl overflow-hidden soft-shadow">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#72796e]/10 bg-[#f5f5f5]">
                    <th className="text-left px-5 py-3 text-[#5c5f5e] font-medium">
                      项目
                    </th>
                    <th className="text-left px-5 py-3 text-[#5c5f5e] font-medium">
                      文件模式（默认）
                    </th>
                    <th className="text-left px-5 py-3 text-[#5c5f5e] font-medium">
                      PostgreSQL 模式
                    </th>
                  </tr>
                </thead>
                <tbody className="text-[#151c27]/80">
                  <tr className="border-b border-[#72796e]/5">
                    <td className="px-5 py-3">额外资源</td>
                    <td className="px-5 py-3">无</td>
                    <td className="px-5 py-3">一个数据库</td>
                  </tr>
                  <tr className="border-b border-[#72796e]/5">
                    <td className="px-5 py-3">重启后的配置</td>
                    <td className="px-5 py-3">可能丢失</td>
                    <td className="px-5 py-3 text-[#154212] font-medium">保留</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3">适合</td>
                    <td className="px-5 py-3">试用、临时入口</td>
                    <td className="px-5 py-3">长期使用、需要保留配置</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <p className="text-[#151c27]/80 leading-relaxed">
            还有几件事值得提前知道。免费实例空闲一段时间会休眠，下一次请求要等冷启动；模板是单管理员的，没有账号体系，也没有按密钥的配额；文件模式只适合跑一个实例。这些不是缺陷，是模板给自己划的边界，越过这条线就该换配置，而不是换工具。
          </p>
          <p className="text-[#151c27]/80 leading-relaxed">
            如果你只是想看看它长什么样，官网的
            <a
              href="https://llmadmin.dev/"
              className="text-[#154212] underline underline-offset-4 hover:text-[#2d5a27] transition-colors"
            >
              在线演示
            </a>
            就是一个跑在 Render 上的实例，进去点几下，比读文档快。觉得合适，再复制一份仓库部署起来，把地址换成自己的。它不解决所有问题，但至少让“网关只能在本机”这件事，变成了一个可以分享出去的地址。
          </p>

          <div className="space-y-8 pt-2">
            <figure>
              <a
                href="/blog/render-deploy-demo-admin.png"
                target="_blank"
                rel="noopener noreferrer"
                className="block bg-white border border-[#72796e]/10 rounded-xl p-2 soft-shadow hover:border-[#154212]/20 transition-colors"
              >
                <img
                  src="/blog/render-deploy-demo-admin.png"
                  alt="在线演示的管理台：模型路由与活跃供应商，网关地址为 llmadmin-ui.onrender.com"
                  className="w-full rounded-lg"
                  width={1140}
                  height={650}
                />
              </a>
              <figcaption className="text-xs text-[#5c5f5e] mt-3 leading-relaxed">
                演示环境的管理台：路由里是内置的 Mock
                模型，网关地址就是那个 onrender.com 域名。
              </figcaption>
            </figure>

            <figure>
              <a
                href="/blog/render-deploy-demo-key.png"
                target="_blank"
                rel="noopener noreferrer"
                className="block bg-white border border-[#72796e]/10 rounded-xl p-2 soft-shadow hover:border-[#154212]/20 transition-colors"
              >
                <img
                  src="/blog/render-deploy-demo-key.png"
                  alt="演示环境 API Key 面板：网关地址、请求额度 300/300 与生成演示 Key 按钮"
                  className="w-full rounded-lg"
                  width={840}
                  height={560}
                />
              </a>
              <figcaption className="text-xs text-[#5c5f5e] mt-3 leading-relaxed">
                点「获取 Demo Key」打开的演示面板：每个访客一个独立沙盒，300
                次请求额度，用完可以重置。
              </figcaption>
            </figure>
          </div>
        </div>
      </article>
      <Footer />
    </main>
  );
}
