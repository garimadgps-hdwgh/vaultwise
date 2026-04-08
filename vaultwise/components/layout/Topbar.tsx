'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import type { Profile } from '@/lib/types'

interface Props {
  title: string
  profile: Profile | null
  onAddTransaction?: () => void
}

export default function Topbar({ title, profile, onAddTransaction }: Props) {
  const [rates, setRates] = useState<Record<string, string>>({})
  const router = useRouter()

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/rates')
        const data = await res.json()
        const base = profile?.base_currency ?? 'GBP'
        const display: Record<string, string> = {}
        const show = ['USD', 'EUR', 'AED', 'INR'].filter(c => c !== base)
        for (const c of show.slice(0, 3)) {
          if (data.rates?.[c]) display[c] = Number(data.rates[c]).toFixed(2)
        }
        setRates(display)
      } catch {}
    }
    load()
  }, [profile])

  return (
    <header className="h-13 bg-white border-b border-stone-200 flex items-center justify-between px-5 flex-shrink-0">
      <h1 className="text-sm font-semibold text-stone-800">{title}</h1>
      <div className="flex items-center gap-3">
        {/* FX Ticker */}
        <div className="hidden md:flex items-center gap-2 text-xs text-stone-400">
          {Object.entries(rates).map(([code, rate]) => (
            <span key={code}>{code} {rate}</span>
          ))}
        </div>
        <button
          onClick={() => router.push('/dashboard/transactions/new')}
          className="px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-200 text-stone-700 hover:bg-stone-50 transition">
          + Add Asset
        </button>
        <button
          onClick={onAddTransaction}
          className="px-3 py-1.5 rounded-lg text-xs font-medium text-white transition"
          style={{background:'#1D9E75'}}>
          + Transaction
        </button>
      </div>
    </header>
  )
}
