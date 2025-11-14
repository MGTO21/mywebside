'use client'

import { AdminLayout } from '@/components/admin/AdminLayout'
import { api } from '@/lib/api'
import { useAdminAuth } from '@/hooks/useAdminAuth'
import { useEffect, useState } from 'react'
import { FiCheckCircle } from 'react-icons/fi'

interface Message {
  id: number
  name: string
  email: string
  phone?: string
  subject?: string
  message: string
  created_at: string
  is_read: boolean
}

export default function AdminMessagesPage() {
  const { token, isLoading } = useAdminAuth({ requireAuth: true })
  const [messages, setMessages] = useState<Message[]>([])

  const loadMessages = () => {
    if (!token) return
    api
      .getMessages(token)
      .then((response) => {
        setMessages((response as any).data || [])
      })
      .catch((error) => console.error('Failed to load messages', error))
  }

  useEffect(() => {
    loadMessages()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  const markAsRead = async (id: number) => {
    if (!token) return
    await api.markMessageRead(token, id)
    loadMessages()
  }

  if (isLoading) {
    return null
  }

  return (
    <AdminLayout>
      <div className="border border-sky-500/10 rounded-3xl bg-slate-900/60 backdrop-blur-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">رسائل العملاء</h2>
        <div className="space-y-4 text-sm">
          {messages.map((message) => (
            <div key={message.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-white font-semibold">{message.name}</div>
                  <div className="text-xs text-slate-400">{message.email}</div>
                </div>
                <div className="text-xs text-slate-500">{new Date(message.created_at).toLocaleString('ar-SA')}</div>
              </div>
              {message.phone && <div className="text-xs text-slate-400 mt-2">الهاتف: {message.phone}</div>}
              <div className="mt-3 text-slate-300">{message.message}</div>
              <div className="mt-4 flex items-center gap-3">
                <span className={`text-xs ${message.is_read ? 'text-emerald-400' : 'text-slate-400'}`}>
                  {message.is_read ? 'تمت القراءة' : 'لم تقرأ بعد'}
                </span>
                {!message.is_read && (
                  <button
                    onClick={() => markAsRead(message.id)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-slate-700 text-slate-300 hover:text-white hover:border-sky-500 text-xs"
                  >
                    <FiCheckCircle /> تعليم كمقروءة
                  </button>
                )}
              </div>
            </div>
          ))}
          {messages.length === 0 && <div className="text-slate-500">لا توجد رسائل حالياً.</div>}
        </div>
      </div>
    </AdminLayout>
  )
}
