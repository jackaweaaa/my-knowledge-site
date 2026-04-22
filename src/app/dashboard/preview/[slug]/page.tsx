import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SimpleMarkdown from "@/components/SimpleMarkdown";

export default async function PreviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: post, error } = await supabase
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("user_id", user.id)
    .single();

  if (error || !post) {
    console.error("读取文章失败:", error);
    notFound();
  }

  const getVisibilityLabel = (v: string) => {
    switch (v) {
      case "public": return "公开";
      case "private": return "私密";
      case "unlisted": return "未列出";
      default: return v;
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-6 py-20">
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/dashboard"
          className="text-sm text-gray-600 hover:text-black"
        >
          ← 返回后台
        </Link>

        <div className="flex items-center gap-3">
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              !post.is_published
                ? "bg-gray-100 text-gray-800"
                : post.visibility === "public"
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {getVisibilityLabel(post.visibility)}
            {!post.is_published ? " (草稿)" : ""}
          </span>
        </div>
      </div>

      <article className="prose prose-lg max-w-none">
        <h1>{post.title}</h1>
        {post.summary && (
          <p className="text-gray-500 italic">{post.summary}</p>
        )}
        <hr />
        <SimpleMarkdown content={post.content || "*（暂无内容）*"} />
      </article>
    </main>
  );
}