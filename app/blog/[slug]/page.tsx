import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import MarkdownContent from "@/components/MarkdownContent";
import { getMarkdownPost, getMarkdownSlugs } from "@/utils/blog";

export const dynamicParams = false;

export function generateStaticParams() {
  const slugs = getMarkdownSlugs();
  // Next's static export requires at least one param for a dynamic route.
  // When no markdown posts exist yet, emit a placeholder that resolves to 404.
  return (slugs.length > 0 ? slugs : ["no-posts-placeholder"]).map(
    (slug) => ({ slug })
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getMarkdownPost(slug);
  if (!post) return {};
  const title = `${post.title} - LLM Admin`;
  const socialImage = post.cover
    ? post.cover.startsWith("http")
      ? post.cover
      : `https://llmadmin.dev${post.cover}`
    : "/og-image.png";
  return {
    title,
    description: post.excerpt,
    keywords: ["LLM Admin", ...post.tags],
    authors: [{ name: "LLM Admin" }],
    metadataBase: new URL("https://llmadmin.dev"),
    alternates: { canonical: `/blog/${post.slug}` },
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
      title,
      description: post.excerpt,
      url: `https://llmadmin.dev/blog/${post.slug}`,
      siteName: "LLM Admin",
      images: [
        {
          url: socialImage,
          width: 1200,
          height: 675,
          alt: post.title,
        },
      ],
      locale: "zh_CN",
      type: "article",
      publishedTime: `${post.date}T00:00:00.000Z`,
      authors: ["LLM Admin"],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: post.excerpt,
      images: [socialImage],
    },
  };
}

export default async function MarkdownBlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getMarkdownPost(slug);
  if (!post) notFound();

  const socialImage = post.cover
    ? post.cover.startsWith("http")
      ? post.cover
      : `https://llmadmin.dev${post.cover}`
    : "https://llmadmin.dev/og-image.png";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    inLanguage: "zh-CN",
    keywords: post.tags.join(", "),
    articleSection: "博客",
    datePublished: post.date,
    dateModified: post.date,
    timeRequired: `PT${Math.max(
      1,
      Number.parseInt(post.readTime, 10) || 1
    )}M`,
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
      "@id": `https://llmadmin.dev/blog/${post.slug}`,
    },
    image: socialImage,
  };

  return (
    <main className="min-h-screen bg-[#f9f9ff] text-[#151c27]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navigation />
      <article className="max-w-[780px] mx-auto px-4 md:px-6 py-32">
        <header className="mb-12">
          <div className="flex items-center gap-3 mb-6 flex-wrap">
            <time dateTime={post.date} className="text-sm text-[#5c5f5e]">
              {post.dateLabel}
            </time>
            <span className="text-sm text-[#5c5f5e]">·</span>
            <span className="text-sm text-[#5c5f5e]">
              阅读约 {post.readTime}
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-[#151c27] leading-tight">
            {post.title}
          </h1>
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-5">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs font-mono px-2 py-1 rounded bg-[#f0f7ee] text-[#154212]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </header>

        <div className="w-full h-px bg-[#72796e]/10 mb-10" />

        {post.cover && (
          <img
            src={post.cover}
            alt={post.title}
            className="w-full rounded-2xl border border-[#72796e]/10 mb-10"
          />
        )}

        <MarkdownContent content={post.content} />
      </article>
      <Footer />
    </main>
  );
}
