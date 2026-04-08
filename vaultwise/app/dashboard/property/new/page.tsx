'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { CURRENCIES, CITIES } from '@/lib/currency'
import { FormInput, FormSelect } from '@/components/ui'

export default function NewPropertyPage() {
  const router = useRouter()
  const supabase = createClient()
  const [banks, setBanks] = useState<any[]>([])
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [rates, setRates] = useState<Record<string, number>>({})

  const [form, setForm] = useState({
    name: '', location: '', country: 'UK', currency: 'GBP',
    cost_price: '', current_value: '', status: 'ready',
    ownership_type: 'sole', ownership_percentage: '100',
    bank_id: '', annual_rental_income: '', notes: '',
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
      try {
        const res = await fetch(`/api/rates?base=${p?.base_currency ?? 'GBP'}`)
        const data = await res.json()
        setRates(data.rates ?? {})
      } catch {}
    }
    load()
  }, [])

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })) }

  const toBase = (val: string) => {
    if (!val) return 0
    const rate = rates[form.currency] ? 1 / rates[form.currency] : 1
    return Number((Number(val) * rate).toFixed(2))
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name || !form.cost_price || !form.current_value) {
      return setError('Please fill in all required fields')
    }
    setLoading(true)
    setError('')
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error: err } = await supabase.from('properties').insert({
      user_id: user.id,
      name: form.name,
      location: form.location,
      country: form.country,
      currency: form.currency,
      cost_price: Number(form.cost_price),
      current_value: Number(form.current_value),
      base_cost: toBase(form.cost_price),
      base_value: toBase(form.current_value),
      status: form.status,
      ownership_type: form.ownership_type,
      ownership_percentage: Number(form.ownership_percentage),
      bank_id: form.bank_id || null,
      annual_rental_income: form.annual_rental_income ? Number(form.annual_rental_income) : null,
      notes: form.notes || null,
    })

    if (err) setError(err.message)
    else router.push('/dashboard/property')
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-stone-100">
      <div className="max-w-xl mx-auto p-5">
        <div className="flex items-center gap-3 mb-5">
          <button onClick={() => router.back()} className="text-stone-400 hover:text-stone-700 transition">←</button>
          <h1 className="text-sm font-semibold text-stone-800">Add property</h1>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6">
          <form onSubmit={submit} className="space-y-4">
            <FormInput label="Property name *" placeholder="e.g. Birmingham Residential"
              value={form.name} onChange={e => set('name', e.target.value)} required />
            <div className="grid grid-cols-2 gap-3">
              <FormInput label="Location / City" placeholder="e.g. Edgbaston"
                value={form.location} onChange={e => set('location', e.target.value)} />
              <FormSelect label="Country" value={form.country} onChange={e => set('country', e.target.value)}>
                {[...new Set(CITIES.map(c => c.country))].map(c => <option key={c}>{c}</option>)}
              </FormSelect>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormSelect label="Currency" value={form.currency} onChange={e => set('currency', e.target.value)}>
                {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.flag} {c.code}</option>)}
              </FormSelect>
              <FormSelect label="Bank" value={form.bank_id} onChange={e => set('bank_id', e.target.value)}>
                <option value="">— Select bank —</option>
                {banks.map(b => <option key={b.id} value={b.id}>{b.flag} {b.name}</option>)}
              </FormSelect>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormInput label="Cost price *" type="number" min="0" step="0.01"
                value={form.cost_price} onChange={e => set('cost_price', e.target.value)} required />
              <FormInput label="Current value *" type="number" min="0" step="0.01"
                value={form.current_value} onChange={e => set('current_value', e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-stone-500 mb-1 uppercase tracking-wide">Status</label>
                <div className="flex gap-2">
                  {[['ready','Ready'],['under_construction','Under construction']].map(([v,l]) => (
                    <button key={v} type="button" onClick={() => set('status', v)}
                      className={`flex-1 py-2 rounded-lg border text-xs font-medium transition ${
                        form.status === v ? 'border-emerald-500 bg-emerald-50 text-emerald-800' : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                      }`}>{l}</button>
                  ))}
                </div>
              </div>
              <FormSelect label="Ownership type" value={form.ownership_type} onChange={e => set('ownership_type', e.target.value)}>
                <option value="sole">Sole ownership</option>
                <option value="joint">Joint ownership</option>
                <option value="partial">Partial stake</option>
              </FormSelect>
            </div>
            {form.ownership_type !== 'sole' && (
              <FormInput label="Your ownership %" type="number" min="1" max="99"
                value={form.ownership_percentage} onChange={e => set('ownership_percentage', e.target.value)} />
            )}
            <FormInput label="Annual rental income (optional)" type="number" min="0"
              placeholder="Leave blank if not rented"
              value={form.annual_rental_income} onChange={e => set('annual_rental_income', e.target.value)} />
            <FormInput label="Notes (optional)" placeholder="Any additional details"
              value={form.notes} onChange={e => set('notes', e.target.value)} />
            {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => router.back()}
                className="flex-1 py-2.5 rounded-lg border border-stone-200 text-sm text-stone-600 hover:bg-stone-50 transition">
                Cancel
              </button>
              <button type="submit" disabled={loading}
                className="flex-1 py-2.5 rounded-lg text-sm font-medium text-white transition disabled:opacity-60"
                style={{background:'#1D9E75'}}>
                {loading ? 'Saving…' : 'Save property'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
