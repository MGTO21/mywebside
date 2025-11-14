'use client'

import { AdminLayout } from '@/components/admin/AdminLayout'
import { api } from '@/lib/api'
import { SiteSettings } from '@/types'
import { useAdminAuth } from '@/hooks/useAdminAuth'
import { useEffect, useState } from 'react'
import HeroStatsEditor from '@/components/admin/HeroStatsEditor'
import StringListEditor from '@/components/admin/StringListEditor'
import { useForm } from 'react-hook-form'
import { FiCheckCircle, FiAlertCircle, FiX, FiSave } from 'react-icons/fi'

export default function AdminSettingsPage() {
  const { token, isLoading: authLoading } = useAdminAuth({ requireAuth: true })
  const [settings, setSettings] = useState<Partial<SiteSettings>>({})
  const [heroStats, setHeroStats] = useState<{ label: string; value: string }[]>([])
  const [aboutSkills, setAboutSkills] = useState<string[]>([])
  const [aboutAchievements, setAboutAchievements] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting, isDirty }
  } = useForm<SiteSettings>({
    defaultValues: {
      site_name: '',
      site_description: '',
      site_email: '',
      site_phone: '',
      facebook_url: '',
      twitter_url: '',
      linkedin_url: '',
      github_url: '',
      primary_color: '#0ea5e9',
      secondary_color: '#0284c7'
    }
  })


  const loadSettings = async () => {
    try {
      setLoading(true)
      const response = await api.getSiteSettings()
      const data = (response as any).data || {}
      setSettings(data)
      reset({
        site_name: data.site_name || '',
        site_description: data.site_description || '',
        site_email: data.site_email || '',
        site_phone: data.site_phone || '',
        facebook_url: data.facebook_url || '',
        twitter_url: data.twitter_url || '',
        linkedin_url: data.linkedin_url || '',
        github_url: data.github_url || '',
        primary_color: data.primary_color || '#0ea5e9',
        secondary_color: data.secondary_color || '#0284c7'
      })

      // ضبط حقول الهيرو الافتراضية إن كانت موجودة في قاعدة البيانات كـ site_settings
      // حقول الهيرو قد تكون مفيدة للتحكم بالمحتوى الديناميكي من لوحة الإدارة
      reset((prev) => ({
        ...prev,
        // استخدم القيم المسماة hero_* من site_settings إن وجدت
        // يتم إضافتها كمفاتيح عامة في نفس جدول site_settings
        hero_badge: data.hero_badge || '',
        hero_title: data.hero_title || '',
        hero_highlight: data.hero_highlight || '',
        hero_subtitle: data.hero_subtitle || '',
        hero_lead: data.hero_lead || '',
        hero_primaryCta: data.hero_primaryCta || '',
        hero_secondaryCta: data.hero_secondaryCta || '',
        hero_stats: data.hero_stats || JSON.stringify(defaultHeroStats()),
        hero_stack: data.hero_stack || '',
        hero_stackDescription: data.hero_stackDescription || '',
        hero_stackNote: data.hero_stackNote || '',
        hero_services: data.hero_services || '',
        hero_servicesDescription: data.hero_servicesDescription || '',
        hero_industries: data.hero_industries || '',
        hero_industriesDescription: data.hero_industriesDescription || '',
        hero_approach: data.hero_approach || '',
        hero_approachDescription: data.hero_approachDescription || ''
      }))

      // initialize editors state
      try {
        const parsedStats = data.hero_stats ? (typeof data.hero_stats === 'string' ? JSON.parse(data.hero_stats) : data.hero_stats) : defaultHeroStats()
        setHeroStats(Array.isArray(parsedStats) ? parsedStats : defaultHeroStats())
      } catch (e) {
        setHeroStats(defaultHeroStats())
      }

      try {
        const skills = data.about_skillList ? (typeof data.about_skillList === 'string' ? JSON.parse(data.about_skillList) : data.about_skillList) : []
        setAboutSkills(Array.isArray(skills) ? skills : [])
      } catch (e) {
        setAboutSkills([])
      }

      try {
        const ach = data.about_achievements ? (typeof data.about_achievements === 'string' ? JSON.parse(data.about_achievements) : data.about_achievements) : []
        setAboutAchievements(Array.isArray(ach) ? ach : [])
      } catch (e) {
        setAboutAchievements([])
      }
    } catch (error: any) {
      console.error('Failed to load settings', error)
      setMessage({ type: 'error', text: 'فشل تحميل الإعدادات: ' + (error?.message || '') })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) {
      loadSettings()
    }
  }, [token, reset])

  function defaultHeroStats() {
    return [
      { label: 'خبرة', value: '7+ سنوات' },
      { label: 'مشاريع منجزة', value: '45+' },
      { label: 'عملاء سعداء', value: '30+' }
    ]
  }

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 5000)
  }

  const onSubmit = async (data: SiteSettings) => {
    if (!token) {
      showMessage('error', 'غير مصرح لك. يرجى تسجيل الدخول مرة أخرى.')
      return
    }

    console.log('[DEBUG] Settings onSubmit - Form data:', data)

    try {
      // تنظيف البيانات: تحويل القيم الفارغة إلى سلسلة فارغة (وليس null)
      const cleanedData: Record<string, string> = {}
      Object.keys(data).forEach((key) => {
        const value = (data as any)[key]
        // إذا كانت القيمة موجودة وليست فارغة، استخدمها. وإلا استخدم سلسلة فارغة
        cleanedData[key] = value && typeof value === 'string' && value.trim() ? value.trim() : (value || '')
      })

      // أضف القوائم المُحرّرة: heroStats، aboutSkills، aboutAchievements
      try {
        cleanedData.hero_stats = JSON.stringify(heroStats || [])
      } catch (e) {
        cleanedData.hero_stats = JSON.stringify([])
      }

      try {
        cleanedData.about_skillList = JSON.stringify(aboutSkills || [])
      } catch (e) {
        cleanedData.about_skillList = JSON.stringify([])
      }

      try {
        cleanedData.about_achievements = JSON.stringify(aboutAchievements || [])
      } catch (e) {
        cleanedData.about_achievements = JSON.stringify([])
      }

      console.log('[DEBUG] Settings onSubmit - Cleaned data:', cleanedData)

      const response = await api.updateSettings(token, cleanedData)
      
      console.log('[DEBUG] Settings onSubmit - Response:', response)

      if (response?.data) {
        // إعادة تحميل الإعدادات من قاعدة البيانات للتأكد
        await loadSettings()
        showMessage('success', 'تم تحديث الإعدادات بنجاح!')
        try {
          // Notify other open pages (home, etc.) to re-fetch settings immediately
          if (typeof BroadcastChannel !== 'undefined') {
            try {
              const bc = new BroadcastChannel('site-settings')
              bc.postMessage({ type: 'updated', ts: Date.now() })
              bc.close()
            } catch (e) {
              // ignore
            }
          }
        } catch (e) {
          // ignore
        }

        try {
          // storage event fallback for other tabs
          localStorage.setItem('site_settings_updated', Date.now().toString())
        } catch (e) {
          // ignore
        }
      } else {
        showMessage('error', 'فشل تحديث الإعدادات')
      }
    } catch (error: any) {
      console.error('Failed to update settings', error)
      showMessage('error', 'فشل تحديث الإعدادات: ' + (error?.message || 'خطأ غير معروف'))
    }
  }

  if (authLoading || loading) {
    return (
      <AdminLayout>
        <div className="text-slate-400 text-center py-8">جاري التحميل...</div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      {message && (
        <div
          className={`fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-6 py-3 rounded-full ${
            message.type === 'success' ? 'bg-emerald-500/90' : 'bg-red-500/90'
          } text-white shadow-lg`}
        >
          {message.type === 'success' ? <FiCheckCircle /> : <FiAlertCircle />}
          <span>{message.text}</span>
          <button onClick={() => setMessage(null)} className="ml-2 hover:opacity-70">
            <FiX />
          </button>
        </div>
      )}

      <div className="border border-sky-500/10 rounded-3xl bg-slate-900/60 backdrop-blur-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-white">إعدادات الموقع</h2>
          <div className="flex items-center gap-4">
            <div className="text-xs text-slate-500">
              {isDirty ? '⚠️ لديك تغييرات غير محفوظة' : '✅ كل التغييرات محفوظة'}
            </div>
            <button
              type="submit"
              form="settings-form"
              disabled={isSubmitting || !isDirty}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-sky-500 hover:bg-sky-400 text-white font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <span className="animate-spin">⏳</span> جاري الحفظ...
                </>
              ) : (
                <>
                  <FiSave /> حفظ التغييرات
                </>
              )}
            </button>
          </div>
        </div>
        <form id="settings-form" onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div>
            <label className="text-slate-300 mb-2 block">اسم الموقع</label>
            <input
              type="text"
              className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition"
              placeholder="اسم موقعك"
              {...register('site_name')}
            />
          </div>
          <div>
            <label className="text-slate-300 mb-2 block">وصف الموقع</label>
            <input
              type="text"
              className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition"
              placeholder="وصف مختصر للموقع"
              {...register('site_description')}
            />
          </div>
          <div>
            <label className="text-slate-300 mb-2 block">
              البريد الإلكتروني <span className="text-red-400">*</span>
            </label>
            <input
              type="email"
              className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition"
              placeholder="contact@example.com"
              {...register('site_email', {
                required: 'البريد الإلكتروني مطلوب',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'البريد الإلكتروني غير صحيح'
                }
              })}
            />
          </div>
          <div>
            <label className="text-slate-300 mb-2 block">
              رقم الهاتف <span className="text-red-400">*</span>
            </label>
            <input
              type="tel"
              className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition"
              placeholder="+966 50 123 4567"
              {...register('site_phone', {
                required: 'رقم الهاتف مطلوب'
              })}
            />
          </div>
          <div>
            <label className="text-slate-300 mb-2 block">رابط فيسبوك</label>
            <input
              type="url"
              className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition"
              placeholder="https://facebook.com/yourpage"
              {...register('facebook_url')}
            />
          </div>
          <div>
            <label className="text-slate-300 mb-2 block">رابط تويتر</label>
            <input
              type="url"
              className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition"
              placeholder="https://twitter.com/yourhandle"
              {...register('twitter_url')}
            />
          </div>
          <div>
            <label className="text-slate-300 mb-2 block">رابط لينكدإن</label>
            <input
              type="url"
              className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition"
              placeholder="https://linkedin.com/in/yourprofile"
              {...register('linkedin_url')}
            />
          </div>
          <div>
            <label className="text-slate-300 mb-2 block">رابط GitHub</label>
            <input
              type="url"
              className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition"
              placeholder="https://github.com/yourusername"
              {...register('github_url')}
            />
          </div>
          <div>
            <label className="text-slate-300 mb-2 block">اللون الأساسي</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                className="w-20 h-12 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer"
                {...register('primary_color')}
              />
              <input
                type="text"
                className="flex-1 rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition"
                {...register('primary_color')}
              />
            </div>
          </div>
          <div>
            <label className="text-slate-300 mb-2 block">اللون الثانوي</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                className="w-20 h-12 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer"
                {...register('secondary_color')}
              />
              <input
                type="text"
                className="flex-1 rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition"
                {...register('secondary_color')}
              />
            </div>
          </div>

          {/* Hero content settings */}
          <div className="md:col-span-2">
            <h3 className="text-white font-semibold mb-3">محتوى الهيرو (Hero)</h3>
          </div>

          <div>
            <label className="text-slate-300 mb-2 block">شارة الهيرو (badge)</label>
            <input type="text" className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-white" {...register('hero_badge' as any)} />
          </div>
          <div>
            <label className="text-slate-300 mb-2 block">عنوان الهيرو (title)</label>
            <input type="text" className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-white" {...register('hero_title' as any)} />
          </div>
          <div>
            <label className="text-slate-300 mb-2 block">الجزء المميّز في العنوان (highlight)</label>
            <input type="text" className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-white" {...register('hero_highlight' as any)} />
          </div>
          <div>
            <label className="text-slate-300 mb-2 block">العنوان الفرعي (subtitle)</label>
            <input type="text" className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-white" {...register('hero_subtitle' as any)} />
          </div>
          <div className="md:col-span-2">
            <label className="text-slate-300 mb-2 block">النص الرئيسي (lead)</label>
            <textarea rows={3} className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-white" {...register('hero_lead' as any)} />
          </div>

          <div>
            <label className="text-slate-300 mb-2 block">زر الاتصال (primaryCta)</label>
            <input type="text" className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-white" {...register('hero_primaryCta' as any)} />
          </div>
          <div>
            <label className="text-slate-300 mb-2 block">زر التنزيل (secondaryCta)</label>
            <input type="text" className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-white" {...register('hero_secondaryCta' as any)} />
          </div>

          <div className="md:col-span-2">
            <label className="text-slate-300 mb-2 block">إحصائيات الهيرو</label>
            <div className="w-full rounded-xl bg-slate-900 border border-slate-800 p-4">
              <HeroStatsEditor value={heroStats} onChange={setHeroStats} />
            </div>
            <div className="text-xs text-slate-500 mt-2">أضف/احذف صفوف الإحصائيات (وسم + قيمة).</div>
          </div>

          {/* About content settings */}
          <div className="md:col-span-2">
            <h3 className="text-white font-semibold mb-3">محتوى قسم من أنا (About)</h3>
          </div>

          <div className="md:col-span-2">
            <label className="text-slate-300 mb-2 block">الوصف (description)</label>
            <textarea rows={4} className="w-full rounded-xl bg-slate-900 border border-slate-800 px-4 py-3 text-white" {...register('about_description' as any)} />
          </div>

          <div className="md:col-span-2">
            <label className="text-slate-300 mb-2 block">قائمة المهارات</label>
            <div className="w-full rounded-xl bg-slate-900 border border-slate-800 p-4">
              <StringListEditor value={aboutSkills} onChange={setAboutSkills} placeholder="مهارة" />
            </div>
            <div className="text-xs text-slate-500 mt-2">أضف/احذف المهارات التي تظهر في قسم من أنا.</div>
          </div>

          <div className="md:col-span-2">
            <label className="text-slate-300 mb-2 block">قائمة الإنجازات</label>
            <div className="w-full rounded-xl bg-slate-900 border border-slate-800 p-4">
              <StringListEditor value={aboutAchievements} onChange={setAboutAchievements} placeholder="إنجاز" />
            </div>
          </div>
        </form>
      </div>
    </AdminLayout>
  )
}
