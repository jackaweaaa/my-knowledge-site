# 我的学习与开发知识库

这是一个使用 [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app) 创建的 [Next.js](https://nextjs.org) 项目。

## 快速开始

### 启动开发服务器

```bash
npm run dev
# 或者
yarn dev
# 或者
pnpm dev
# 或者
bun dev
```

打开浏览器访问 [http://localhost:3000](http://localhost:3000) 查看结果。

### 如何关闭开发服务器

在终端中运行 `npm run dev` 后：
- 按 **Ctrl + C** 停止服务器
- 或者直接关闭终端窗口

### 网站操作方法总结

1. **打开网站**：在项目根目录运行 `npm run dev`，然后浏览器访问 http://localhost:3000
2. **关闭网站**：在运行 `npm run dev` 的终端中按 **Ctrl + C**
3. **重新打开**：任何时候在项目根目录再次运行 `npm run dev`

### 如何在文章中插入图片

在新建文章页的 Markdown 编辑器中，使用以下语法插入图片：

```markdown
![图片描述](图片URL)
```

例如：
```markdown
![项目架构图](https://example.com/diagram.png)
```

**注意**：图片需要先上传到图床或图片托管服务，获取公开 URL 后填入。推荐使用：
- [SM.MS](https://sm.ms/) - 免费图床
- [Imgur](https://imgur.com/) - 免费图床
- 阿里云 OSS / 腾讯云 COS - 稳定付费方案
- 或直接在 Supabase Storage 中创建 `images` 存储桶上传

### 如何部署到线上（获取稳定网址）

当前访问 `http://localhost:3000` 需要本地运行，关闭终端后无法访问。要获得一个**长期稳定、不需要本地运行的网址**，请部署到 Vercel（免费）：

1. 注册 [Vercel](https://vercel.com) 账号（推荐用 GitHub 登录）
2. 将项目推送到 GitHub 仓库
3. 在 Vercel 中导入该仓库
4. 在 Vercel 项目设置中添加环境变量：
   - `NEXT_PUBLIC_SUPABASE_URL`（同 `.env.local` 中的值）
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`（同 `.env.local` 中的值）
5. 部署完成后，Vercel 会分配一个 `https://xxx.vercel.app` 的网址
6. 以后每次推送代码到 GitHub，Vercel 会自动重新部署

部署完成后，你和任何人都可以通过这个网址直接访问网站，无需在本地运行服务器。

## 项目结构

```
my-knowledge-site/
├── src/app/              # 主要应用代码
│   ├── page.tsx         # 首页
│   ├── layout.tsx       # 全局布局
│   ├── notes/           # 学习笔记页面
│   └── projects/        # 项目库页面
├── public/              # 静态资源
└── package.json         # 项目依赖
```

## 学习更多

要了解更多关于 Next.js 的信息，请查看以下资源：

- [Next.js 文档](https://nextjs.org/docs) - 学习 Next.js 功能和 API。
- [学习 Next.js](https://nextjs.org/learn) - 交互式 Next.js 教程。

你可以查看 [Next.js GitHub 仓库](https://github.com/vercel/next.js) - 欢迎你的反馈和贡献！

## 部署到 Vercel

部署 Next.js 应用最简单的方式是使用 Next.js 创建者提供的 [Vercel 平台](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme)。

查看我们的 [Next.js 部署文档](https://nextjs.org/docs/app/building-your-application/deploying) 获取更多详情。
