import { createClient } from '@/lib/supabase/server'
import { formatMoney } from '@/lib/currency'
import { Card, MetricCard, Table, Td, Badge } from '@/components/ui'
import Topbar from '@/components/layout/Topbar'
import type { Profile } from '@/lib/types'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const [{ data: profile }, { data: transactions }, { data: properties },
    { data: investments }, { data: businesses }, { data: savings }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('transactions').select('*, bank:banks(name,flag,country)').eq('user_id', user.id).order('date_logged', { ascending: false }).limit(8),
    supabase.from('properties').select('base_value').eq('user_id', user.id),
    supabase.from('investments').select('base_value').eq('user_id', user.id),
    supabase.from('business_entities').select('base_valuation').eq('user_id', user.id),
    supabase.from('savings_accounts').select('base_balance').eq('user_id', user.id),
  ])

  const base = (profile as Profile)?.base_currency ?? 'GBP'
  const propTotal = properties?.reduce((s, p) => s + Number(p.base_value), 0) ?? 0
  const invTotal = investments?.reduce((s, i) => s + Number(i.base_value), 0) ?? 0
  const bizTotal = businesses?.reduce((s, b) => s + Number(b.base_valuation), 0) ?? 0
  const savTotal = savings?.reduce((s, a) => s + Number(a.base_balance), 0) ?? 0
  const total = propTotal + invTotal + bizTotal + savTotal

  const allocation = [
    { label: 'Property', value: propTotal, color: '#534AB7' },
    { label: 'Investments', value: invTotal, color: '#BA7517' },
    { label: 'Business', value: bizTotal, color: '#D85A30' },
    { label: 'Savings / FDs', value: savTotal, color: '#639922' },
  ].filter(a => a.value > 0)

  const CATEGORY_BADGE: Record<string, 'purple'|'amber'|'red'|'green'|'blue'|'gray'|'pink'> = {
    property: 'purple', investments: 'amber', business: 'red',
    savings: 'green', cash: 'green', fd: 'green',
    insurance: 'pink', debtors: 'blue', creditors: 'gray',
  }

  return (
    <div>
      <Topbar title="Dashboard" profile={profile as Profile} />
      <div className="p-5 space-y-5">

        {/* Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <MetricCard label="Total Portfolio" value={formatMoney(total, base, true)} change={total > 0 ? 'All assets combined' : undefined} changeUp />
          <MetricCard label="Property" value={formatMoney(propTotal, base, true)} />
          <MetricCard label="Investments" value={formatMoney(invTotal, base, true)} />
          <MetricCard label="Savings & FDs" value={formatMoney(savTotal, base, true)} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Allocation */}
          <Card>
            <div className="px-4 py-3 border-b border-stone-100">
              <h2 className="text-xs font-semibold text-stone-700 uppercase tracking-wide">Allocation</h2>
            </div>
            <div className="divide-y divide-stone-50">
              {allocation.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-stone-400">No assets yet — add your first asset to get started</div>
              ) : allocation.map(a => (
                <div key={a.label} className="flex items-center gap-3 px-4 py-3">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{background: a.color}} />
                  <span className="flex-1 text-sm text-stone-700">{a.label}</span>
                  <div className="w-24 h-1.5 bg-stone-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{width: total > 0 ? `${(a.value/total)*100}%` : '0%', background: a.color}} />
                  </div>
                  <span className="text-xs font-medium text-stone-500 w-8 text-right">
                    {total > 0 ? Math.round((a.value/total)*100) : 0}%
                  </span>
                  <span className="text-xs text-stone-400 w-20 text-right">{formatMoney(a.value, base, true)}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Quick stats */}
          <Card>
            <div className="px-4 py-3 border-b border-stone-100">
              <h2 className="text-xs font-semibold text-stone-700 uppercase tracking-wide">Portfolio breakdown</h2>
            </div>
            <div className="p-4 grid grid-cols-2 gap-3">
              <div className="bg-violet-50 rounded-xl p-3">
                <div className="text-[10px] text-violet-600 font-medium uppercase mb-1">Properties</div>
                <div className="text-lg font-semibold text-violet-900">{properties?.length ?? 0}</div>
                <div className="text-xs text-violet-500">{formatMoney(propTotal, base, true)}</div>
              </div>
              <div className="bg-amber-50 rounded-xl p-3">
                <div className="text-[10px] text-amber-600 font-medium uppercase mb-1">Investments</div>
                <div className="text-lg font-semibold text-amber-900">{investments?.length ?? 0}</div>
                <div className="text-xs text-amber-500">{formatMoney(invTotal, base, true)}</div>
              </div>
              <div className="bg-orange-50 rounded-xl p-3">
                <div className="text-[10px] text-orange-600 font-medium uppercase mb-1">Businesses</div>
                <div className="text-lg font-semibold text-orange-900">{businesses?.length ?? 0}</div>
                <div className="text-xs text-orange-500">{formatMoney(bizTotal, base, true)}</div>
              </div>
              <div className="bg-green-50 rounded-xl p-3">
                <div className="text-[10px] text-green-600 font-medium uppercase mb-1">Savings Accts</div>
                <div className="text-lg font-semibold text-green-900">{savings?.length ?? 0}</div>
                <div className="text-xs text-green-500">{formatMoney(savTotal, base, true)}</div>
              </div>
            </div>
          </Card>
        </div>

        {/* Recent transactions */}
        <Card>
          <div className="px-4 py-3 border-b border-stone-100 flex items-center justify-between">
            <h2 className="text-xs font-semibold text-stone-700 uppercase tracking-wide">Recent transactions</h2>
            <a href="/dashboard/transactions" className="text-xs text-emerald-600 hover:underline">View all</a>
          </div>
          {!transactions || transactions.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-stone-400">No transactions yet</div>
          ) : (
            <Table headers={['Date logged', 'Tx date', 'Description', 'Bank', 'Category', 'Amount']}>
              {transactions.map((tx: any) => (
                <tr key={tx.id} className="hover:bg-stone-50 transition">
                  <Td className="text-stone-400 text-xs whitespace-nowrap">{new Date(tx.date_logged).toLocaleDateString('en-GB')}</Td>
                  <Td className="text-stone-400 text-xs whitespace-nowrap">{new Date(tx.transaction_date).toLocaleDateString('en-GB')}</Td>
                  <Td>{tx.description}</Td>
                  <Td className="text-stone-500">{tx.bank?.flag} {tx.bank?.name ?? '—'}</Td>
                  <Td><Badge variant={CATEGORY_BADGE[tx.category] ?? 'gray'}>{tx.category}</Badge></Td>
                  <Td right className={`font-medium whitespace-nowrap ${tx.type === 'credit' ? 'text-emerald-600' : 'text-red-500'}`}>
                    {tx.type === 'credit' ? '+' : '−'}{tx.currency} {Number(tx.amount).toLocaleString()}
                  </Td>
                </tr>
              ))}
            </Table>
          )}
        </Card>
      </div>
    </div>
  )
}
