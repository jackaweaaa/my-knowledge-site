"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface Post {
  id: string;
  title: string;
  slug: string;
  visibility: string;
  is_published: boolean;
}

export default function PostActions({ post }: { post: Post }) {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);

  const handleTogglePublish = async () => {
    setLoading(true);
    const { error } = await supabase
      .from("posts")
      .update({ is_published: !post.is_published })
      .eq("id", post.id);

    if (error) {
      alert(`操作失败：${error.message}`);
    } else {
      router.refresh();
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!confirm(`确定要删除「${post.title}」吗？此操作不可撤销。`)) {
      return;
    }

    setLoading(true);
    const { error } = await supabase
      .from("posts")
      .delete()
      .eq("id", post.id);

    if (error) {
      alert(`删除失败：${error.message}`);
    } else {
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleTogglePublish}
        disabled={loading}
        className={`rounded px-3 py-1.5 text-xs font-medium transition ${
          post.is_published
            ? "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
            : "bg-green-100 text-green-800 hover:bg-green-200"
        } disabled:opacity-50`}
      >
        {post.is_published ? "取消发布" : "发布"}
      </button>

      <button
        onClick={handleDelete}
        disabled={loading}
        className="rounded bg-red-100 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-200 disabled:opacity-50"
      >
        删除
      </button>
    </div>
  );
}