"use client"

import { useEffect, useState } from 'react'

type Stat = { label: string; value: string }

export default function HeroStatsEditor({
  value,
  onChange
}: {
  value?: Stat[]
  onChange: (v: Stat[]) => void
}) {
  const [items, setItems] = useState<Stat[]>(value || [])

  useEffect(() => {
    setItems(value || [])
  }, [value])

  const update = (idx: number, field: 'label' | 'value', val: string) => {
    const next = items.map((it, i) => (i === idx ? { ...it, [field]: val } : it))
    setItems(next)
    onChange(next)
  }

  const add = () => {
    const next = [...items, { label: '', value: '' }]
    setItems(next)
    onChange(next)
  }

  const remove = (idx: number) => {
    const next = items.filter((_, i) => i !== idx)
    setItems(next)
    onChange(next)
  }

  return (
    <div className="space-y-2">
      {items.map((it, idx) => (
        <div key={idx} className="flex gap-2">
          <input
            value={it.label}
            onChange={(e) => update(idx, 'label', e.target.value)}
            placeholder="الوسم"
            className="flex-1 rounded-xl bg-slate-900 border border-slate-800 px-3 py-2 text-white"
          />
          <input
            value={it.value}
            onChange={(e) => update(idx, 'value', e.target.value)}
            placeholder="القيمة"
            className="flex-1 rounded-xl bg-slate-900 border border-slate-800 px-3 py-2 text-white"
          />
          <button type="button" onClick={() => remove(idx)} className="text-red-400 px-3">
            حذف
          </button>
        </div>
      ))}
      <button type="button" onClick={add} className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-sky-500 text-white">
        إضافة سطر
      </button>
    </div>
  )
}
