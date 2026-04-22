import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import PostActions from "@/components/PostActions";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: posts, error } = await supabase
    .from("posts")
    .select("id, title, slug, visibility, is_published, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("读取文章失败:", error);
    return (
      <main className="mx-auto max-w-5xl px-6 py-20">
        <h1 className="text-3xl font-bold">我的后台</h1>
        <div className="mt-8 rounded bg-red-50 p-4 text-red-700">
          读取文章失败：{error.message}
        </div>
      </main>
    );
  }

  const getVisibilityLabel = (visibility: string) => {
    switch (visibility) {
      case "public": return "公开";
      case "private": return "私密";
      case "unlisted": return "未列出";
      default: return visibility;
    }
  };

  const getStatusColor = (visibility: string, isPublished: boolean) => {
    if (!isPublished) return "bg-gray-100 text-gray-800";
    if (visibility === "public") return "bg-green-100 text-green-800";
    if (visibility === "private") return "bg-red-100 text-red-800";
    return "bg-yellow-100 text-yellow-800";
  };

  return (
    <main className="mx-auto max-w-5xl px-6 py-20">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">我的后台</h1>
        <div className="text-sm text-gray-600">
          欢迎回来，{user.email?.split("@")[0]}
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">我的文章</h2>
          <Link
            href="/dashboard/new"
            className="rounded bg-black px-4 py-2 text-white hover:bg-gray-800"
          >
            新建文章
          </Link>
        </div>

        <div className="mt-6 space-y-4">
          {posts && posts.length > 0 ? (
            posts.map((post) => (
              <div
                key={post.id}
                className="flex items-center justify-between rounded-lg border border-gray-200 p-4 hover:bg-gray-50"
              >
                <div className="flex-1">
                  <div className="font-semibold">{post.title}</div>
                  <div className="mt-1 text-sm text-gray-600">
                    {post.slug} •{" "}
                    {new Date(post.created_at).toLocaleDateString("zh-CN")}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(
                      post.visibility,
                      post.is_published
                    )}`}
                  >
                    {getVisibilityLabel(post.visibility)}
                    {!post.is_published ? " (草稿)" : ""}
                  </span>

                  <Link
                    href={`/dashboard/preview/${post.slug}`}
                    className="rounded px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-100 hover:text-black"
                  >
                    查看
                  </Link>

                  {post.is_published && post.visibility === "public" && (
                    <Link
                      href={`/posts/${post.slug}`}
                      className="rounded px-3 py-1.5 text-xs font-medium text-blue-600 transition hover:bg-blue-50"
                      target="_blank"
                    >
                      公开页
                    </Link>
                  )}

                  <PostActions post={post} />
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-8 text-center">
              <p className="text-gray-600">暂无文章</p>
              <p className="mt-2 text-sm text-gray-500">
                点击"新建文章"开始创建你的第一篇文章
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <h3 className="font-semibold">文章统计</h3>
          <div className="mt-3 text-2xl font-bold">
            {posts?.length || 0} 篇
          </div>
          <div className="mt-2 text-sm text-gray-600">
            总共创建的文章数量
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <h3 className="font-semibold">公开文章</h3>
          <div className="mt-3 text-2xl font-bold">
            {posts?.filter(p => p.visibility === "public" && p.is_published).length || 0} 篇
          </div>
          <div className="mt-2 text-sm text-gray-600">
            所有人都可以访问
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <h3 className="font-semibold">私密文章</h3>
          <div className="mt-3 text-2xl font-bold">
            {posts?.filter(p => p.visibility === "private").length || 0} 篇
          </div>
          <div className="mt-2 text-sm text-gray-600">
            仅自己可见
          </div>
        </div>
      </div>
    </main>
  );
}