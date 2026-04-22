// 一个简单的 Markdown 渲染器，不依赖外部库
// 支持：标题、粗体、斜体、代码、列表、引用、链接、分割线、代码块

function parseMarkdown(md: string): string {
  let html = md
    // 转义 HTML 特殊字符
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")

    // 代码块 (```)
    .replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
      return `<pre><code class="language-${lang || "text"}">${code.trim()}</code></pre>`;
    })

    // 行内代码 (`code`)
    .replace(/`([^`]+)`/g, "<code>$1</code>")

    // 图片 ![alt](url)
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" class="max-w-full rounded my-4" />')

    // 链接 [text](url)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-blue-600 underline">$1</a>')

    // 粗体 ***text*** 或 **text**
    .replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")

    // 斜体 *text*
    .replace(/\*(.+?)\*/g, "<em>$1</em>")

    // 分割线 --- 或 ***
    .replace(/^[-*]{3,}\s*$/gm, "<hr />")

    // 引用 > text
    .replace(/^>\s?(.*)$/gm, '<blockquote class="border-l-4 border-blue-500 pl-4 text-gray-600 italic">$1</blockquote>')

    // 无序列表 - 或 *
    .replace(/^[-*]\s(.+)$/gm, "<li>$1</li>")
    .replace(/(<li>.*<\/li>\n?)+/g, '<ul class="list-disc pl-6 my-2">$&</ul>')

    // 有序列表 1. text
    .replace(/^\d+\.\s(.+)$/gm, "<li>$1</li>")

    // 标题
    .replace(/^######\s(.+)$/gm, "<h6 class='text-sm font-bold mt-4 mb-2'>$1</h6>")
    .replace(/^#####\s(.+)$/gm, "<h5 class='text-base font-bold mt-4 mb-2'>$1</h5>")
    .replace(/^####\s(.+)$/gm, "<h4 class='text-lg font-bold mt-4 mb-2'>$1</h4>")
    .replace(/^###\s(.+)$/gm, "<h3 class='text-xl font-bold mt-5 mb-2'>$1</h3>")
    .replace(/^##\s(.+)$/gm, "<h2 class='text-2xl font-bold mt-6 mb-3'>$1</h2>")
    .replace(/^#\s(.+)$/gm, "<h1 class='text-3xl font-bold mt-6 mb-4'>$1</h1>")

    // 空行分隔段落
    .replace(/\n\n/g, '</p><p class="mb-4">')

    // 换行
    .replace(/\n/g, "<br />");

  return `<p class="mb-4">${html}</p>`;
}

export default function SimpleMarkdown({ content }: { content: string }) {
  if (!content) return null;

  const html = parseMarkdown(content);

  return (
    <article
      className="prose prose-sm max-w-none"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}