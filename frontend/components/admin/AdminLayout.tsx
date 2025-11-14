'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FiBarChart2, FiBriefcase, FiFileText, FiLogOut, FiMessageSquare, FiSettings } from 'react-icons/fi'
import { useAdminAuth } from '@/hooks/useAdminAuth'
import { ReactNode } from 'react'
import { AdminAssistant } from './AdminAssistant'

const links = [
  { href: '/admin/dashboard', label: 'نظرة عامة', icon: <FiBarChart2 /> },
  { href: '/admin/projects', label: 'المشاريع', icon: <FiBriefcase /> },
  { href: '/admin/services', label: 'الخدمات', icon: <FiBriefcase /> },
  { href: '/admin/skills', label: 'المهارات', icon: <FiBriefcase /> },
  { href: '/admin/blog', label: 'المدونة', icon: <FiFileText /> },
  { href: '/admin/messages', label: 'الرسائل', icon: <FiMessageSquare /> },
  { href: '/admin/settings', label: 'الإعدادات', icon: <FiSettings /> }
]

interface AdminLayoutProps {
  children: ReactNode
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const pathname = usePathname()
  const { isLoading, logout } = useAdminAuth({ requireAuth: true })

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300">
        جاري التحميل...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <aside className="hidden lg:block w-72 border-l border-slate-800 bg-slate-900/50 backdrop-blur-xl">
        <div className="p-6 border-b border-slate-800">
          <Link href="/admin/dashboard" className="text-lg font-semibold text-white">
            لوحة الإدارة
          </Link>
          <p className="text-xs text-slate-500 mt-2">إدارة الموقع والمحتوى</p>
        </div>
        <nav className="p-4 space-y-1 text-sm text-slate-300">
          {links.map((link) => {
            const isActive = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                  isActive
                    ? 'bg-sky-500 text-white'
                    : 'hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <span className="text-lg">{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            )
          })}
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10"
          >
            <FiLogOut />
            تسجيل الخروج
          </button>
        </nav>
      </aside>
      <div className="flex-1 flex flex-col">
        <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-white">لوحة التحكم</h1>
            <p className="text-xs text-slate-500">مرحباً محمد، إليك مستجدات موقعك اليوم.</p>
          </div>
          <button
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-slate-700 text-slate-300 hover:text-white hover:border-sky-500"
          >
            <FiLogOut />
            تسجيل الخروج
          </button>
        </header>
        <main className="flex-1 p-6 bg-slate-950/80 relative overflow-x-hidden">
          {children}
        </main>
      </div>
      <AdminAssistant />
    </div>
  )
}
