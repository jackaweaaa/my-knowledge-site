-- Supabase 知识库项目数据库设置
-- 请在 Supabase 控制台的 SQL Editor 中执行此脚本

-- 1. 启用 pgcrypto 扩展（用于生成 UUID）
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. 创建 posts 表
CREATE TABLE IF NOT EXISTS public.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  summary TEXT,
  content TEXT NOT NULL DEFAULT '',
  visibility TEXT NOT NULL DEFAULT 'private'
    CHECK (visibility IN ('public', 'private', 'unlisted')),
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. 启用行级安全（RLS）
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;

-- 4. 创建 RLS 策略

-- 策略 1: 所有人都能读取"已发布且公开"的文章
CREATE POLICY "Public can read published public posts"
ON public.posts
FOR SELECT
TO anon, authenticated
USING (
  visibility = 'public' AND is_published = TRUE
);

-- 策略 2: 作者本人可以读取自己的所有文章（包括 private / unlisted / draft）
CREATE POLICY "Owner can read own posts"
ON public.posts
FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id
);

-- 策略 3: 只有登录用户才能新增，而且 user_id 必须等于自己
CREATE POLICY "Authenticated users can insert own posts"
ON public.posts
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
);

-- 策略 4: 只有作者本人能更新自己的文章
CREATE POLICY "Owner can update own posts"
ON public.posts
FOR UPDATE
TO authenticated
USING (
  auth.uid() = user_id
)
WITH CHECK (
  auth.uid() = user_id
);

-- 策略 5: 只有作者本人能删除自己的文章
CREATE POLICY "Owner can delete own posts"
ON public.posts
FOR DELETE
TO authenticated
USING (
  auth.uid() = user_id
);

-- 5. 创建 updated_at 自动更新触发器
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_posts_updated_at
  BEFORE UPDATE ON public.posts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 6. 创建索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_posts_user_id ON public.posts(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_slug ON public.posts(slug);
CREATE INDEX IF NOT EXISTS idx_posts_visibility_published ON public.posts(visibility, is_published);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON public.posts(created_at DESC);