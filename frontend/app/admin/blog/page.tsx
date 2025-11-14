'use client'

import { AdminLayout } from '@/components/admin/AdminLayout'
import { api } from '@/lib/api'
import { BlogPost } from '@/types'
import { useAdminAuth } from '@/hooks/useAdminAuth'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { FiPlus, FiTrash } from 'react-icons/fi'

export default function AdminBlogPage() {
  const { token, isLoading } = useAdminAuth({ requireAuth: true })
  const [posts, setPosts] = useState<BlogPost[]>([])
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting }
  } = useForm<Partial<BlogPost>>()

  const loadPosts = () => {
    api
      .getBlogPosts('page=1&pageSize=20')
      .then((response) => {
        setPosts((response as any).data || [])
      })
      .catch((error) => console.error('Failed to load posts', error))
  }

  useEffect(() => {
    loadPosts()
  }, [])

  const onSubmit = async (data: Partial<BlogPost>) => {
    if (!token) return
    await api.createBlogPost(token, {
      ...data,
      published: data.published ?? true
    })
    reset()
    loadPosts()
  }

  const handleDelete = async (id: number) => {
    if (!token) return
    await api.deleteBlogPost(token, id)
    loadPosts()
  }

  if (isLoading) {
    return null
  }

  return (
    <AdminLayout>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <div className="border border-sky-500/10 rounded-3xl bg-slate-900/60 backdrop-blur-xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4">المقالات</h2>
            <div className="space-y-3 text-sm">
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="flex items-center justify-between p-4 rounded-2xl bg-slate-900 border border-slate-800"
                >
                  <div>
                    <div className="text-white font-semibold">{post.title}</div>
                    <div className="text-xs text-slate-400">{post.slug}</div>
                  </div>
                  <button onClick={() => handleDelete(post.id)} className="text-red-400 hover:text-red-300">
                    <FiTrash />
                  </button>
                </div>
              ))}
              {posts.length === 0 && <div className="text-slate-500">لا توجد مقالات حالياً.</div>}
            </div>
          </div>
        </div>
        <div className="border border-sky-500/10 rounded-3xl bg-slate-900/60 backdrop-blur-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">إضافة مقال جديد</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="text-sm text-slate-300 mb-2 block">العنوان</label>
              <input
                className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-sm text-white"
                {...register('title', { required: true })}
              />
            </div>
            <div>
              <label className="text-sm text-slate-300 mb-2 block">Slug</label>
              <input
                className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-sm text-white"
                {...register('slug', { required: true })}
              />
            </div>
            <div>
              <label className="text-sm text-slate-300 mb-2 block">مقتطف</label>
              <textarea
                className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-sm text-white"
                rows={3}
                {...register('excerpt')}
              />
            </div>
            <div>
              <label className="text-sm text-slate-300 mb-2 block">المحتوى (HTML)</label>
              <textarea
                className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-sm text-white"
                rows={6}
                {...register('content', { required: true })}
              />
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <input type="checkbox" {...register('published')} defaultChecked />
              <span>نشر فوراً</span>
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-sky-500 hover:bg-sky-400 text-white text-sm"
            >
              <FiPlus /> إضافة
            </button>
          </form>
        </div>
      </div>
    </AdminLayout>
  )
}
