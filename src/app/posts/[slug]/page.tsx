import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SimpleMarkdown from "@/components/SimpleMarkdown";

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: post, error } = await supabase
    .from("posts")
    .select("title, content, summary, created_at, updated_at")
    .eq("slug", slug)
    .eq("visibility", "public")
    .eq("is_published", true)
    .single();

  if (error || !post) {
    console.error("读取文章失败:", error);
    notFound();
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <main className="mx-auto max-w-3xl px-6 py-20">
      <div className="mb-8">
        <h1 className="text-4xl font-bold">{post.title}</h1>
        {post.summary && (
          <p className="mt-4 text-lg text-gray-600">{post.summary}</p>
        )}
        <div className="mt-4 text-sm text-gray-500">
          <span>发布于 {formatDate(post.created_at)}</span>
          {post.updated_at !== post.created_at && (
            <span className="ml-4">更新于 {formatDate(post.updated_at)}</span>
          )}
        </div>
      </div>

      <article className="prose prose-lg max-w-none">
        <SimpleMarkdown content={post.content || ""} />
      </article>

      <div className="mt-12 pt-8 border-t border-gray-200">
        <Link
          href="/posts"
          className="text-gray-600 hover:text-black"
        >
          ← 返回文章列表
        </Link>
      </div>
    </main>
  );
}