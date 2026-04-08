'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { CURRENCIES } from '@/lib/currency'
import { FormInput, FormSelect, Btn } from '@/components/ui'

const CATEGORIES = ['property','investments','business','savings','cash','fd','insurance','debtors','creditors']

export default function NewTransactionPage() {
  const router = useRouter()
  const supabase = createClient()
  const [banks, setBanks] = useState<any[]>([])
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [recording, setRecording] = useState(false)
  const [rates, setRates] = useState<Record<string, number>>({})
  const mediaRef = useRef<MediaRecorder | null>(null)

  const [form, setForm] = useState({
    date_logged: new Date().toISOString().slice(0, 16),
    transaction_date: new Date().toISOString().slice(0, 10),
    description: '',
    category: 'property',
    type: 'credit',
    bank_id: '',
    currency: 'GBP',
    amount: '',
    notes: '',
  })

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const [{ data: p }, { data: b }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('banks').select('*').eq('user_id', user.id),
      ])
      setProfile(p)
      setBanks(b ?? [])
      setForm(f => ({ ...f, currency: p?.base_currency ?? 'GBP' }))
      // Load rates
      try {
        const res = await fetch(`/api/rates?base=${p?.base_currency ?? 'GBP'}`)
        const data = await res.json()
        setRates(data.rates ?? {})
      } catch {}
    }
    load()
  }, [])

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })) }

  const baseAmount = form.amount
    ? (Number(form.amount) * (rates[form.currency] ? 1 / rates[form.currency] : 1))
    : 0

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.description || !form.amount) return setError('Please fill in all required fields')
    setLoading(true)
    setError('')
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const rate = rates[form.currency] ? 1 / rates[form.currency] : 1
    const { error: err } = await supabase.from('transactions').insert({
      user_id: user.id,
      date_logged: new Date(form.date_logged).toISOString(),
      transaction_date: form.transaction_date,
      description: form.description,
      category: form.category,
      type: form.type,
      bank_id: form.bank_id || null,
      currency: form.currency,
      amount: Number(form.amount),
      base_amount: Number((Number(form.amount) * rate).toFixed(2)),
      exchange_rate: rate,
      notes: form.notes || null,
    })

    if (err) setError(err.message)
    else router.push('/dashboard/transactions')
    setLoading(false)
  }

  async function toggleVoice() {
    if (recording) {
      mediaRef.current?.stop()
      setRecording(false)
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mr = new MediaRecorder(stream)
      const chunks: Blob[] = []
      mr.ondataavailable = e => chunks.push(e.data)
      mr.onstop = () => {
        stream.getTracks().forEach(t => t.stop())
        // Voice recorded — in production this would send to a speech-to-text API
        // For now just show a message
        alert('Voice recorded! In the full version this auto-fills the form via speech recognition.')
      }
      mr.start()
      mediaRef.current = mr
      setRecording(true)
    } catch {
      alert('Microphone access denied. Please allow microphone access to use voice input.')
    }
  }

  const baseCurrency = profile?.base_currency ?? 'GBP'

  return (
    <div className="min-h-screen bg-stone-100">
      <div className="max-w-xl mx-auto p-5">
        <div className="flex items-center gap-3 mb-5">
          <button onClick={() => router.back()} className="text-stone-400 hover:text-stone-700 transition">←</button>
          <h1 className="text-sm font-semibold text-stone-800">New transaction</h1>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6">
          <form onSubmit={submit} className="space-y-4">
            {/* Voice input button */}
            <div className="flex items-center justify-between p-3 rounded-xl border border-dashed border-stone-200 bg-stone-50">
              <div>
                <div className="text-xs font-medium text-stone-700">Voice input</div>
                <div className="text-[11px] text-stone-400">Speak your transaction details</div>
              </div>
              <button type="button" onClick={toggleVoice}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  recording ? 'text-white' : 'border border-stone-200 text-stone-600 hover:bg-stone-100'
                }`}
                style={recording ? {background:'#E24B4A'} : {}}>
                {recording ? '⏹ Stop' : '🎙 Record'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormInput label="Date logged" type="datetime-local" value={form.date_logged}
                onChange={e => set('date_logged', e.target.value)} required />
              <FormInput label="Transaction date" type="date" value={form.transaction_date}
                onChange={e => set('transaction_date', e.target.value)} required />
            </div>

            <FormInput label="Description *" placeholder="e.g. Dubai rental income"
              value={form.description} onChange={e => set('description', e.target.value)} required />

            <div className="grid grid-cols-2 gap-3">
              <FormSelect label="Category" value={form.category} onChange={e => set('category', e.target.value)}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </FormSelect>
              <div>
                <label className="block text-[11px] font-medium text-stone-500 mb-1 uppercase tracking-wide">Type</label>
                <div className="flex gap-2">
                  {(['credit', 'debit'] as const).map(t => (
                    <button key={t} type="button" onClick={() => set('type', t)}
                      className={`flex-1 py-2 rounded-lg border text-xs font-medium transition ${
                        form.type === t ? 'border-emerald-500 bg-emerald-50 text-emerald-800' : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                      }`}>
                      {t === 'credit' ? 'Credit (+)' : 'Debit (−)'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormSelect label="Bank" value={form.bank_id} onChange={e => set('bank_id', e.target.value)}>
                <option value="">— Select bank —</option>
                {banks.map(b => <option key={b.id} value={b.id}>{b.flag} {b.name} ({b.country})</option>)}
              </FormSelect>
              <FormSelect label="Currency" value={form.currency} onChange={e => set('currency', e.target.value)}>
                {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.flag} {c.code} — {c.name}</option>)}
              </FormSelect>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormInput label="Amount *" type="number" min="0" step="0.01"
                placeholder="0.00" value={form.amount} onChange={e => set('amount', e.target.value)} required />
              <div>
                <label className="block text-[11px] font-medium text-stone-500 mb-1 uppercase tracking-wide">{baseCurrency} equivalent</label>
                <div className="px-3 py-2 rounded-lg border border-stone-100 bg-stone-50 text-sm text-stone-500">
                  {form.amount ? Number(baseAmount).toFixed(2) : '—'} {baseCurrency}
                </div>
              </div>
            </div>

            <FormInput label="Notes (optional)" placeholder="Any additional details"
              value={form.notes} onChange={e => set('notes', e.target.value)} />

            {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => router.back()}
                className="flex-1 py-2.5 rounded-lg border border-stone-200 text-sm text-stone-600 hover:bg-stone-50 transition">
                Cancel
              </button>
              <button type="submit" disabled={loading}
                className="flex-2 flex-1 py-2.5 rounded-lg text-sm font-medium text-white transition disabled:opacity-60"
                style={{background:'#1D9E75'}}>
                {loading ? 'Saving…' : 'Save transaction'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
