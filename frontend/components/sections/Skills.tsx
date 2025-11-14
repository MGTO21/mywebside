'use client'

import { SectionTitle } from '@/components/ui/SectionTitle'
import { Skill } from '@/types'
import { motion } from 'framer-motion'
import { useLanguage } from '@/context/LanguageContext'

interface SkillsSectionProps {
  skills: Skill[]
}

const categoriesOrder = ['Frontend', 'Backend', 'Database', 'Language', 'DevOps']

export function SkillsSection({ skills }: SkillsSectionProps) {
  const { dictionary, language } = useLanguage()
  const translations = dictionary.skills as any
  const grouped = skills.reduce<Record<string, Skill[]>>((acc, skill) => {
    const category = skill.category || 'أخرى'
    acc[category] = acc[category] || []
    acc[category].push(skill)
    return acc
  }, {})

  const sortedCategories = Object.keys(grouped).sort((a, b) => {
    const indexA = categoriesOrder.indexOf(a)
    const indexB = categoriesOrder.indexOf(b)
    if (indexA === -1 && indexB === -1) return a.localeCompare(b)
    if (indexA === -1) return 1
    if (indexB === -1) return -1
    return indexA - indexB
  })

  return (
    <section id="skills" className="section-padding bg-slate-950/60">
      <div className="container mx-auto px-4">
        <SectionTitle
          title={translations.title}
          subtitle={translations.subtitle}
          align="center"
        />
        <div className="mt-12 grid grid-cols-1 gap-8">
          {sortedCategories.map((category) => (
            <motion.div
              key={category}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              viewport={{ once: true }}
              className="glass-panel rounded-3xl p-6"
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <h3 className="text-xl font-semibold text-white">{category}</h3>
                <div className="h-[1px] flex-1 bg-slate-800" />
                <span className="text-xs text-slate-400 uppercase tracking-widest">
                  {grouped[category].length} مهارة
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {grouped[category]
                  .sort((a, b) => (b.proficiency || 0) - (a.proficiency || 0))
                  .map((skill) => (
                    <div
                      key={skill.id}
                      className="border border-sky-500/10 rounded-2xl p-5 flex flex-col gap-3 bg-slate-900/50 hover:border-sky-400/40 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="text-lg font-semibold text-white">{skill.name}</div>
                        <div className="text-xs text-slate-400">{skill.proficiency}%</div>
                      </div>
                      <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${skill.proficiency}%` }}
                          transition={{ duration: 0.6, delay: 0.1 }}
                          viewport={{ once: true }}
                          className="h-full rounded-full bg-gradient-to-r from-sky-400 via-cyan-400 to-blue-500"
                        />
                      </div>
                      {skill.icon && (
                        <span className="text-xs text-slate-500">
                          {language === 'ar' ? 'أيقونة:' : 'Icon:'} {skill.icon}
                        </span>
                      )}
                    </div>
                  ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
