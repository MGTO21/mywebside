'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import { api } from '@/lib/api'
import type { SiteSettings } from '@/types'

export function Footer() {
  const { dictionary, language } = useLanguage()
  const footer = dictionary.footer as any
  const [settings, setSettings] = useState<Partial<SiteSettings> | null>(null)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const res = await api.getSiteSettings()
        if (mounted && res && res.data) {
          setSettings(res.data)
        }
      } catch (err) {
        console.warn('[WARN] Footer - Failed to load site settings:', err)
      }
    })()
    return () => {
      mounted = false
    }
  }, [])

  const email = settings?.site_email || 'contact@example.com'
  const phone = settings?.site_phone || '+966 50 123 4567'
  const siteName = settings?.site_name || (language === 'ar' ? 'محمد معتصم' : 'Mohammed Moatasem')

  return (
    <footer className="border-t border-slate-800 bg-slate-950">
      <div className="container mx-auto px-4 py-10 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-semibold text-white mb-2">{siteName}</h3>
            <p className="text-slate-400 text-sm leading-relaxed">{footer.description}</p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-200 mb-3">{footer.contact}</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                {language === 'ar' ? 'البريد الإلكتروني:' : 'Email:'}{' '}
                <a href={`mailto:${email}`} className="hover:text-sky-400">
                  {email}
                </a>
              </li>
              <li>
                {language === 'ar' ? 'الهاتف:' : 'Phone:'}{' '}
                <a href={`tel:${phone}`} className="hover:text-sky-400">
                  {phone}
                </a>
              </li>
              <li className="flex flex-wrap gap-3">
                <Link href={settings?.linkedin_url || 'https://linkedin.com'} className="hover:text-sky-400 transition-colors">
                  LinkedIn
                </Link>
                <Link href={settings?.github_url || 'https://github.com'} className="hover:text-sky-400 transition-colors">
                  GitHub
                </Link>
                <Link href={settings?.twitter_url || 'https://twitter.com'} className="hover:text-sky-400 transition-colors">
                  Twitter
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-200 mb-3">{footer.services}</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>{language === 'ar' ? 'تطوير مواقع ويب حديثة' : 'Modern website development'}</li>
              <li>{language === 'ar' ? 'تطوير تطبيقات أعمال' : 'Business application development'}</li>
              <li>{language === 'ar' ? 'استشارات برمجية متخصصة' : 'Specialized software consulting'}</li>
              <li>{language === 'ar' ? 'صيانة وتحسين الأداء' : 'Maintenance & performance tuning'}</li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col md:flex-row items-center justify-between text-slate-600 text-sm">
          <span>
            © {new Date().getFullYear()} {siteName}. {footer.rights}
          </span>
          <Link href="#hero" className="hover:text-sky-400 transition-colors">
            {footer.backToTop}
          </Link>
        </div>
      </div>
    </footer>
  )
}
