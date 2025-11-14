import { ReactNode } from 'react'

interface StatCardProps {
  title: string
  value: string | number
  icon: ReactNode
  trend?: {
    value: number
    label: string
  }
}

export function StatCard({ title, value, icon, trend }: StatCardProps) {
  return (
    <div className="border border-sky-500/10 rounded-3xl bg-slate-900/60 backdrop-blur-xl p-6">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-400">{title}</span>
        <div className="w-12 h-12 rounded-2xl bg-sky-500/10 text-sky-400 flex items-center justify-center text-xl">
          {icon}
        </div>
      </div>
      <div className="mt-4 text-3xl font-semibold text-white">{value}</div>
      {trend && (
        <div className="mt-2 text-xs text-emerald-400">
          ↑ {trend.value}% {trend.label}
        </div>
      )}
    </div>
  )
}
