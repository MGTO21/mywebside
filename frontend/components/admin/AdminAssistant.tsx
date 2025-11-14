'use client'

import { useEffect, useMemo, useState } from 'react'
import { api } from '@/lib/api'
import { FiMessageCircle, FiSend, FiX } from 'react-icons/fi'
import { useLanguage } from '@/context/LanguageContext'

interface AssistantMessage {
  role: 'user' | 'assistant'
  content: string
}

const STORAGE_KEY = 'admin_assistant_conversation'

export function AdminAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<AssistantMessage[]>([{
    role: 'assistant',
    content: 'مرحباً محمد! أنا مساعدك الذكي لإدارة الموقع. كيف يمكنني مساعدتك اليوم؟'
  }])
  const [isLoading, setIsLoading] = useState(false)
  const { dictionary, language } = useLanguage()
  const translations = dictionary.adminAssistant as any

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed) && parsed.length) {
          setMessages(parsed)
        }
      } catch (error) {
        console.error('failed to parse assistant history', error)
      }
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
  }, [messages])

  const conversation = useMemo(
    () => messages.map((message, idx) => <div key={idx} className={`flex ${message.role === 'assistant' ? 'justify-start' : 'justify-end'}`}>
        <div
          className={`max-w-xs md:max-w-sm rounded-2xl px-4 py-3 text-sm whitespace-pre-line leading-relaxed ${
            message.role === 'assistant'
              ? 'bg-slate-800 text-slate-100 border border-slate-700'
              : 'bg-sky-500 text-white'
          }`}
        >
          {message.content}
        </div>
      </div>),
    [messages]
  )

  const handleSend = async (promptOverride?: string) => {
    const content = (promptOverride ?? input).trim()
    if (!content) return
    const updatedMessages = [...messages, { role: 'user', content }]
    setMessages(updatedMessages)
    if (!promptOverride) {
      setInput('')
    }
    setIsLoading(true)

    try {
      const response = await api.aiChat(
        updatedMessages.map((message) => ({ role: message.role, content: message.content })),
        language === 'ar' ? 'admin-assistant-ar' : 'admin-assistant-en'
      )
      const reply = response.data || response
      if (reply && typeof reply === 'string') {
        setMessages([...updatedMessages, { role: 'assistant', content: reply }])
      } else {
        setMessages([
          ...updatedMessages,
          { role: 'assistant', content: 'تعذر الحصول على رد حالياً. حاول مرة أخرى لاحقاً.' }
        ])
      }
    } catch (error) {
      console.error('assistant error', error)
      setMessages([
        ...updatedMessages,
        { role: 'assistant', content: 'حدث خطأ أثناء الاتصال بالمساعد الذكي.' }
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickAction = (prompt: string) => {
    setIsOpen(true)
    setInput('')
    handleSend(prompt)
  }

  const quickPrompts = language === 'ar'
    ? [
        { label: translations.quickDescription, prompt: 'اقترح وصفاً احترافياً لمشروعي الجديد.' },
        { label: translations.quickFollowUp, prompt: 'ساعدني في صياغة بريد متابعة عميل بشكل احترافي.' }
      ]
    : [
        { label: translations.quickDescription, prompt: 'Suggest a compelling description for my new project.' },
        { label: translations.quickFollowUp, prompt: 'Draft a professional client follow-up email.' }
      ]

  return (
    <>
      <div className="fixed bottom-6 left-6 z-40 flex flex-col gap-2">
        <div className="hidden lg:flex gap-2">
          {quickPrompts.map((quick) => (
            <button
              key={quick.label}
              onClick={() => handleQuickAction(quick.prompt)}
              className="px-4 py-2 rounded-full bg-slate-900/80 border border-slate-700 text-xs text-slate-300 hover:text-white"
            >
              {quick.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => setIsOpen((prev) => !prev)}
          className="w-14 h-14 rounded-full bg-sky-500 hover:bg-sky-400 text-white flex items-center justify-center shadow-lg shadow-sky-500/30"
          aria-label="فتح المساعد الذكي"
        >
          {isOpen ? <FiX size={22} /> : <FiMessageCircle size={22} />}
        </button>
      </div>

      {isOpen && (
        <div className="fixed bottom-28 left-6 w-80 md:w-96 bg-slate-950/95 border border-slate-800 rounded-3xl shadow-2xl shadow-sky-500/10 backdrop-blur-xl z-40 flex flex-col">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
            <div>
              <div className="text-sm font-semibold text-white">{translations.title}</div>
              <p className="text-xs text-slate-400">{translations.subtitle}</p>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-slate-500 hover:text-white">
              <FiX />
            </button>
          </div>
          <div className="px-5 py-4 space-y-3 overflow-y-auto max-h-72 scrollbar-hide">
            {conversation}
            {isLoading && (
              <div className="text-xs text-slate-400">المساعد يكتب الرد...</div>
            )}
          </div>
          <div className="border-t border-slate-800 p-4">
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    handleSend()
                  }
                }}
                placeholder={translations.placeholder}
                className="flex-1 rounded-2xl bg-slate-900 border border-slate-700 focus:border-sky-500 px-4 py-2 text-sm text-white"
              />
              <button
                onClick={() => handleSend()}
                disabled={isLoading || !input.trim()}
                className="w-10 h-10 rounded-full bg-sky-500 hover:bg-sky-400 text-white flex items-center justify-center disabled:opacity-60"
              >
                <FiSend />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
