"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

const avatarColors = [
  { bg: "bg-blue-500", label: "蓝色" },
  { bg: "bg-green-500", label: "绿色" },
  { bg: "bg-purple-500", label: "紫色" },
  { bg: "bg-orange-500", label: "橙色" },
  { bg: "bg-pink-500", label: "粉色" },
  { bg: "bg-teal-500", label: "青色" },
  { bg: "bg-indigo-500", label: "靛蓝" },
  { bg: "bg-red-500", label: "红色" },
];

function getInitial(email: string) {
  return email.charAt(0).toUpperCase();
}

export default function SettingsPage() {
  const router = useRouter();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      setUser(user);
      setLoading(false);
    };

    getUser();
  }, [supabase.auth, router]);

  const handleUploadAvatar = async (file: File) => {
    if (!user) return;

    // 文件大小限制（2MB）
    if (file.size > 2 * 1024 * 1024) {
      setMessage("头像文件不能超过 2MB");
      return;
    }

    // 只允许图片格式
    if (!file.type.startsWith("image/")) {
      setMessage("只支持图片文件");
      return;
    }

    setUploading(true);
    setMessage("");

    // 上传到 Supabase Storage
    const fileExt = file.name.split(".").pop();
    const fileName = `${user.id}-${Date.now()}.${fileExt}`;
    const filePath = `${user.id}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, file, {
        upsert: true,
      });

    if (uploadError) {
      if (uploadError.message.includes("bucket")) {
        setMessage(
          "存储空间未配置。请在 Supabase 控制台创建 avatars bucket，并设为公开。"
        );
      } else {
        setMessage(`上传失败：${uploadError.message}`);
      }
      setUploading(false);
      return;
    }

    // 获取公开URL
    const {
      data: { publicUrl },
    } = supabase.storage.from("avatars").getPublicUrl(filePath);

    // 更新用户元数据
    const { error: updateError } = await supabase.auth.updateUser({
      data: { avatar_url: publicUrl },
    });

    if (updateError) {
      setMessage(`更新头像失败：${updateError.message}`);
    } else {
      setMessage("头像更新成功！");
      // 刷新用户信息
      const {
        data: { user: updatedUser },
      } = await supabase.auth.getUser();
      setUser(updatedUser);
    }

    setUploading(false);
  };

  const handleRemoveAvatar = async () => {
    if (!user) return;

    setLoading(true);
    const { error } = await supabase.auth.updateUser({
      data: { avatar_url: null },
    });

    if (error) {
      setMessage(`移除头像失败：${error.message}`);
    } else {
      setMessage("已移除头像，恢复为首字母头像");
      const {
        data: { user: updatedUser },
      } = await supabase.auth.getUser();
      setUser(updatedUser);
    }

    setLoading(false);
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-20">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 rounded bg-gray-200" />
          <div className="h-32 w-32 rounded-full bg-gray-200" />
        </div>
      </main>
    );
  }

  const email = user?.email || "";
  const avatarUrl = user?.user_metadata?.avatar_url;

  return (
    <main className="mx-auto max-w-2xl px-6 py-20">
      <h1 className="text-3xl font-bold">个人设置</h1>
      <p className="mt-2 text-gray-600">管理你的个人信息和头像</p>

      <div className="mt-8 space-y-8">
        {/* 头像设置 */}
        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-xl font-semibold">头像</h2>
          <p className="mt-1 text-sm text-gray-500">
            支持上传自定义头像，或使用首字母头像
          </p>

          <div className="mt-6 flex items-center gap-6">
            {/* 当前头像 */}
            <div className="flex flex-col items-center">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="头像"
                  className="h-24 w-24 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-500 text-3xl font-bold text-white">
                  {getInitial(email)}
                </div>
              )}
              <div className="mt-2 text-sm text-gray-500">
                {email.split("@")[0]}
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="flex flex-col gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUploadAvatar(file);
                }}
              />

              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="rounded bg-black px-4 py-2 text-sm text-white hover:bg-gray-800 disabled:bg-gray-400"
              >
                {uploading ? "上传中..." : "上传头像"}
              </button>

              {avatarUrl && (
                <button
                  onClick={handleRemoveAvatar}
                  disabled={uploading}
                  className="rounded border border-red-300 px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  移除头像
                </button>
              )}
            </div>
          </div>

          {message && (
            <div
              className={`mt-4 rounded p-3 text-sm ${
                message.includes("成功")
                  ? "bg-green-50 text-green-700"
                  : message.includes("失败") || message.includes("未配置")
                  ? "bg-red-50 text-red-700"
                  : "bg-yellow-50 text-yellow-700"
              }`}
            >
              {message}
            </div>
          )}
        </section>

        {/* 账号信息 */}
        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-xl font-semibold">账号信息</h2>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between border-b border-gray-100 pb-2">
              <span className="text-gray-500">邮箱</span>
              <span className="text-gray-900">{email}</span>
            </div>
            <div className="flex justify-between border-b border-gray-100 pb-2">
              <span className="text-gray-500">用户 ID</span>
              <span className="max-w-[200px] truncate text-gray-900">
                {user?.id}
              </span>
            </div>
            <div className="flex justify-between border-b border-gray-100 pb-2">
              <span className="text-gray-500">注册时间</span>
              <span className="text-gray-900">
                {user?.created_at
                  ? new Date(user.created_at).toLocaleDateString("zh-CN")
                  : "-"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">登录方式</span>
              <span className="text-gray-900">邮箱密码</span>
            </div>
          </div>
        </section>

        {/* Supabase Storage 配置提示 */}
        <section className="rounded-xl border border-yellow-200 bg-yellow-50 p-6">
          <h3 className="text-sm font-semibold text-yellow-800">
            需要配置存储空间才能上传头像
          </h3>
          <ol className="mt-2 list-decimal pl-5 text-sm text-yellow-700 space-y-1">
            <li>进入 Supabase 控制台 → Storage → Create bucket</li>
            <li>名称填 <code className="rounded bg-yellow-100 px-1">avatars</code></li>
            <li>设为公共桶（Public bucket）</li>
            <li>创建后执行以下 SQL：</li>
          </ol>
          <pre className="mt-3 overflow-x-auto rounded bg-yellow-100 p-3 text-xs text-yellow-800">
{`-- 允许所有人读取头像
CREATE POLICY "Public can view avatars"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'avatars');

-- 只允许登录用户上传自己的头像
CREATE POLICY "Users can upload own avatars"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
);`}
          </pre>
        </section>
      </div>
    </main>
  );
}