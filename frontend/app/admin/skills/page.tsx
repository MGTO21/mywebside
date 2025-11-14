"use client"

import { AdminLayout } from '@/components/admin/AdminLayout'
import { api } from '@/lib/api'
import { useAdminAuth } from '@/hooks/useAdminAuth'
import { useEffect, useState } from 'react'
import { FiPlus, FiTrash, FiCheckCircle, FiAlertCircle } from 'react-icons/fi'

export default function AdminSkillsPage() {
  const { token } = useAdminAuth({ requireAuth: true })
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [newItem, setNewItem] = useState({ name: '', category: '', proficiency: 50 })

  const load = async () => {
    try {
      setLoading(true)
      const res = await api.getSkills()
      setItems((res as any).data || [])
    } catch (e) {
      console.error(e)
      setMessage({ type: 'error', text: 'فشل تحميل المهارات' })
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
      await api.createSkill(token, newItem)
      show('success', 'تمت إضافة المهارة')
      setNewItem({ name: '', category: '', proficiency: 50 })
      await load()
    } catch (e: any) {
      console.error(e)
      show('error', 'فشل إضافة المهارة')
    }
  }

  const remove = async (id: number) => {
    if (!token) return
    if (!confirm('هل أنت متأكد من الحذف؟')) return
    try {
      await api.deleteSkill(token, id)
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
            <h2 className="text-lg font-semibold mb-4">المهارات الحالية</h2>
            {loading ? <div>جاري التحميل...</div> : (
              <div className="space-y-3">
                {items.map((s) => (
                  <div key={s.id} className="p-3 bg-slate-800 rounded-xl flex justify-between items-center">
                    <div>
                      <div className="font-semibold text-white">{s.name}</div>
                      <div className="text-xs text-slate-400">{s.category} • {s.proficiency}%</div>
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
          <h2 className="text-lg font-semibold mb-4">إضافة مهارة جديدة</h2>
          <div className="space-y-3">
            <input value={newItem.name} onChange={(e) => setNewItem((p) => ({...p, name: e.target.value}))} placeholder="اسم المهارة" className="w-full rounded-xl p-3 bg-slate-800" />
            <input value={newItem.category} onChange={(e) => setNewItem((p) => ({...p, category: e.target.value}))} placeholder="الفئة" className="w-full rounded-xl p-3 bg-slate-800" />
            <input type="number" value={newItem.proficiency} onChange={(e) => setNewItem((p) => ({...p, proficiency: Number(e.target.value)}))} placeholder="النسبة" className="w-full rounded-xl p-3 bg-slate-800" />
            <div className="flex items-center gap-2">
              <button onClick={create} className="px-4 py-2 rounded-full bg-sky-500 text-white"><FiPlus/> إضافة</button>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
