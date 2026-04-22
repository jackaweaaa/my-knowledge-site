import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");
  const errorDescription = searchParams.get("error_description");

  // 如果有错误参数，重定向到登录页并显示错误
  if (error) {
    const errorMessage = errorDescription || "登录过程中发生错误";
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(errorMessage)}`
    );
  }

  // 如果有授权码，交换会话
  if (code) {
    const supabase = await createClient();
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

    if (exchangeError) {
      console.error("交换会话失败:", exchangeError);
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent("登录失败，请重试")}`
      );
    }
  }

  // 登录成功，重定向到后台管理页
  return NextResponse.redirect(`${origin}/dashboard`);
}