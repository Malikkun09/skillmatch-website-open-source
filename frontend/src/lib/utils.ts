import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function matchColor(percentage: number): string {
  if (percentage >= 60) return 'text-emerald-600 bg-emerald-50 border-emerald-200'
  if (percentage >= 40) return 'text-amber-600 bg-amber-50 border-amber-200'
  return 'text-rose-600 bg-rose-50 border-rose-200'
}

export function statusColor(status: string): string {
  const map: Record<string, string> = {
    pending: 'bg-slate-100 text-slate-700',
    reviewed: 'bg-blue-100 text-blue-700',
    shortlisted: 'bg-violet-100 text-violet-700',
    interview: 'bg-amber-100 text-amber-700',
    accepted: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-rose-100 text-rose-700',
    active: 'bg-emerald-100 text-emerald-700',
    draft: 'bg-slate-100 text-slate-600',
    closed: 'bg-rose-100 text-rose-700',
  }
  return map[status] ?? 'bg-slate-100 text-slate-700'
}

export function skillStatusIcon(status: string): string {
  if (status === 'met') return '✅'
  if (status === 'partial') return '⚠️'
  return '❌'
}

export function levelLabel(level: number): string {
  const labels = ['', 'Pemula', 'Dasar', 'Menengah', 'Mahir', 'Terverifikasi']
  return labels[level] ?? 'Pemula'
}
