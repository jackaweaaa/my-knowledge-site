import "./globals.css";
import Link from "next/link";
import AuthStatus from "@/components/AuthStatus";

export const metadata = {
  title: "我的学习与开发知识库",
  description: "长期保存学习资料、开发项目与个人笔记",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>
        <header className="border-b border-gray-200">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
            <Link href="/" className="text-lg font-semibold">
              我的知识库
            </Link>

            <nav className="flex items-center gap-6 text-sm text-gray-700">
              <Link href="/">首页</Link>
              <Link href="/posts">公开文章</Link>
              <Link href="/notes">学习笔记</Link>
              <Link href="/projects">项目库</Link>
              <Link href="/dashboard">后台</Link>
              <AuthStatus />
            </nav>
          </div>
        </header>

        {children}
      </body>
    </html>
  );
}