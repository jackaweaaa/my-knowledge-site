import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function PostsPage() {
  const supabase = await createClient();

  const { data: posts, error } = await supabase
    .from("posts")
    .select("id, title, slug, summary, created_at")
    .eq("visibility", "public")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("读取文章失败:", error);
    return (
      <main className="mx-auto max-w-4xl px-6 py-20">
        <h1 className="text-3xl font-bold">公开文章</h1>
        <div className="mt-8 rounded bg-red-50 p-4 text-red-700">
          读取文章失败：{error.message}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-20">
      <h1 className="text-3xl font-bold">公开文章</h1>
      <p className="mt-2 text-gray-600">
        这里展示所有公开的学习笔记和项目总结
      </p>

      <div className="mt-8 space-y-6">
        {posts && posts.length > 0 ? (
          posts.map((post) => (
            <article
              key={post.id}
              className="rounded-xl border border-gray-200 bg-white p-5 transition-shadow hover:shadow-md"
            >
              <h2 className="text-xl font-semibold">
                <Link
                  href={`/posts/${post.slug}`}
                  className="text-black hover:text-gray-700"
                >
                  {post.title}
                </Link>
              </h2>
              {post.summary && (
                <p className="mt-2 text-gray-600">{post.summary}</p>
              )}
              <div className="mt-3 text-sm text-gray-500">
                {new Date(post.created_at).toLocaleDateString("zh-CN", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-8 text-center">
            <p className="text-gray-600">暂无公开文章</p>
            <p className="mt-2 text-sm text-gray-500">
              登录后可以创建新的文章
            </p>
          </div>
        )}
      </div>
    </main>
  );
}