import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { api } from '@/lib/api'
import Link from 'next/link'
import dayjs from 'dayjs'
import 'dayjs/locale/ar'

export const revalidate = 120

dayjs.locale('ar')

export default async function BlogPage() {
  const postsRes = await api
    .getBlogPosts('page=1&pageSize=9')
    .catch(() => ({ data: [], pagination: { page: 1, pageSize: 9, total: 0 } }))

  const posts = postsRes.data || []

  return (
    <>
      <Navbar />
      <main className="pt-28 pb-20">
        <section className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-sky-400">
              المدونة
            </span>
            <h1 className="mt-4 text-4xl font-bold text-white">أحدث المقالات التقنية</h1>
            <p className="mt-4 text-slate-300">
              مقالات متخصصة حول تطوير الويب، البنية الخلفية، وأفضل الممارسات في بناء المنتجات الرقمية.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {posts.map((post) => (
              <article
                key={post.id}
                className="rounded-3xl border border-sky-500/15 bg-slate-900/40 backdrop-blur-xl p-6 flex flex-col gap-4"
              >
                <div className="text-xs uppercase tracking-[0.3em] text-sky-400">مقال</div>
                <Link href={`/blog/${post.slug}`}>
                  <h2 className="text-xl font-semibold text-white hover:text-sky-300 transition-colors">
                    {post.title}
                  </h2>
                </Link>
                <p className="text-sm text-slate-300 leading-relaxed line-clamp-4">
                  {post.excerpt || post.content.substring(0, 200)}...
                </p>
                <div className="flex items-center justify-between text-xs text-slate-500 mt-auto">
                  <span>{dayjs(post.created_at).format('D MMMM YYYY')}</span>
                  <span>{post.views} مشاهدة</span>
                </div>
                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-2 text-sky-300 text-sm hover:text-sky-200"
                >
                  قراءة المقال
                </Link>
              </article>
            ))}
          </div>

          {posts.length === 0 && (
            <div className="mt-16 text-center text-slate-400">
              لا توجد مقالات منشورة حالياً. تابعني لمعرفة الجديد.
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  )
}
