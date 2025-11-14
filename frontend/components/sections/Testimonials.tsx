'use client'

import { SectionTitle } from '@/components/ui/SectionTitle'
import { Testimonial } from '@/types'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { FiArrowLeft, FiArrowRight, FiStar } from 'react-icons/fi'
import { useLanguage } from '@/context/LanguageContext'

interface TestimonialsSectionProps {
  testimonials: Testimonial[]
}

export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const { dictionary, language } = useLanguage()
  const translations = dictionary.testimonials as any

  if (!testimonials.length) {
    return null
  }

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length)
  }

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  const currentTestimonial = testimonials[currentIndex]

  return (
    <section id="testimonials" className="section-padding bg-slate-950/60">
      <div className="container mx-auto px-4">
        <SectionTitle
          title={translations.title}
          subtitle={translations.subtitle}
          align="center"
        />

        <div className="mt-12 max-w-4xl mx-auto">
          <motion.div
            key={currentTestimonial.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="glass-panel rounded-3xl p-8 md:p-10 text-center"
          >
            <div className="flex justify-center mb-4 text-sky-400">
              {Array.from({ length: currentTestimonial.rating }).map((_, index) => (
                <FiStar key={index} />
              ))}
            </div>
            <blockquote className="text-lg md:text-xl text-slate-200 leading-relaxed">
              “{currentTestimonial.testimonial}”
            </blockquote>
            <div className="mt-6 text-slate-300 text-sm">
              <div className="text-white text-lg font-semibold">{currentTestimonial.client_name}</div>
              <div className="text-xs text-slate-400">{currentTestimonial.client_position}
                {currentTestimonial.client_company ? ` - ${currentTestimonial.client_company}` : ''}
              </div>
            </div>
          </motion.div>
          <div className="mt-6 flex items-center justify-center gap-4">
            <button
              className="w-12 h-12 rounded-full border border-slate-700 text-slate-300 hover:text-white hover:border-sky-400 transition-colors"
              onClick={handlePrev}
              aria-label={translations.previous as string}
            >
              <FiArrowRight size={20} className={language === 'ar' ? 'mx-auto' : 'mx-auto rotate-180'} />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              {testimonials.map((testimonial, index) => (
                <span
                  key={testimonial.id}
                  className={`block w-2 h-2 rounded-full ${
                    index === currentIndex ? 'bg-sky-400' : 'bg-slate-700'
                  }`}
                />
              ))}
            </div>
            <button
              className="w-12 h-12 rounded-full border border-slate-700 text-slate-300 hover:text-white hover:border-sky-400 transition-colors"
              onClick={handleNext}
              aria-label={translations.next as string}
            >
              <FiArrowLeft size={20} className={language === 'ar' ? 'mx-auto' : 'mx-auto rotate-180'} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
