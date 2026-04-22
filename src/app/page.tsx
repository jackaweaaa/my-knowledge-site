export default function HomePage() {
  return (
    <main className="min-h-screen bg-white text-gray-900">
      <section className="mx-auto max-w-5xl px-6 py-20">
        <h1 className="text-4xl font-bold tracking-tight">
          我的学习与开发知识库
        </h1>

        <p className="mt-6 text-lg leading-8 text-gray-600">
          这里用于长期保存我的学习笔记、开发项目、资料整理与个人成果。
        </p>

        <div className="mt-10 flex gap-4">
          <a
            href="/notes"
            className="rounded-xl bg-black px-5 py-3 text-white"
          >
            查看学习笔记
          </a>

          <a
            href="/projects"
            className="rounded-xl border border-gray-300 px-5 py-3"
          >
            查看项目
          </a>
        </div>
      </section>
    </main>
  );
}