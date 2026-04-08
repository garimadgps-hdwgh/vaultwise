import { createClient } from '@/lib/supabase/server'
import { formatMoney } from '@/lib/currency'
import { Card, MetricCard, Badge, Table, Td } from '@/components/ui'
import Topbar from '@/components/layout/Topbar'
import Link from 'next/link'
import type { Profile } from '@/lib/types'

export default async function PropertyPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const [{ data: profile }, { data: properties }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('properties').select('*, bank:banks(name,flag,country)').eq('user_id', user.id).order('created_at', { ascending: false }),
  ])

  const base = (profile as Profile)?.base_currency ?? 'GBP'
  const total = properties?.reduce((s, p) => s + Number(p.base_value), 0) ?? 0
  const rentalIncome = properties?.reduce((s, p) => s + Number(p.annual_rental_income ?? 0), 0) ?? 0
  const underConstruction = properties?.filter(p => p.status === 'under_construction').length ?? 0
  const yieldPct = total > 0 ? (rentalIncome / total) * 100 : 0

  return (
    <div>
      <Topbar title="Property" profile={profile as Profile} />
      <div className="p-5 space-y-5">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <MetricCard label="Total value" value={formatMoney(total, base, true)} />
          <MetricCard label="Annual rental" value={formatMoney(rentalIncome, base, true)} change={`${yieldPct.toFixed(1)}% gross yield`} changeUp={yieldPct > 0} />
          <MetricCard label="Properties" value={String(properties?.length ?? 0)} />
          <MetricCard label="Under construction" value={String(underConstruction)} />
        </div>

        <div className="flex justify-end">
          <Link href="/dashboard/property/new"
            className="px-4 py-2 rounded-lg text-sm font-medium text-white"
            style={{background:'#1D9E75'}}>
            + Add property
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {properties?.length === 0 && (
            <Card className="col-span-3">
              <div className="py-16 text-center">
                <div className="text-3xl mb-3">🏠</div>
                <div className="text-sm font-medium text-stone-700 mb-1">No properties yet</div>
                <div className="text-xs text-stone-400 mb-4">Add your first property to track its value</div>
                <Link href="/dashboard/property/new"
                  className="px-4 py-2 rounded-lg text-sm font-medium text-white inline-block"
                  style={{background:'#1D9E75'}}>
                  + Add property
                </Link>
              </div>
            </Card>
          )}
          {properties?.map((p: any) => {
            const gain = p.current_value - p.cost_price
            const gainPct = p.cost_price > 0 ? (gain / p.cost_price) * 100 : 0
            return (
              <Card key={p.id} className="hover:shadow-sm transition">
                <div className="h-20 flex items-center justify-center text-3xl rounded-t-xl"
                  style={{background: p.status === 'under_construction' ? '#FAEEDA' : '#E1F5EE'}}>
                  {p.country === 'UAE' ? '🏢' : p.ownership_type === 'joint' ? '🏬' : '🏠'}
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="text-sm font-semibold text-stone-800">{p.name}</div>
                      <div className="text-xs text-stone-400">{p.location}, {p.country}</div>
                    </div>
                    <div className="flex flex-col gap-1 items-end">
                      <Badge variant={p.status === 'ready' ? 'green' : 'amber'}>
                        {p.status === 'ready' ? 'Ready' : 'Under construction'}
                      </Badge>
                      <Badge variant={p.ownership_type === 'sole' ? 'gray' : 'blue'}>
                        {p.ownership_type} {p.ownership_percentage < 100 ? `${p.ownership_percentage}%` : ''}
                      </Badge>
                    </div>
                  </div>
                  <div className="text-base font-semibold text-stone-900 mt-3">
                    {formatMoney(p.current_value, p.currency)}
                    {p.currency !== base && (
                      <span className="text-xs text-stone-400 ml-1">({formatMoney(p.base_value, base, true)})</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-stone-400">Cost: {formatMoney(p.cost_price, p.currency, true)}</span>
                    <span className={`text-xs font-medium ${gainPct >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                      {gainPct >= 0 ? '+' : ''}{gainPct.toFixed(1)}%
                    </span>
                  </div>
                  {p.bank && (
                    <div className="text-xs text-stone-400 mt-2">{p.bank.flag} {p.bank.name}</div>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
