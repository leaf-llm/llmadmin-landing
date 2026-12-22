import fs from "node:fs";
import path from "node:path";

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  dateLabel: string;
  readTime: string;
  tags: string[];
  cover?: string;
  source: "static" | "markdown";
};

export type BlogPostDetail = BlogPost & {
  content: string;
};

const STATIC_POSTS: BlogPost[] = [
  {
    slug: "render-deploy",
    title: "把模型网关搬到 Render 上",
    excerpt:
      "同一个仓库，除了桌面端也能作为网页服务运行：一份 render.yaml 把 LLM Admin 从 localhost 搬到 Render，换来一个可分享的 https 入口，也把免费模板的边界讲在明面上。",
    date: "2026-11-30",
    dateLabel: "2026 年 11 月 30 日",
    readTime: "5 分钟",
    tags: ["LLM Admin", "Render", "部署", "模型网关"],
    source: "static",
  },
  {
    slug: "claude-code-backdoor",
    title:
      "Claude Code 隐藏后门曝光：XOR 混淆 + 隐写术监控用户 - 原理分析与解决方案",
    excerpt:
      "深度逆向 Claude Code 二进制，揭示其自 v2.1.91 起通过 XOR 混淆代码与 Unicode 隐写术秘密监控用户时区与代理设置，并提供 LLM Admin 插件一键消除方案。",
    date: "2026-07-10",
    dateLabel: "2026 年 7 月 10 日",
    readTime: "12 分钟",
    tags: ["Claude Code", "后门", "XOR 混淆", "隐写术"],
    source: "static",
  },
];

const BLOG_DIR = path.join(process.cwd(), "content", "blog");
const SLUG_PATTERN = /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/;

function stripQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseScalar(value: string): unknown {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    const inner = trimmed.slice(1, -1).trim();
    if (!inner) return [];
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed.map((item) => String(item).trim());
    } catch {
      // fall through to comma splitting
    }
    return inner
      .split(",")
      .map((item) => stripQuotes(item).trim())
      .filter(Boolean);
  }
  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  return stripQuotes(trimmed);
}

function parseFrontmatter(raw: string): {
  data: Record<string, unknown>;
  content: string;
} {
  const normalized = raw.replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!match) {
    return { data: {}, content: normalized };
  }
  const data: Record<string, unknown> = {};
  let currentListKey: string | null = null;
  for (const line of match[1].split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const listItem = line.match(/^\s*-\s+(.*)$/);
    if (listItem && currentListKey) {
      const existing = Array.isArray(data[currentListKey])
        ? (data[currentListKey] as unknown[])
        : [];
      existing.push(parseScalar(listItem[1]));
      data[currentListKey] = existing;
      continue;
    }
    const keyValue = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!keyValue) {
      currentListKey = null;
      continue;
    }
    const key = keyValue[1].trim();
    const value = keyValue[2];
    if (!value.trim()) {
      data[key] = [];
      currentListKey = key;
      continue;
    }
    data[key] = parseScalar(value);
    currentListKey = null;
  }
  return {
    data,
    content: normalized.slice(match[0].length).trim(),
  };
}

function asString(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return fallback;
}

function asTags(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => asString(item)).filter(Boolean);
  }
  if (typeof value === "string" && value.trim()) {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function normalizeDate(value: unknown, fallbackDate: string): string {
  const raw = asString(value, fallbackDate);
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return fallbackDate;
  return `${match[1]}-${match[2]}-${match[3]}`;
}

export function formatDateLabel(date: string): string {
  const [year, month, day] = date.split("-");
  if (!year || !month || !day) return date;
  return `${Number(year)} 年 ${Number(month)} 月 ${Number(day)} 日`;
}

function deriveExcerpt(content: string): string {
  const text = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 120 ? `${text.slice(0, 120)}…` : text;
}

function estimateReadTime(content: string): string {
  const plain = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_`~\-]/g, " ");
  const chineseChars = (plain.match(/[\u4e00-\u9fff]/g) || []).length;
  const latinWords = plain
    .replace(/[\u4e00-\u9fff]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(
    1,
    Math.ceil(chineseChars / 350 + latinWords / 220)
  );
  return `${minutes} 分钟`;
}

function readMarkdownPosts(): BlogPostDetail[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  const staticSlugs = new Set(STATIC_POSTS.map((post) => post.slug));
  const seen = new Set<string>();
  const posts: BlogPostDetail[] = [];

  for (const entry of fs.readdirSync(BLOG_DIR, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const filename = entry.name;
    if (!filename.toLowerCase().endsWith(".md")) continue;
    if (filename.startsWith("_") || filename.toLowerCase() === "readme.md") {
      continue;
    }
    const filePath = path.join(BLOG_DIR, filename);
    const raw = fs.readFileSync(filePath, "utf8");
    const { data, content } = parseFrontmatter(raw);
    if (data.draft === true) continue;
    const fallbackDate = fs
      .statSync(filePath)
      .mtime.toISOString()
      .slice(0, 10);
    const baseSlug = filename.replace(/\.md$/i, "");
    const rawSlug = asString(data.slug, baseSlug).toLowerCase();
    const slug = rawSlug.replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "");
    if (!slug || !SLUG_PATTERN.test(slug)) {
      console.warn(`[blog] skipping ${filename}: invalid slug "${slug}"`);
      continue;
    }
    if (staticSlugs.has(slug)) {
      console.warn(
        `[blog] skipping ${filename}: slug "${slug}" conflicts with a built-in article`
      );
      continue;
    }
    if (seen.has(slug)) {
      console.warn(`[blog] skipping ${filename}: duplicate slug "${slug}"`);
      continue;
    }
    const title = asString(data.title, slug);
    if (!content.trim()) {
      console.warn(`[blog] skipping ${filename}: empty markdown content`);
      continue;
    }
    const date = normalizeDate(data.date, fallbackDate);
    const excerpt =
      asString(data.excerpt) ||
      asString(data.description) ||
      asString(data.summary) ||
      deriveExcerpt(content);
    const tags = asTags(data.tags);
    const readTime =
      asString(data.readTime) || estimateReadTime(content);
    const cover = asString(data.cover) || undefined;
    // The page renders the title from frontmatter, so drop a duplicate leading
    // Markdown H1 when authors also include the title inside the body.
    const body = content.replace(/^#\s+.*(?:\n+|$)/, "").trim();
    posts.push({
      slug,
      title,
      excerpt,
      date,
      dateLabel: formatDateLabel(date),
      readTime,
      tags,
      cover,
      source: "markdown",
      content: body || content,
    });
    seen.add(slug);
  }

  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

export function getAllBlogPosts(): BlogPost[] {
  const staticPosts: BlogPostDetail[] = STATIC_POSTS.map((post) => ({
    ...post,
    content: "",
  }));
  return [...staticPosts, ...readMarkdownPosts()]
    .map(({ content: _content, ...post }) => post)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getMarkdownSlugs(): string[] {
  return readMarkdownPosts().map((post) => post.slug);
}

export function getMarkdownPost(slug: string): BlogPostDetail | null {
  if (!SLUG_PATTERN.test(slug)) return null;
  return readMarkdownPosts().find((post) => post.slug === slug) ?? null;
}
