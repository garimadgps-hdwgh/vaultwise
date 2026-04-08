'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { CURRENCIES, CITIES } from '@/lib/currency'
import type { Currency } from '@/lib/types'

const STEPS = ['Base currency', 'Your cities & banks', 'Portfolio categories']

const CATEGORIES = [
  { key: 'property', icon: '🏠', label: 'Property', desc: 'Residential, commercial, rental' },
  { key: 'investments', icon: '📈', label: 'Investments', desc: 'Stocks, ETFs, REITs, crypto' },
  { key: 'business', icon: '🏢', label: 'Business', desc: 'Companies, equity stakes' },
  { key: 'savings', icon: '💰', label: 'Savings / Cash / FDs', desc: 'Accounts, fixed deposits, ISAs' },
  { key: 'insurance', icon: '🛡️', label: 'Insurance', desc: 'Life, property, health' },
  { key: 'debtors', icon: '⚖️', label: 'Debtors / Creditors', desc: 'Money owed to/from you' },
]

export default function OnboardingPage() {
  const [step, setStep] = useState(0)
  const [baseCurrency, setBaseCurrency] = useState<Currency>('GBP')
  const [extraCurrencies, setExtraCurrencies] = useState<Currency[]>(['AED', 'INR'])
  const [selectedCities, setSelectedCities] = useState<string[]>(['London', 'Birmingham', 'Dubai'])
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['property', 'investments', 'business', 'savings'])
  const [bankName, setBankName] = useState('')
  const [banks, setBanks] = useState<{name:string,country:string,currency:string}[]>([])
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  function toggleExtra(code: Currency) {
    setExtraCurrencies(p => p.includes(code) ? p.filter(c => c !== code) : [...p, code])
  }
  function toggleCity(name: string) {
    setSelectedCities(p => p.includes(name) ? p.filter(c => c !== name) : [...p, name])
  }
  function toggleCategory(key: string) {
    setSelectedCategories(p => p.includes(key) ? p.filter(c => c !== key) : [...p, key])
  }

  async function finish() {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('profiles').update({
      base_currency: baseCurrency,
      additional_currencies: extraCurrencies,
      selected_cities: selectedCities,
      onboarding_complete: true,
    }).eq('id', user.id)

    // Save banks
    for (const b of banks) {
      const city = CITIES.find(c => c.country === b.country)
      await supabase.from('banks').insert({
        user_id: user.id,
        name: b.name,
        country: b.country,
        currency: b.currency,
        flag: city?.flag ?? '',
      })
    }

    router.push('/dashboard')
  }

  return (
    <div className="min-h-screen bg-stone-100 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl mb-3" style={{background:'#1D9E75'}}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L3 7v10l9 5 9-5V7L12 2z" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/>
              <path d="M3 7l9 5 9-5" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/>
            </svg>
          </div>
          <h1 className="text-lg font-semibold">Welcome to VaultWise</h1>
          <p className="text-sm text-stone-500 mt-1">Let's set up your portfolio in 3 quick steps</p>
        </div>

        {/* Step indicators */}
        <div className="flex items-center gap-2 mb-6">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0 ${
                i < step ? 'text-white' : i === step ? 'text-white' : 'bg-stone-200 text-stone-500'
              }`} style={i <= step ? {background:'#1D9E75'} : {}}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className={`text-xs hidden sm:block ${i === step ? 'text-stone-800 font-medium' : 'text-stone-400'}`}>{s}</span>
              {i < STEPS.length - 1 && <div className={`flex-1 h-px ${i < step ? 'bg-emerald-400' : 'bg-stone-200'}`} />}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6">

          {/* Step 0 — Base currency */}
          {step === 0 && (
            <div>
              <h2 className="text-sm font-semibold mb-1">Choose your base currency</h2>
              <p className="text-xs text-stone-500 mb-4">All portfolio values will be converted and shown in this currency.</p>
              <div className="grid grid-cols-4 gap-2 mb-5">
                {CURRENCIES.map(c => (
                  <button key={c.code} onClick={() => setBaseCurrency(c.code)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      baseCurrency === c.code
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-stone-200 hover:border-stone-300'
                    }`}>
                    <div className="text-lg mb-0.5">{c.flag}</div>
                    <div className="text-xs font-semibold">{c.code}</div>
                    <div className="text-[10px] text-stone-400">{c.name}</div>
                  </button>
                ))}
              </div>

              <h3 className="text-xs font-medium text-stone-500 uppercase tracking-wide mb-2">Additional currencies you hold assets in</h3>
              <div className="grid grid-cols-4 gap-2">
                {CURRENCIES.filter(c => c.code !== baseCurrency).map(c => (
                  <button key={c.code} onClick={() => toggleExtra(c.code)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      extraCurrencies.includes(c.code)
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-stone-200 hover:border-stone-300'
                    }`}>
                    <div className="text-lg mb-0.5">{c.flag}</div>
                    <div className="text-xs font-semibold">{c.code}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 1 — Cities & banks */}
          {step === 1 && (
            <div>
              <h2 className="text-sm font-semibold mb-1">Where do you hold assets?</h2>
              <p className="text-xs text-stone-500 mb-4">Select cities where you have bank accounts or properties.</p>
              <div className="grid grid-cols-3 gap-2 mb-5">
                {CITIES.map(c => (
                  <button key={c.name} onClick={() => toggleCity(c.name)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all ${
                      selectedCities.includes(c.name)
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-stone-200 hover:border-stone-300'
                    }`}>
                    <span className="text-base">{c.flag}</span>
                    <div>
                      <div className="text-xs font-medium">{c.name}</div>
                      <div className="text-[10px] text-stone-400">{c.country}</div>
                    </div>
                  </button>
                ))}
              </div>

              <h3 className="text-xs font-medium text-stone-500 uppercase tracking-wide mb-2">Add your banks</h3>
              <div className="flex gap-2 mb-2">
                <input value={bankName} onChange={e => setBankName(e.target.value)}
                  placeholder="e.g. Barclays"
                  className="flex-1 px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-500"/>
                <select className="px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-500"
                  id="bank-country">
                  {[...new Set(CITIES.map(c => c.country))].map(country => (
                    <option key={country}>{country}</option>
                  ))}
                </select>
                <button onClick={() => {
                  const sel = document.getElementById('bank-country') as HTMLSelectElement
                  if (!bankName.trim()) return
                  const country = sel.value
                  const city = CITIES.find(c => c.country === country)
                  const curr = CURRENCIES.find(c => c.flag === city?.flag)
                  setBanks(p => [...p, { name: bankName.trim(), country, currency: curr?.code ?? 'GBP' }])
                  setBankName('')
                }} className="px-3 py-2 rounded-lg text-sm font-medium text-white" style={{background:'#1D9E75'}}>
                  Add
                </button>
              </div>
              {banks.map((b, i) => (
                <div key={i} className="flex items-center justify-between py-1.5 px-3 bg-stone-50 rounded-lg mb-1 text-sm">
                  <span>{b.name} — {b.country}</span>
                  <button onClick={() => setBanks(p => p.filter((_, j) => j !== i))} className="text-stone-400 hover:text-red-500 text-xs">Remove</button>
                </div>
              ))}
            </div>
          )}

          {/* Step 2 — Categories */}
          {step === 2 && (
            <div>
              <h2 className="text-sm font-semibold mb-1">What would you like to track?</h2>
              <p className="text-xs text-stone-500 mb-4">Select all categories that apply. You can always add more later.</p>
              <div className="grid grid-cols-2 gap-2">
                {CATEGORIES.map(cat => (
                  <button key={cat.key} onClick={() => toggleCategory(cat.key)}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                      selectedCategories.includes(cat.key)
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-stone-200 hover:border-stone-300'
                    }`}>
                    <span className="text-2xl">{cat.icon}</span>
                    <div>
                      <div className="text-xs font-semibold">{cat.label}</div>
                      <div className="text-[10px] text-stone-400">{cat.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Footer buttons */}
          <div className="flex justify-between mt-6 pt-4 border-t border-stone-100">
            <button onClick={() => setStep(s => s - 1)} disabled={step === 0}
              className="px-4 py-2 rounded-lg text-sm border border-stone-200 text-stone-600 hover:bg-stone-50 disabled:opacity-40 transition">
              ← Back
            </button>
            {step < 2 ? (
              <button onClick={() => setStep(s => s + 1)}
                className="px-5 py-2 rounded-lg text-sm font-medium text-white transition"
                style={{background:'#1D9E75'}}>
                Continue →
              </button>
            ) : (
              <button onClick={finish} disabled={loading}
                className="px-5 py-2 rounded-lg text-sm font-medium text-white transition disabled:opacity-60"
                style={{background: loading ? '#9FE1CB' : '#1D9E75'}}>
                {loading ? 'Setting up…' : 'Start using VaultWise →'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
