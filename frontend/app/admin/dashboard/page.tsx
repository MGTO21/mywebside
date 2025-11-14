'use client'

import { AdminLayout } from '@/components/admin/AdminLayout'
import { StatCard } from '@/components/admin/StatCard'
import { api } from '@/lib/api'
import { useAdminAuth } from '@/hooks/useAdminAuth'
import { useEffect, useState } from 'react'
import { FiBriefcase, FiFileText, FiMessageCircle, FiUserCheck } from 'react-icons/fi'

export default function AdminDashboardPage() {
  const { token, isLoading } = useAdminAuth({ requireAuth: true })
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalBlogPosts: 0,
    unreadMessages: 0,
    totalTestimonials: 0,
    totalVisitors: 0
  })

  useEffect(() => {
    if (!token) return
    api
      .getDashboardStats(token)
      .then((response) => {
        if (response.data) {
          setStats(response.data)
        }
      })
      .catch((error) => console.error('Failed to load stats', error))
  }, [token])

  if (isLoading) {
    return null
  }

  return (
    <AdminLayout>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <StatCard title="المشاريع" value={stats.totalProjects} icon={<FiBriefcase />} />
        <StatCard title="المقالات" value={stats.totalBlogPosts} icon={<FiFileText />} />
        <StatCard title="الرسائل الجديدة" value={stats.unreadMessages} icon={<FiMessageCircle />} />
        <StatCard title="التقييمات" value={stats.totalTestimonials} icon={<FiUserCheck />} />
      </div>
      <div className="mt-8 grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="border border-sky-500/10 rounded-3xl bg-slate-900/60 backdrop-blur-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">إحصائيات الزوار</h2>
          <p className="text-sm text-slate-400">الإجمالي: {stats.totalVisitors} زيارة</p>
          <div className="mt-6 text-sm text-slate-500">
            سيتم إضافة مخطط بياني تفاعلي هنا يعرض الزيارات اليومية.
          </div>
        </div>
        <div className="border border-sky-500/10 rounded-3xl bg-slate-900/60 backdrop-blur-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">آخر التحديثات</h2>
          <ul className="space-y-3 text-sm text-slate-300">
            <li>قم بإضافة مشاريع جديدة لعرضها في صفحتك الرئيسية.</li>
            <li>تفاعل مع رسائل العملاء الجديدة للحفاظ على رضاهم.</li>
            <li>شارِك مقالات جديدة لإبراز خبرتك المستمرة.</li>
          </ul>
        </div>
      </div>
    </AdminLayout>
  )
}
