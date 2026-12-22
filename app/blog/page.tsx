import type { Metadata } from "next";
import Link from "next/link";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { getAllBlogPosts } from "@/utils/blog";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "博客 - LLM Admin",
  description:
    "LLM Admin 技术博客：AI 网关、模型路由、提示工程、安全防护与行业洞察。",
  keywords: ["LLM Admin", "AI 网关", "Claude Code", "提示工程", "安全分析"],
};

const POSTS = getAllBlogPosts();

export default function Blog() {
  return (
    <main className="min-h-screen bg-[#f9f9ff] text-[#151c27]">
      <Navigation />
      <div className="max-w-[900px] mx-auto px-4 md:px-6 py-32">
        <div className="space-y-8">
          {POSTS.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="block bg-white border border-[#72796e]/10 rounded-2xl p-6 md:p-8 soft-shadow hover:-translate-y-1 transition-transform duration-300 hover:border-[#2d5a27]/20 hover:shadow-xl"
            >
              {post.cover && (
                <img
                  src={post.cover}
                  alt={post.title}
                  className="w-full aspect-[16/9] object-cover rounded-xl mb-5 border border-[#72796e]/10"
                  loading="lazy"
                />
              )}
              <div className="flex items-center gap-3 mb-3 flex-wrap">
                <time
                  dateTime={post.date}
                  className="text-sm text-[#5c5f5e]"
                >
                  {post.dateLabel}
                </time>
                <span className="text-sm text-[#5c5f5e]">·</span>
                <span className="text-sm text-[#5c5f5e]">
                  阅读约 {post.readTime}
                </span>
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-[#151c27] mb-3 leading-snug">
                {post.title}
              </h2>
              <p className="text-sm text-[#5c5f5e] leading-relaxed mb-4">
                {post.excerpt}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-mono px-2 py-1 rounded bg-[#f0f7ee] text-[#154212]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </div>
      <Footer />
    </main>
  );
}
