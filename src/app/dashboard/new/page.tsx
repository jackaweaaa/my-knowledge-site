"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import SimpleMarkdown from "@/components/SimpleMarkdown";

// 根据标题自动生成 URL 安全的 slug
function generateSlug(input: string) {
  let slug = input
    .toLowerCase()
    .trim()
    // 将中文转成拼音（简化处理：直接去掉中文字符，保留英文数字和连字符）
    .replace(/[\s]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  // 如果去掉中文后 slug 为空，用时间戳作为后备
  if (!slug) {
    slug = `post-${Date.now()}`;
  }

  return slug;
}

export default function NewPostPage() {
  const router = useRouter();
  const supabase = createClient();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [content, setContent] = useState("");
  const [visibility, setVisibility] = useState("private");
  const [isPublished, setIsPublished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!slug || generateSlug(title) === slug) {
      setSlug(generateSlug(value));
    }
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      setMessage("请输入标题");
      return;
    }
    if (!slug.trim()) {
      setMessage("请输入 slug");
      return;
    }

    setLoading(true);
    setMessage("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setMessage("请先登录");
      setLoading(false);
      return;
    }

    const { error } = await supabase.from("posts").insert({
      user_id: user.id,
      title: title.trim(),
      slug: slug.trim(),
      content: content.trim(),
      visibility,
      is_published: isPublished,
    });

    if (error) {
      if (error.code === "23505") {
        setMessage("该 slug 已被使用，请换一个");
      } else {
        setMessage(`保存失败：${error.message}`);
      }
      setLoading(false);
      return;
    }

    setSaved(true);
    setMessage("保存成功！");
    router.refresh();
  };

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      // Ctrl+S 或 Cmd+S 保存
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSubmit();
      }
    },
    [title, slug, content, visibility, isPublished]
  );

  return (
    <div className="flex h-screen flex-col bg-gray-900">
      {/* VS Code-style 标题栏 */}
      <header className="flex items-center justify-between border-b border-gray-700 bg-gray-800 px-4 py-2">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/dashboard")}
            className="rounded px-2 py-1 text-xs text-gray-400 hover:text-white"
          >
            ← 返回
          </button>
          <span className="text-xs text-gray-500">|</span>
          <input
            className="w-64 rounded border border-gray-600 bg-gray-700 px-3 py-1.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500"
            placeholder="输入文章标题..."
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            disabled={loading || saved}
          />
          {slug && (
            <span className="text-xs text-gray-500">
              /posts/{slug}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`rounded px-3 py-1.5 text-xs transition ${
              showSettings
                ? "bg-gray-600 text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            设置
          </button>

          <button
            onClick={handleSubmit}
            disabled={loading || saved}
            className="rounded bg-blue-600 px-4 py-1.5 text-xs text-white hover:bg-blue-500 disabled:bg-gray-600 disabled:text-gray-500"
          >
            {loading ? "保存中..." : saved ? "已保存 ✓" : "保存 (Ctrl+S)"}
          </button>
        </div>
      </header>

      {/* 设置面板（折叠） */}
      {showSettings && (
        <div className="border-b border-gray-700 bg-gray-800 px-4 py-3">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-6">
            {/* Slug */}
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-400">链接标识</label>
              <input
                className="w-40 rounded border border-gray-600 bg-gray-700 px-2 py-1 text-xs text-white outline-none focus:border-blue-500"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                disabled={loading || saved}
              />
            </div>

            {/* 可见性 */}
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-400">可见性</label>
              <select
                className="rounded border border-gray-600 bg-gray-700 px-2 py-1 text-xs text-white outline-none"
                value={visibility}
                onChange={(e) => setVisibility(e.target.value)}
                disabled={loading || saved}
              >
                <option value="private">私密</option>
                <option value="public">公开</option>
                <option value="unlisted">未列出</option>
              </select>
            </div>

            {/* 发布开关 */}
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                disabled={loading || saved}
                className="rounded border-gray-600"
              />
              <span className="text-xs text-gray-400">已发布</span>
            </label>
          </div>
        </div>
      )}

      {/* 主体：左右分栏编辑区 */}
      <div className="flex flex-1 overflow-hidden">
        {/* 左侧编辑器 */}
        <div className="flex w-1/2 flex-col border-r border-gray-700">
          <div className="flex items-center justify-between border-b border-gray-700 bg-gray-800 px-4 py-1.5">
            <span className="text-xs text-gray-400">Markdown 编辑器</span>
            <span className="text-xs text-gray-600">
              {content.length} 字符
            </span>
          </div>
          <textarea
            className="flex-1 resize-none border-0 bg-gray-900 p-4 font-mono text-sm leading-relaxed text-gray-200 outline-none placeholder-gray-600"
            placeholder={`# 一级标题\n## 二级标题\n\n**粗体** *斜体* \`代码\`\n\n- 列表项\n- 列表项\n\n> 引用\n\n[链接](url)\n\n\`\`\`\n代码块\n\`\`\``}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            disabled={loading || saved}
            onKeyDown={handleKeyDown}
            spellCheck={false}
          />
        </div>

        {/* 右侧预览 */}
        <div className="flex w-1/2 flex-col">
          <div className="flex items-center border-b border-gray-700 bg-gray-800 px-4 py-1.5">
            <span className="text-xs text-gray-400">预览</span>
          </div>
          <div className="flex-1 overflow-y-auto bg-white p-6">
            {content ? (
              <article className="prose prose-sm max-w-none">
                <SimpleMarkdown content={content} />
              </article>
            ) : (
              <div className="flex h-full items-center justify-center">
                <div className="text-center text-gray-400">
                  <p className="text-lg">在左侧编辑 Markdown</p>
                  <p className="mt-1 text-sm">右侧将实时显示预览</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 底部消息 */}
      {message && (
        <div
          className={`border-t px-4 py-2 text-sm ${
            message.includes("成功")
              ? "border-green-800 bg-green-900 text-green-300"
              : message.includes("失败")
              ? "border-red-800 bg-red-900 text-red-300"
              : "border-yellow-800 bg-yellow-900 text-yellow-300"
          }`}
        >
          {message}
        </div>
      )}

      {/* 保存成功后显示提示 */}
      {saved && (
        <div className="border-t border-green-800 bg-green-900 px-4 py-3">
          <p className="text-sm text-green-300">
            ✅ 文章已保存！
            <button
              onClick={() => router.push("/dashboard")}
              className="ml-4 underline hover:text-green-200"
            >
              返回后台
            </button>
            <button
              onClick={() => {
                setSaved(false);
                setTitle("");
                setSlug("");
                setContent("");
                setVisibility("private");
                setIsPublished(false);
                setMessage("");
              }}
              className="ml-4 underline hover:text-green-200"
            >
              再写一篇
            </button>
          </p>
        </div>
      )}
    </div>
  );
}