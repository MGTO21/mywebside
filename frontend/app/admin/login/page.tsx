'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import { api } from '@/lib/api'
import { FiLock, FiMail } from 'react-icons/fi'
import Link from 'next/link'

interface LoginForm {
  email: string
  password: string
}

export default function AdminLoginPage() {
  const router = useRouter()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<LoginForm>()
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (data: LoginForm) => {
    setError(null)
    try {
      const response = await api.login(data)
      localStorage.setItem('portfolio_admin_token', response.token)
      router.push('/admin/dashboard')
    } catch (err: any) {
      setError(err?.message || 'بيانات الدخول غير صحيحة')
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
      <div className="max-w-md w-full space-y-6">
        <Link href="/" className="text-sky-400 text-sm">
          ← العودة للموقع
        </Link>
        <div className="glass-panel rounded-3xl p-8 border border-sky-500/20">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-white">تسجيل الدخول</h1>
            <p className="text-sm text-slate-400 mt-2">لوحة التحكم لإدارة المحتوى</p>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm text-slate-300 mb-2">البريد الإلكتروني</label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  className="w-full rounded-xl bg-slate-900/70 border border-slate-700 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/40 px-12 py-3 text-sm text-white placeholder:text-slate-500"
                  placeholder="admin@example.com"
                  {...register('email', { required: 'البريد الإلكتروني مطلوب' })}
                />
              </div>
              {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-2">كلمة المرور</label>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  className="w-full rounded-xl bg-slate-900/70 border border-slate-700 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/40 px-12 py-3 text-sm text-white placeholder:text-slate-500"
                  placeholder="********"
                  {...register('password', { required: 'كلمة المرور مطلوبة' })}
                />
              </div>
              {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>}
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-sky-500 hover:bg-sky-400 text-white font-semibold transition-colors disabled:opacity-70"
            >
              {isSubmitting ? 'جاري الدخول...' : 'دخول'}
            </button>
            {error && <p className="text-sm text-red-400 text-center">{error}</p>}
          </form>
        </div>
      </div>
    </div>
  )
}
