'use client'

import { SectionTitle } from '@/components/ui/SectionTitle'
import { api } from '@/lib/api'
import { ContactPayload } from '@/types'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { FiMail, FiPhone, FiSend } from 'react-icons/fi'
import { useLanguage } from '@/context/LanguageContext'

export function ContactSection() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<ContactPayload>()
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState<string>('')
  const { dictionary, language } = useLanguage()
  const translations = dictionary.contact as any

  const onSubmit = async (data: ContactPayload) => {
    setStatus('idle')
    setMessage('')
    try {
      await api.sendContactMessage(data)
      setStatus('success')
      setMessage(translations.success)
      reset()
    } catch (error: any) {
      setStatus('error')
      setMessage(translations.error)
    }
  }

  return (
    <section id="contact" className="section-padding bg-slate-950/60">
      <div className="container mx-auto px-4">
        <SectionTitle
          title={translations.title}
          subtitle={translations.subtitle}
          align="center"
        />

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="glass-panel rounded-3xl p-8 space-y-6"
          >
            <h3 className="text-2xl font-semibold text-white">{translations.title}</h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              {translations.subtitle}
            </p>
            <div className="space-y-4 text-sm text-slate-300">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-sky-500/10 flex items-center justify-center text-sky-400">
                  <FiMail />
                </span>
                <div>
                  <div className="text-xs text-slate-400">{translations.emailLabel}</div>
                  <div>contact@example.com</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-sky-500/10 flex items-center justify-center text-sky-400">
                  <FiPhone />
                </span>
                <div>
                  <div className="text-xs text-slate-400">{translations.phoneLabel}</div>
                  <div>+966 50 123 4567</div>
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400">{translations.socials}</div>
                <div className="flex flex-wrap gap-4 mt-2 text-slate-300">
                  <a href="https://linkedin.com" className="hover:text-sky-400 transition-colors">
                    LinkedIn
                  </a>
                  <a href="https://github.com" className="hover:text-sky-400 transition-colors">
                    GitHub
                  </a>
                  <a href="https://twitter.com" className="hover:text-sky-400 transition-colors">
                    Twitter
                  </a>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="glass-panel rounded-3xl p-8"
          >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="block text-sm text-slate-300 mb-2" htmlFor="name">
                  {translations.name}
                </label>
                <input
                  id="name"
                  type="text"
                  className="w-full rounded-xl bg-slate-900/70 border border-slate-700 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/40 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition"
                  placeholder={language === 'ar' ? 'اكتب اسمك' : 'Enter your name'}
                  {...register('name', { required: translations.name })}
                />
                {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-300 mb-2" htmlFor="email">
                    {translations.email}
                  </label>
                  <input
                    id="email"
                    type="email"
                    className="w-full rounded-xl bg-slate-900/70 border border-slate-700 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/40 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition"
                    placeholder={language === 'ar' ? 'example@mail.com' : 'example@mail.com'}
                    {...register('email', { required: translations.email })}
                  />
                  {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2" htmlFor="phone">
                    {translations.phone}
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    className="w-full rounded-xl bg-slate-900/70 border border-slate-700 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/40 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition"
                    placeholder={language === 'ar' ? 'رقم الهاتف' : 'Phone number'}
                    {...register('phone')}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm text-slate-300 mb-2" htmlFor="subject">
                  {translations.subject}
                </label>
                <input
                  id="subject"
                  type="text"
                  className="w-full rounded-xl bg-slate-900/70 border border-slate-700 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/40 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition"
                  placeholder={language === 'ar' ? 'موضوع الرسالة' : 'What is your message about?'}
                  {...register('subject', { required: translations.subject })}
                />
                {errors.subject && <p className="text-xs text-red-400 mt-1">{errors.subject.message}</p>}
              </div>
              <div>
                <label className="block text-sm text-slate-300 mb-2" htmlFor="message">
                  {translations.message}
                </label>
                <textarea
                  id="message"
                  rows={5}
                  className="w-full rounded-xl bg-slate-900/70 border border-slate-700 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/40 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition"
                  placeholder={language === 'ar' ? 'حدثني عن مشروعك أو استفسارك' : 'Tell me about your project'}
                  {...register('message', { required: translations.message })}
                />
                {errors.message && <p className="text-xs text-red-400 mt-1">{errors.message.message}</p>}
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-sky-500 hover:bg-sky-400 text-white font-semibold transition-colors disabled:opacity-70"
              >
                {isSubmitting ? translations.sending : translations.submit}
                <FiSend />
              </button>
              {status !== 'idle' && (
                <p
                  className={`text-sm ${status === 'success' ? 'text-emerald-400' : 'text-red-400'}`}
                >
                  {message}
                </p>
              )}
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
