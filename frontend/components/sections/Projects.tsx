'use client'

import { SectionTitle } from '@/components/ui/SectionTitle'
import { Project } from '@/types'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { useMemo, useState } from 'react'
import { FiArrowLeft, FiGithub, FiLink } from 'react-icons/fi'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Pagination } from 'swiper/modules'
import { useLanguage } from '@/context/LanguageContext'

interface ProjectsSectionProps {
  projects: Project[]
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const { dictionary, language } = useLanguage()
  const translations = dictionary.projects as any
  const categories = translations.categories as { label: string; value: string }[]
  const [selectedCategory, setSelectedCategory] = useState<string>(categories[0].value)

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'all') return projects
    return projects.filter((project) => project.category === selectedCategory)
  }, [projects, selectedCategory])

  return (
    <section id="projects" className="section-padding">
      <div className="container mx-auto px-4">
        <SectionTitle
          title={translations.title}
          subtitle={translations.subtitle}
        />

        <div className="mt-10 flex flex-wrap gap-3">
          {categories.map((category) => {
            const isActive = selectedCategory === category.value
            return (
              <button
                key={category.value}
                onClick={() => setSelectedCategory(category.value)}
                className={`px-4 py-2 rounded-full border text-sm transition-all ${
                  isActive
                    ? 'border-sky-500 bg-sky-500 text-white'
                    : 'border-slate-700 text-slate-300 hover:border-sky-500/50 hover:text-sky-200'
                }`}
              >
                {category.label}
              </button>
            )
          })}
        </div>

        <AnimatePresence mode="popLayout">
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredProjects.map((project) => (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="relative overflow-hidden rounded-3xl border border-sky-500/15 bg-slate-900/40 backdrop-blur-xl group"
              >
                <div className="relative overflow-hidden rounded-t-3xl border-b border-slate-800">
                  {project.images && project.images.length > 0 ? (
                    <Swiper
                      modules={[Pagination]}
                      pagination={{ clickable: true }}
                      className="w-full h-[18rem]"
                    >
                      {project.images.map((image) => (
                        <SwiperSlide key={image.id} className="relative w-full h-full">
                          <img
                            src={image.url}
                            alt={image.caption || project.title}
                            className="w-full h-full object-cover"
                            loading="lazy"
                            decoding="async"
                            fetchPriority="low"
                          />
                        </SwiperSlide>
                      ))}
                    </Swiper>
                  ) : project.image_url ? (
                    <div className="aspect-[16/10] relative overflow-hidden">
                      <Image
                        src={project.image_url}
                        alt={project.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className="aspect-[16/10] relative overflow-hidden">
                      <div className="absolute inset-0 bg-slate-900 flex items-center justify-center text-slate-600 text-sm">
                        {translations.placeholder}
                      </div>
                    </div>
                  )}
                  {project.category && (
                    <span className="absolute top-4 right-4 bg-slate-950/80 text-xs px-3 py-1 rounded-full text-slate-200">
                      {project.category}
                    </span>
                  )}
                  {project.featured && (
                    <span className="absolute top-4 left-4 bg-sky-500 text-xs px-3 py-1 rounded-full text-white">
                      مشروع مميز
                    </span>
                  )}
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-semibold text-white">{project.title}</h3>
                    <div className="flex items-center gap-3 text-slate-400">
                      {project.github_url && (
                        <a
                          href={project.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="GitHub"
                          className="hover:text-sky-400 transition-colors"
                        >
                          <FiGithub size={20} />
                        </a>
                      )}
                      {project.project_url && (
                        <a
                          href={project.project_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Live Preview"
                          className="hover:text-sky-400 transition-colors"
                        >
                          <FiLink size={20} />
                        </a>
                      )}
                    </div>
                  </div>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    {project.short_description || project.description || 'سيتم إضافة وصف المشروع قريباً.'}
                  </p>
                  {project.technologies && (
                    <div className="flex flex-wrap gap-2 text-xs text-slate-300">
                      {project.technologies.map((tech) => (
                        <span key={tech} className="px-3 py-1 rounded-full bg-slate-800/70 border border-slate-700">
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                  <a
                    href={`/projects/${project.id}`}
                    className="inline-flex items-center gap-2 text-sky-300 text-sm hover:text-sky-200 transition-colors group"
                  >
                    {translations.details}{' '}
                    <FiArrowLeft className={`${language === 'ar' ? '' : 'rotate-180'} group-hover:translate-x-1 transition-transform`} />
                  </a>
                </div>
              </motion.article>
            ))}
          </div>
        </AnimatePresence>
      </div>
    </section>
  )
}
