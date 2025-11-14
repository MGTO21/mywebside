'use client'

import { motion } from 'framer-motion'
import { useLanguage } from '@/context/LanguageContext'

interface SectionTitleProps {
  title: string
  subtitle?: string
  align?: 'start' | 'center'
}

export function SectionTitle({ title, subtitle, align = 'start' }: SectionTitleProps) {
  const { language } = useLanguage()
  return (
    <div className={`flex flex-col gap-3 ${align === 'center' ? 'items-center text-center' : ''}`}>
      <motion.span
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        viewport={{ once: true }}
        className="inline-flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-sky-400"
      >
        <span className="w-12 h-[1px] bg-sky-500/70" />
        {language === 'ar' ? 'قسم' : 'Section'}
      </motion.span>
      <motion.h2
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        viewport={{ once: true }}
        className="section-title"
      >
        {title}
      </motion.h2>
      {subtitle && (
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          viewport={{ once: true }}
          className={`section-subtitle ${align === 'center' ? 'mx-auto' : ''}`}
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  )
}
