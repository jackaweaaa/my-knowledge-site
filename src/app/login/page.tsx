"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  // 登录方式：password = 密码登录，magic = 邮箱验证码
  const [mode, setMode] = useState<"password" | "magic">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // 从URL读取错误参数
  const errorFromUrl = searchParams.get("error");
  const initialMessage = errorFromUrl
    ? decodeURIComponent(errorFromUrl)
    : "";

  const handlePasswordLogin = async () => {
    if (!email || !password) {
      setMessage("请填写邮箱和密码");
      return;
    }

    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      if (error.message.includes("Invalid login credentials")) {
        setMessage("邮箱或密码错误。如果还没注册，请先点击下方「注册新账号」");
      } else if (error.message.includes("Email not confirmed")) {
        setMessage("邮箱还未确认，请检查收件箱中的确认邮件");
      } else {
        setMessage(`登录失败：${error.message}`);
      }
      setLoading(false);
      return;
    }

    setMessage("登录成功！");
    router.push("/dashboard");
    router.refresh();
  };

  const handleSignUp = async () => {
    if (!email || !password) {
      setMessage("请填写邮箱和密码");
      return;
    }

    if (password.length < 6) {
      setMessage("密码长度至少6位");
      return;
    }

    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setMessage(`注册失败：${error.message}`);
    } else {
      setMessage("注册成功！请检查邮箱确认（如果已开启邮箱确认功能），然后登录。");
    }

    setLoading(false);
  };

  const handleMagicLink = async () => {
    if (!email) {
      setMessage("请输入邮箱地址");
      return;
    }

    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setMessage(`发送失败：${error.message}`);
    } else {
      setMessage("登录链接已发送到你的邮箱，请查收邮件并点击链接登录");
    }

    setLoading(false);
  };

  const handleSubmit = () => {
    if (mode === "password") {
      handlePasswordLogin();
    } else {
      handleMagicLink();
    }
  };

  const getMessageStyle = (msg: string) => {
    if (msg.includes("成功")) return "bg-green-50 text-green-700";
    if (msg.includes("失败") || msg.includes("错误")) return "bg-red-50 text-red-700";
    return "bg-yellow-50 text-yellow-700";
  };

  return (
    <main className="mx-auto max-w-md px-6 py-20">
      <h1 className="text-3xl font-bold">登录</h1>
      <p className="mt-2 text-gray-600">
        {mode === "password"
          ? "使用邮箱和密码登录"
          : "使用邮箱验证码登录"}
      </p>

      {/* 切换登录方式 */}
      <div className="mt-6 flex rounded-lg border border-gray-300 p-1">
        <button
          className={`flex-1 rounded-md py-2 text-sm font-medium transition ${
            mode === "password"
              ? "bg-black text-white"
              : "text-gray-600 hover:text-black"
          }`}
          onClick={() => {
            setMode("password");
            setMessage("");
          }}
        >
          密码登录
        </button>
        <button
          className={`flex-1 rounded-md py-2 text-sm font-medium transition ${
            mode === "magic"
              ? "bg-black text-white"
              : "text-gray-600 hover:text-black"
          }`}
          onClick={() => {
            setMode("magic");
            setMessage("");
          }}
        >
          邮箱验证码
        </button>
      </div>

      {/* 邮箱输入 */}
      <input
        className="mt-6 w-full rounded border border-gray-300 px-4 py-3 focus:border-black focus:outline-none"
        type="email"
        placeholder="请输入邮箱地址"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={loading}
      />

      {/* 密码输入（仅密码模式） */}
      {mode === "password" && (
        <input
          className="mt-4 w-full rounded border border-gray-300 px-4 py-3 focus:border-black focus:outline-none"
          type="password"
          placeholder="请输入密码"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={loading}
        />
      )}

      {/* 提交按钮 */}
      <button
        onClick={handleSubmit}
        disabled={loading}
        className="mt-4 w-full rounded bg-black px-5 py-3 text-white hover:bg-gray-800 disabled:bg-gray-400"
      >
        {loading
          ? "处理中..."
          : mode === "password"
          ? "登录"
          : "发送登录链接"}
      </button>

      {/* 注册按钮（仅密码模式） */}
      {mode === "password" && (
        <button
          onClick={handleSignUp}
          disabled={loading}
          className="mt-3 w-full rounded border border-gray-300 px-5 py-3 text-gray-700 hover:bg-gray-50 disabled:bg-gray-100"
        >
          注册新账号
        </button>
      )}

      {/* 消息提示 */}
      {(message || initialMessage) && (
        <div
          className={`mt-4 rounded p-3 ${getMessageStyle(
            message || initialMessage
          )}`}
        >
          {message || initialMessage}
        </div>
      )}

      <div className="mt-8 text-sm text-gray-500">
        <p>提示：</p>
        <ul className="mt-2 list-disc pl-5 space-y-1">
          {mode === "password" ? (
            <>
              <li>已有账号：输入邮箱和密码点击"登录"</li>
              <li>新用户：输入邮箱和密码点击"注册新账号"</li>
              <li>密码长度至少6位</li>
              <li>注册后可能需要确认邮箱（取决于Supabase配置）</li>
            </>
          ) : (
            <>
              <li>输入邮箱后点击"发送登录链接"</li>
              <li>检查邮箱收件箱（包括垃圾邮件）</li>
              <li>点击邮件中的链接即可完成登录</li>
            </>
          )}
        </ul>
      </div>
    </main>
  );
}