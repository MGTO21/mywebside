"use client"

import { motion } from 'framer-motion'
import Link from 'next/link'
import { FiArrowLeft, FiDownload } from 'react-icons/fi'
import { useLanguage } from '@/context/LanguageContext'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

export function HeroSection() {
  const { dictionary, language } = useLanguage()
  const defaultHero = dictionary.hero as any
  const [hero, setHero] = useState<any>(defaultHero)

  useEffect(() => {
    let mounted = true

    async function fetchAndSet() {
      try {
        const res = await api.getSiteSettings()
        const settings = res?.data || {}

        // attempt to read hero-related settings (support JSON for stats)
        const stats = (() => {
          try {
            const raw = settings.hero_stats
            if (!raw) return defaultHero.stats
            return typeof raw === 'string' ? JSON.parse(raw) : raw
          } catch (e) {
            console.warn('[WARN] HeroSection - invalid hero_stats JSON, using defaults')
            return defaultHero.stats
          }
        })()

        const merged = {
          ...defaultHero,
          badge: settings.hero_badge || defaultHero.badge,
          title: settings.hero_title || defaultHero.title,
          highlight: settings.hero_highlight || defaultHero.highlight,
          subtitle: settings.hero_subtitle || defaultHero.subtitle,
          lead: settings.hero_lead || defaultHero.lead,
          primaryCta: settings.hero_primaryCta || defaultHero.primaryCta,
          secondaryCta: settings.hero_secondaryCta || defaultHero.secondaryCta,
          stats,
          stack: settings.hero_stack || defaultHero.stack,
          stackDescription: settings.hero_stackDescription || defaultHero.stackDescription,
          stackNote: settings.hero_stackNote || defaultHero.stackNote,
          services: settings.hero_services || defaultHero.services,
          servicesDescription: settings.hero_servicesDescription || defaultHero.servicesDescription,
          industries: settings.hero_industries || defaultHero.industries,
          industriesDescription: settings.hero_industriesDescription || defaultHero.industriesDescription,
          approach: settings.hero_approach || defaultHero.approach,
          approachDescription: settings.hero_approachDescription || defaultHero.approachDescription
        }

        if (mounted) setHero(merged)
      } catch (err) {
        console.warn('[WARN] HeroSection - Failed to load site settings', err)
      }
    }

    // initial load
    fetchAndSet()

    // listen for updates from admin page: BroadcastChannel preferred, fallback to storage event
    let bc: BroadcastChannel | null = null
    try {
      if ('BroadcastChannel' in window) {
        bc = new BroadcastChannel('site-settings')
        bc.onmessage = () => {
          fetchAndSet()
        }
      }
    } catch (e) {
      bc = null
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'site_settings_updated') fetchAndSet()
    }

    window.addEventListener('storage', onStorage)

    return () => {
      mounted = false
      if (bc) {
        try {
          bc.close()
        } catch (e) {}
      }
      window.removeEventListener('storage', onStorage)
    }
  }, [defaultHero])

  return (
    <section id="hero" className="section-padding hero-gradient relative overflow-hidden">
      <div className="absolute inset-0 opacity-40">
        <div className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-sky-500/10 to-transparent" />
      </div>
      <div className="container mx-auto px-4 relative">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="space-y-6"
          >
            <span className="inline-flex items-center gap-2 text-sky-400 bg-sky-500/10 px-4 py-2 rounded-full text-sm font-semibold">
              {hero.badge}
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight">
              {hero.title}{' '}
              <span className="gradient-text">{hero.highlight}</span>
              <br />
              {hero.subtitle}
            </h1>
            <p className="text-slate-300 text-lg leading-relaxed max-w-2xl">
              {hero.lead}
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="#contact"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-sky-500 hover:bg-sky-400 text-white font-semibold transition-colors"
              >
                {hero.primaryCta}
                <FiArrowLeft className={language === 'ar' ? '' : 'rotate-180'} />
              </Link>
              <a
                href="/resume.pdf"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-sky-500/40 text-sky-300 hover:border-sky-400 hover:text-sky-200 transition-colors"
              >
                {hero.secondaryCta}
                <FiDownload />
              </a>
            </div>
            <div className="grid grid-cols-3 gap-6 pt-6">
              {(hero.stats as { label: string; value: string }[]).map((item) => (
                <div key={item.label} className="glass-panel rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-white">{item.value}</div>
                  <div className="text-xs text-slate-400 mt-1">{item.label}</div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="relative"
          >
            <div className="relative rounded-3xl border border-sky-500/20 overflow-hidden bg-slate-900/60 backdrop-blur-xl p-6 sm:p-8">
              <div className="absolute inset-0 bg-gradient-to-br from-sky-500/20 via-transparent to-blue-500/10" />
              <div className="relative space-y-6">
                <div className="rounded-2xl bg-slate-950/70 border border-sky-500/10 p-6">
                  <span className="text-sm text-slate-400">{hero.stack}</span>
                  <div className="mt-3 text-lg font-semibold text-white">{hero.stackDescription}</div>
                  <p className="mt-2 text-sm text-slate-400">{hero.stackNote}</p>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="glass-panel rounded-xl p-4">
                    <span className="text-slate-400">{hero.services}</span>
                    <p className="mt-1 font-semibold text-white">{hero.servicesDescription}</p>
                  </div>
                  <div className="glass-panel rounded-xl p-4">
                    <span className="text-slate-400">{hero.industries}</span>
                    <p className="mt-1 font-semibold text-white">{hero.industriesDescription}</p>
                  </div>
                </div>
                <div className="glass-panel rounded-xl p-4">
                  <span className="text-slate-400 text-sm">{hero.approach}</span>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">{hero.approachDescription}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
