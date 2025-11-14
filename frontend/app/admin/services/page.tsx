"use client"

import { AdminLayout } from '@/components/admin/AdminLayout'
import { api } from '@/lib/api'
import { useAdminAuth } from '@/hooks/useAdminAuth'
import { useEffect, useState } from 'react'
import { FiPlus, FiTrash, FiSave, FiCheckCircle, FiAlertCircle } from 'react-icons/fi'

export default function AdminServicesPage() {
  const { token } = useAdminAuth({ requireAuth: true })
  const [services, setServices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [newItem, setNewItem] = useState({ title: '', description: '', icon: '', price_range: '', featured: false })

  const load = async () => {
    try {
      setLoading(true)
      const res = await api.getServices()
      setServices((res as any).data || [])
    } catch (e) {
      console.error(e)
      setMessage({ type: 'error', text: 'فشل تحميل الخدمات' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) load()
  }, [token])

  const show = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 4000)
  }

  const create = async () => {
    if (!token) return
    try {
      const res = await api.createService(token, newItem)
      show('success', 'تمت إضافة الخدمة')
      setNewItem({ title: '', description: '', icon: '', price_range: '', featured: false })
      await load()
    } catch (e: any) {
      console.error(e)
      show('error', 'فشل إضافة الخدمة: ' + (e?.message || ''))
    }
  }

  const remove = async (id: number) => {
    if (!token) return
    if (!confirm('هل أنت متأكد من الحذف؟')) return
    try {
      await api.deleteService(token, id)
      show('success', 'تم الحذف')
      await load()
    } catch (e: any) {
      console.error(e)
      show('error', 'فشل الحذف')
    }
  }

  return (
    <AdminLayout>
      {message && (
        <div className={`fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-6 py-3 rounded-full ${message.type === 'success' ? 'bg-emerald-500/90' : 'bg-red-500/90'} text-white`}> 
          {message.type === 'success' ? <FiCheckCircle/> : <FiAlertCircle/>}
          <span>{message.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="border rounded-2xl p-6 bg-slate-900">
            <h2 className="text-lg font-semibold mb-4">الخدمات الحالية</h2>
            {loading ? <div>جاري التحميل...</div> : (
              <div className="space-y-3">
                {services.map((s) => (
                  <div key={s.id} className="p-3 bg-slate-800 rounded-xl flex justify-between items-center">
                    <div>
                      <div className="font-semibold text-white">{s.title}</div>
                      <div className="text-xs text-slate-400">{s.description}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => remove(s.id)} className="text-red-400"><FiTrash/></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="border rounded-2xl p-6 bg-slate-900">
          <h2 className="text-lg font-semibold mb-4">إضافة خدمة جديدة</h2>
          <div className="space-y-3">
            <input value={newItem.title} onChange={(e) => setNewItem((p) => ({...p, title: e.target.value}))} placeholder="العنوان" className="w-full rounded-xl p-3 bg-slate-800" />
            <input value={newItem.description} onChange={(e) => setNewItem((p) => ({...p, description: e.target.value}))} placeholder="الوصف" className="w-full rounded-xl p-3 bg-slate-800" />
            <div className="flex items-center gap-2">
              <button onClick={create} className="px-4 py-2 rounded-full bg-sky-500 text-white"><FiPlus/> إضافة</button>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
