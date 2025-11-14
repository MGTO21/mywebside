"use client"

import { SectionTitle } from '@/components/ui/SectionTitle'
import { motion } from 'framer-motion'
import { useLanguage } from '@/context/LanguageContext'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

export function AboutSection() {
  const { dictionary } = useLanguage()
  const defaultAbout = dictionary.about as any
  const [about, setAbout] = useState<any>(defaultAbout)

  useEffect(() => {
    let mounted = true

    async function fetchAndSet() {
      try {
        const res = await api.getSiteSettings()
        const settings = res?.data || {}

        const skillList = (() => {
          try {
            const raw = settings.about_skillList
            if (!raw) return defaultAbout.skillList
            return typeof raw === 'string' ? JSON.parse(raw) : raw
          } catch (e) {
            console.warn('[WARN] AboutSection - invalid about_skillList JSON')
            return defaultAbout.skillList
          }
        })()

        const achievements = (() => {
          try {
            const raw = settings.about_achievements
            if (!raw) return defaultAbout.achievements
            return typeof raw === 'string' ? JSON.parse(raw) : raw
          } catch (e) {
            console.warn('[WARN] AboutSection - invalid about_achievements JSON')
            return defaultAbout.achievements
          }
        })()

        const educationItems = (() => {
          try {
            const raw = settings.about_educationItems
            if (!raw) return defaultAbout.educationItems
            return typeof raw === 'string' ? JSON.parse(raw) : raw
          } catch (e) {
            return defaultAbout.educationItems
          }
        })()

        const merged = {
          ...defaultAbout,
          title: settings.about_title || defaultAbout.title,
          subtitle: settings.about_subtitle || defaultAbout.subtitle,
          heading: settings.about_heading || defaultAbout.heading,
          description: settings.about_description || defaultAbout.description,
          educationItems,
          valuesTitle: settings.about_valuesTitle || defaultAbout.valuesTitle,
          valuesItems: settings.about_valuesItems || defaultAbout.valuesItems,
          methodologyTitle: settings.about_methodologyTitle || defaultAbout.methodologyTitle,
          methodologyDescription: settings.about_methodologyDescription || defaultAbout.methodologyDescription,
          skillList,
          achievements
        }

        if (mounted) setAbout(merged)
      } catch (err) {
        console.warn('[WARN] AboutSection - failed to load site settings', err)
      }
    }

    // initial load
    fetchAndSet()

    // live update listeners
    let bc: BroadcastChannel | null = null
    try {
      if ('BroadcastChannel' in window) {
        bc = new BroadcastChannel('site-settings')
        bc.onmessage = () => fetchAndSet()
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
  }, [defaultAbout])

  return (
    <section id="about" className="section-padding">
      <div className="container mx-auto px-4">
        <SectionTitle title={about.title} subtitle={about.subtitle} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mt-10">
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="glass-panel rounded-3xl p-8 space-y-6"
          >
            <h3 className="text-2xl font-semibold text-white">{about.heading}</h3>
            <p className="text-slate-300 leading-relaxed">{about.description}</p>
            <div className="grid grid-cols-2 gap-4 text-sm text-slate-400">
              <div>
                <span className="font-semibold text-slate-200">{about.educationTitle}</span>
                <div className="mt-2 space-y-1">
                  {(about.educationItems as string[]).map((item: string) => (
                    <p key={item}>{item}</p>
                  ))}
                </div>
              </div>
              <div>
                <span className="font-semibold text-slate-200">{about.valuesTitle}</span>
                <div className="mt-2 space-y-1">
                  {(about.valuesItems as string[]).map((item: string) => (
                    <p key={item}>{item}</p>
                  ))}
                </div>
              </div>
            </div>
            <div className="border border-sky-500/20 rounded-2xl p-6">
              <h4 className="text-lg font-semibold text-white mb-2">{about.methodologyTitle}</h4>
              <p className="text-slate-300">{about.methodologyDescription}</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <div className="glass-panel rounded-3xl p-6">
              <h4 className="text-lg font-semibold text-white mb-4">{about.skillsTitle}</h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-300">
                {(about.skillList as string[]).map((skill: string) => (
                  <li key={skill} className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-sky-500" /> {skill}
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-panel rounded-3xl p-6">
              <h4 className="text-lg font-semibold text-white mb-4">{about.achievementsTitle}</h4>
              <ul className="space-y-3 text-sm text-slate-300">
                {(about.achievements as string[]).map((achievement: string) => (
                  <li key={achievement}>{achievement}</li>
                ))}
              </ul>
            </div>

            <div className="glass-panel rounded-3xl p-6 border border-sky-500/20">
              <h4 className="text-lg font-semibold text-white mb-3">{about.helpTitle}</h4>
              <p className="text-slate-300">{about.helpDescription}</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
