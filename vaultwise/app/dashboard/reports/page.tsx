import { createClient } from '@/lib/supabase/server'
import { formatMoney } from '@/lib/currency'
import { Card, MetricCard, Table, Td } from '@/components/ui'
import Topbar from '@/components/layout/Topbar'
import type { Profile } from '@/lib/types'

export default async function ReportsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const [{ data: profile }, { data: transactions }, { data: properties },
    { data: investments }, { data: businesses }, { data: savings }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('transactions').select('*').eq('user_id', user.id),
    supabase.from('properties').select('base_value, base_cost').eq('user_id', user.id),
    supabase.from('investments').select('base_value, base_cost').eq('user_id', user.id),
    supabase.from('business_entities').select('base_valuation').eq('user_id', user.id),
    supabase.from('savings_accounts').select('base_balance').eq('user_id', user.id),
  ])

  const base = (profile as Profile)?.base_currency ?? 'GBP'
  const propTotal = properties?.reduce((s, p) => s + Number(p.base_value), 0) ?? 0
  const invTotal = investments?.reduce((s, i) => s + Number(i.base_value), 0) ?? 0
  const bizTotal = businesses?.reduce((s, b) => s + Number(b.base_valuation), 0) ?? 0
  const savTotal = savings?.reduce((s, a) => s + Number(a.base_balance), 0) ?? 0
  const total = propTotal + invTotal + bizTotal + savTotal

  const propGain = (properties?.reduce((s, p) => s + Number(p.base_value) - Number(p.base_cost), 0) ?? 0)
  const invGain = (investments?.reduce((s, i) => s + Number(i.base_value) - Number(i.base_cost), 0) ?? 0)

  const credits = transactions?.filter(t => t.type === 'credit').reduce((s, t) => s + Number(t.base_amount), 0) ?? 0
  const debits = transactions?.filter(t => t.type === 'debit').reduce((s, t) => s + Number(t.base_amount), 0) ?? 0

  const now = new Date()
  const year = now.getFullYear()

  // Monthly breakdown
  const monthly: Record<string, { credits: number; debits: number }> = {}
  transactions?.forEach(t => {
    const d = new Date(t.transaction_date)
    if (d.getFullYear() !== year) return
    const key = d.toLocaleString('en-GB', { month: 'short' })
    if (!monthly[key]) monthly[key] = { credits: 0, debits: 0 }
    if (t.type === 'credit') monthly[key].credits += Number(t.base_amount)
    else monthly[key].debits += Number(t.base_amount)
  })

  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  return (
    <div>
      <Topbar title="Financial Reports" profile={profile as Profile} />
      <div className="p-5 space-y-5">

        {/* Report type cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: '📊', title: `Annual report ${year}`, desc: `Jan – Dec ${year} · Full year summary`, color: '#E1F5EE' },
            { icon: '📈', title: 'Quarterly report', desc: `Q${Math.ceil((now.getMonth()+1)/3)} ${year} summary`, color: '#E6F1FB' },
            { icon: '📅', title: 'Monthly report', desc: `${now.toLocaleString('en-GB',{month:'long'})} ${year}`, color: '#FAEEDA' },
          ].map(r => (
            <div key={r.title} className="bg-white rounded-xl border border-stone-200 p-4 cursor-pointer hover:border-emerald-300 transition">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center text-lg mb-3" style={{background: r.color}}>
                {r.icon}
              </div>
              <div className="text-sm font-semibold text-stone-800 mb-0.5">{r.title}</div>
              <div className="text-xs text-stone-400">{r.desc}</div>
            </div>
          ))}
        </div>

        {/* Portfolio summary */}
        <Card>
          <div className="px-4 py-3 border-b border-stone-100 flex items-center justify-between">
            <h2 className="text-xs font-semibold text-stone-700 uppercase tracking-wide">Portfolio summary — {year}</h2>
            <div className="flex gap-2">
              <button className="px-3 py-1 rounded-lg text-xs border border-stone-200 text-stone-600 hover:bg-stone-50 transition">Export CSV</button>
              <button className="px-3 py-1 rounded-lg text-xs border border-stone-200 text-stone-600 hover:bg-stone-50 transition">Export PDF</button>
            </div>
          </div>
          <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-3">
            <MetricCard label="Total portfolio" value={formatMoney(total, base, true)} />
            <MetricCard label="Property gain" value={formatMoney(propGain, base, true)} changeUp={propGain >= 0} change={propGain >= 0 ? 'Unrealised gain' : 'Unrealised loss'} />
            <MetricCard label="Investment gain" value={formatMoney(invGain, base, true)} changeUp={invGain >= 0} change={invGain >= 0 ? 'Unrealised gain' : 'Unrealised loss'} />
            <MetricCard label="Net cashflow" value={formatMoney(credits - debits, base, true)} changeUp={credits >= debits} change={`${transactions?.length ?? 0} transactions`} />
          </div>
        </Card>

        {/* Monthly breakdown table */}
        <Card>
          <div className="px-4 py-3 border-b border-stone-100">
            <h2 className="text-xs font-semibold text-stone-700 uppercase tracking-wide">Monthly cashflow — {year}</h2>
          </div>
          <Table headers={['Month', 'Credits', 'Debits', 'Net']}>
            {MONTHS.map(m => {
              const row = monthly[m] ?? { credits: 0, debits: 0 }
              const net = row.credits - row.debits
              return (
                <tr key={m} className="hover:bg-stone-50 transition">
                  <Td className="font-medium">{m} {year}</Td>
                  <Td className="text-emerald-600">+{formatMoney(row.credits, base, true)}</Td>
                  <Td className="text-red-500">−{formatMoney(row.debits, base, true)}</Td>
                  <Td right className={`font-medium ${net >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                    {net >= 0 ? '+' : ''}{formatMoney(net, base, true)}
                  </Td>
                </tr>
              )
            })}
          </Table>
        </Card>

        {/* Asset breakdown */}
        <Card>
          <div className="px-4 py-3 border-b border-stone-100">
            <h2 className="text-xs font-semibold text-stone-700 uppercase tracking-wide">Asset breakdown</h2>
          </div>
          <Table headers={['Category', 'Value', '% of portfolio']}>
            {[
              { label: 'Property', value: propTotal, color: '#534AB7' },
              { label: 'Investments', value: invTotal, color: '#BA7517' },
              { label: 'Business', value: bizTotal, color: '#D85A30' },
              { label: 'Savings & FDs', value: savTotal, color: '#639922' },
            ].map(row => (
              <tr key={row.label} className="hover:bg-stone-50 transition">
                <Td>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{background: row.color}} />
                    {row.label}
                  </div>
                </Td>
                <Td className="font-medium">{formatMoney(row.value, base, true)}</Td>
                <Td right className="text-stone-500">
                  {total > 0 ? Math.round((row.value / total) * 100) : 0}%
                </Td>
              </tr>
            ))}
          </Table>
        </Card>

      </div>
    </div>
  )
}
