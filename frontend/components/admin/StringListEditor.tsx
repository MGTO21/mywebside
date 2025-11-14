"use client"

import { useEffect, useState } from 'react'

export default function StringListEditor({
  value,
  onChange,
  placeholder
}: {
  value?: string[]
  onChange: (v: string[]) => void
  placeholder?: string
}) {
  const [items, setItems] = useState<string[]>(value || [])

  useEffect(() => {
    setItems(value || [])
  }, [value])

  const update = (idx: number, val: string) => {
    const next = items.map((it, i) => (i === idx ? val : it))
    setItems(next)
    onChange(next)
  }

  const add = () => {
    const next = [...items, '']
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
            value={it}
            onChange={(e) => update(idx, e.target.value)}
            placeholder={placeholder || 'عنصر'}
            className="flex-1 rounded-xl bg-slate-900 border border-slate-800 px-3 py-2 text-white"
          />
          <button type="button" onClick={() => remove(idx)} className="text-red-400 px-3">
            حذف
          </button>
        </div>
      ))}
      <button type="button" onClick={add} className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-sky-500 text-white">
        إضافة
      </button>
    </div>
  )
}
