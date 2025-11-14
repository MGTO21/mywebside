'use client'

import { SectionTitle } from '@/components/ui/SectionTitle'
import { Service } from '@/types'
import { motion } from 'framer-motion'
import { FiArrowLeft } from 'react-icons/fi'
import { useLanguage } from '@/context/LanguageContext'

interface ServicesSectionProps {
  services: Service[]
}

export function ServicesSection({ services }: ServicesSectionProps) {
  const { dictionary, language } = useLanguage()
  const translations = dictionary.services as any

  return (
    <section id="services" className="section-padding">
      <div className="container mx-auto px-4">
        <SectionTitle
          title={translations.title}
          subtitle={translations.subtitle}
          align="center"
        />
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {services.map((service, index) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              viewport={{ once: true }}
              className={`relative rounded-3xl p-6 border border-sky-500/15 bg-slate-900/40 backdrop-blur-xl hover:border-sky-400/50 transition-colors ${
                service.featured ? 'shadow-2xl shadow-sky-500/10' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="text-sm uppercase tracking-widest text-sky-400">
                  {service.featured ? translations.featuredLabel : translations.defaultLabel}
                </div>
                {service.icon && (
                  <div className="text-3xl text-sky-400/80">{service.icon}</div>
                )}
              </div>
              <h3 className="text-xl font-semibold text-white mt-4">{service.title}</h3>
              <p className="text-slate-300 text-sm leading-relaxed mt-3">
                {service.description || (language === 'ar' ? 'وصف الخدمة سيتوفر قريباً.' : 'Service description coming soon.')}
              </p>
              {service.price_range && (
                <div className="mt-4 text-xs text-slate-400">
                  {language === 'ar' ? 'الاستثمار:' : 'Investment:'} {service.price_range}
                </div>
              )}
              <div className="mt-6 flex items-center justify-between text-sm text-sky-300">
                <span>{translations.contactLabel}</span>
                <FiArrowLeft className={dictionary.language === 'ar' ? '' : 'rotate-180'} />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
