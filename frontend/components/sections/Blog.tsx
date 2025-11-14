'use client'

import { SectionTitle } from '@/components/ui/SectionTitle'
import { BlogPost } from '@/types'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { FiArrowLeft } from 'react-icons/fi'
import dayjs from 'dayjs'
import 'dayjs/locale/ar'
import { useLanguage } from '@/context/LanguageContext'

dayjs.locale('ar')

interface BlogSectionProps {
  posts: BlogPost[]
}

export function BlogSection({ posts }: BlogSectionProps) {
  const { dictionary, language } = useLanguage()
  const translations = dictionary.blog as any
  dayjs.locale(language === 'ar' ? 'ar' : 'en')

  if (!posts.length) {
    return null
  }

  return (
    <section id="blog" className="section-padding">
      <div className="container mx-auto px-4">
        <SectionTitle
          title={translations.title}
          subtitle={translations.subtitle}
        />
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {posts.slice(0, 3).map((post, index) => (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="rounded-3xl border border-sky-500/15 bg-slate-900/40 backdrop-blur-xl p-6 flex flex-col gap-4"
            >
              <div className="text-xs uppercase tracking-[0.3em] text-sky-400">{language === 'ar' ? 'مقال' : 'Article'}</div>
              <Link href={`/blog/${post.slug}`}>
                <h3 className="text-xl font-semibold text-white hover:text-sky-300 transition-colors">
                  {post.title}
                </h3>
              </Link>
              <p className="text-sm text-slate-300 leading-relaxed line-clamp-3">
                {post.excerpt || post.content.substring(0, 150)}...
              </p>
              <div className="flex items-center justify-between text-xs text-slate-500 mt-auto">
                <span>{dayjs(post.created_at).format(language === 'ar' ? 'D MMMM YYYY' : 'MMM D, YYYY')}</span>
                <span>{post.views} {language === 'ar' ? 'مشاهدة' : 'views'}</span>
              </div>
              <Link
                href={`/blog/${post.slug}`}
                className="inline-flex items-center gap-2 text-sky-300 text-sm hover:text-sky-200"
              >
                {translations.readMore}{' '}
                <FiArrowLeft className={language === 'ar' ? '' : 'rotate-180'} />
              </Link>
            </motion.article>
          ))}
        </div>
        {posts.length > 3 && (
          <div className="mt-8 text-center">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-sky-500/50 text-sky-200 hover:bg-sky-500/10 transition-colors"
            >
              {translations.allPosts}{' '}
              <FiArrowLeft className={language === 'ar' ? '' : 'rotate-180'} />
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}
