'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { FiMessageSquare, FiSend, FiSparkles, FiX } from 'react-icons/fi'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

const STORAGE_KEY = 'visitor_assistant_chat'

const welcomeMessage: ChatMessage = {
  role: 'assistant',
  content:
    'مرحباً بك! أنا مساعد محمد الذكي. أخبرني عن نوع المشروع الذي تسعى إليه، وسأرشدك لأفضل خدمة أو مشروع مناسب.'
}

export function VisitorAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed) && parsed.length) {
          setMessages(parsed)
        }
      } catch (error) {
        console.error('failed to parse visitor chat history', error)
      }
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
  }, [messages])

  const sendMessage = async (customPrompt?: string) => {
    const content = (customPrompt ?? input).trim()
    if (!content) return
    const newMessages = [...messages, { role: 'user', content }]
    setMessages(newMessages)
    if (!customPrompt) {
      setInput('')
    }
    setIsLoading(true)

    try {
      const response = await api.aiChat(newMessages, 'visitor-experience')
      const answer = response.data || response
      setMessages([
        ...newMessages,
        {
          role: 'assistant',
          content:
            typeof answer === 'string'
              ? answer
              : 'سأحتاج بعض الوقت الإضافي للإجابة بشكل أفضل. حاول مرة أخرى قليلاً.'
        }
      ])
    } catch (error) {
      console.error('visitor chat error', error)
      setMessages([
        ...newMessages,
        { role: 'assistant', content: 'حدث خطأ بسيط، أعد المحاولة لو تكرمت.' }
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickPrompt = (prompt: string) => {
    setIsOpen(true)
    setInput('')
    sendMessage(prompt)
  }

  return (
    <div className="fixed bottom-6 right-4 sm:right-6 z-30">
      {isOpen && (
        <div className="mb-3 flex flex-wrap gap-2 justify-end text-xs">
          <button
            onClick={() => handleQuickPrompt('أرغب في تطوير موقع تعريفي سريع لشركتي.')}
            className="px-3 py-1 rounded-full bg-slate-900/80 border border-slate-700 text-slate-300 hover:text-white"
          >
            موقع تعريفي
          </button>
          <button
            onClick={() => handleQuickPrompt('أحتاج إلى تطبيق ويب لإدارة مهامي وفريقي.')}
            className="px-3 py-1 rounded-full bg-slate-900/80 border border-slate-700 text-slate-300 hover:text-white"
          >
            تطبيق إدارة
          </button>
          <button
            onClick={() => handleQuickPrompt('ما هي الخطوة التالية للتواصل مع محمد والبدء بالمشروع؟')}
            className="px-3 py-1 rounded-full bg-slate-900/80 border border-slate-700 text-slate-300 hover:text-white"
          >
            كيف أبدأ؟
          </button>
        </div>
      )}
      <div className="flex justify-end gap-2">
        {isOpen && (
          <div className="w-80 sm:w-96 bg-slate-950/95 border border-slate-800 rounded-3xl shadow-2xl shadow-sky-500/10 backdrop-blur-xl flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
              <div>
                <div className="text-sm font-semibold text-white flex items-center gap-2">
                  <FiSparkles className="text-sky-400" />
                  مساعد محمد الذكي
                </div>
                <p className="text-xs text-slate-400">استكشف الخدمات أو المشاريع الأنسب لك</p>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-slate-500 hover:text-white">
                <FiX />
              </button>
            </div>
            <div className="px-5 py-4 space-y-3 overflow-y-auto max-h-72 scrollbar-hide text-sm leading-relaxed">
              {messages.map((message, index) => (
                <div key={index} className={`flex ${message.role === 'assistant' ? 'justify-start' : 'justify-end'}`}>
                  <div
                    className={`max-w-xs md:max-w-sm rounded-2xl px-4 py-3 ${
                      message.role === 'assistant'
                        ? 'bg-slate-800 text-slate-100 border border-slate-700'
                        : 'bg-sky-500 text-white'
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}
              {isLoading && <div className="text-xs text-slate-400">يتم تجهيز الرد...</div>}
            </div>
            <div className="border-t border-slate-800 p-4">
              <div className="flex items-center gap-2">
                <input
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault()
                      sendMessage()
                    }
                  }}
                  placeholder="ما الذي تبحث عنه بالضبط؟"
                  className="flex-1 rounded-2xl bg-slate-900 border border-slate-700 focus:border-sky-500 px-4 py-2 text-sm text-white"
                />
                <button
                  onClick={() => sendMessage()}
                  disabled={isLoading || !input.trim()}
                  className="w-10 h-10 rounded-full bg-sky-500 hover:bg-sky-400 text-white flex items-center justify-center disabled:opacity-60"
                >
                  <FiSend />
                </button>
              </div>
            </div>
          </div>
        )}
        <button
          onClick={() => setIsOpen((prev) => !prev)}
          className="w-14 h-14 rounded-full bg-sky-500 hover:bg-sky-400 text-white flex items-center justify-center shadow-lg shadow-sky-500/30"
        >
          {isOpen ? <FiX size={22} /> : <FiMessageSquare size={22} />}
        </button>
      </div>
      {!isOpen && (
        <div className="mt-2 text-xs text-slate-400 text-center bg-slate-900/80 backdrop-blur-md rounded-full px-4 py-1">
          ماذا يمكنني أن أفعل لك اليوم؟
        </div>
      )}
    </div>
  )
}

export default VisitorAssistant
