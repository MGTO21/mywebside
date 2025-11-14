import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { api } from '@/lib/api'
import dayjs from 'dayjs'
import 'dayjs/locale/ar'
import { notFound } from 'next/navigation'

export const revalidate = 120

dayjs.locale('ar')

interface BlogPostPageProps {
  params: {
    slug: string
  }
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = params

  const postRes = await api.getBlogPostBySlug(slug).catch(() => null)

  if (!postRes?.data) {
    notFound()
  }

  const post = postRes.data

  return (
    <>
      <Navbar />
      <main className="pt-28 pb-20">
        <article className="container mx-auto px-4 max-w-3xl">
          <div className="text-xs uppercase tracking-[0.3em] text-sky-400">مقال</div>
          <h1 className="mt-4 text-4xl font-bold text-white">{post.title}</h1>
          <div className="mt-4 flex items-center gap-4 text-sm text-slate-500">
            <span>{dayjs(post.created_at).format('D MMMM YYYY')}</span>
            <span>{post.views} مشاهدة</span>
          </div>
          <div className="mt-8 prose prose-invert prose-sky max-w-none">
            <div dangerouslySetInnerHTML={{ __html: post.content }} />
          </div>
        </article>
      </main>
      <Footer />
    </>
  )
}
