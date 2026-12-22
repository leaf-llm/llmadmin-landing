# 博客 Markdown 目录

把文章 `.md` 文件放到这个目录即可，构建时会自动生成列表和 `/blog/<slug>` 详情页。

## 文件名

- 文件名就是默认 URL slug，例如 `deploy-vps.md` → `/blog/deploy-vps`
- 建议使用小写英文字母、数字、`-` 或 `_`
- 跳过 `_` 开头的文件和 `README.md`
- 不要使用 `render-deploy`、`claude-code-backdoor`（这两个是已有内置文章）

## Frontmatter

```md
---
title: "文章标题"
description: "列表页显示的摘要（可选，不填会自动截取正文）"
date: "2026-12-21"
tags: ["LLM Admin", "教程", "部署"]
readTime: "5 分钟"
cover: "/blog/my-cover.png" # 可选，列表封面与分享图
slug: "optional-custom-slug"
draft: false
---

这里是正文，支持标准 Markdown 和 GFM（表格、任务列表、删除线等）。
```

- `title`：必填（不填会退回使用文件名）
- `date`：建议必填，格式 `YYYY-MM-DD`；不填会使用文件修改日期
- `tags`：支持 `["a", "b"]` 或 `a, b` 或 YAML 多行 `-` 列表
- `readTime`：可选，不填会按中文字数和英文词数估算
- `cover`：可选，封面/分享图路径（放 `public/blog/` 后用 `/blog/...`）
- `summary`：可选，`description` 的别名
- `slug`：可选；如果填写会覆盖文件名
- `draft: true`：跳过该文章不构建

## 图片和附件

把图片放到 `public/blog/` 下，Markdown 里用绝对路径引用：

```md
![截图](/blog/my-screenshot.png)
```

外链图片直接写 `https://...`。

## 注意

- 为了安全，Markdown 里的原始 HTML 不会渲染。
- 文章在构建时读取，新增/修改 `.md` 后需要重新 `npm run build` / `npm run deploy`。
- 列表会按日期倒序排列，并和已有内置文章合并展示。
