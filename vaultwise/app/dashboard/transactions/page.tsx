import { createClient } from '@/lib/supabase/server'
import { Card, Badge, Table, Td } from '@/components/ui'
import Topbar from '@/components/layout/Topbar'
import Link from 'next/link'
import type { Profile } from '@/lib/types'

export default async function TransactionsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const [{ data: profile }, { data: transactions }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('transactions')
      .select('*, bank:banks(name, flag, country, currency)')
      .eq('user_id', user.id)
      .order('date_logged', { ascending: false }),
  ])

  const base = (profile as Profile)?.base_currency ?? 'GBP'

  const CATEGORY_BADGE: Record<string, any> = {
    property: 'purple', investments: 'amber', business: 'red',
    savings: 'green', cash: 'green', fd: 'green',
    insurance: 'pink', debtors: 'blue', creditors: 'gray',
  }

  return (
    <div>
      <Topbar title="Transactions" profile={profile as Profile} />
      <div className="p-5">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-stone-500">{transactions?.length ?? 0} transactions</p>
          <Link href="/dashboard/transactions/new"
            className="px-4 py-2 rounded-lg text-sm font-medium text-white"
            style={{background:'#1D9E75'}}>
            + New transaction
          </Link>
        </div>
        <Card>
          {!transactions || transactions.length === 0 ? (
            <div className="py-16 text-center">
              <div className="text-3xl mb-3">📋</div>
              <div className="text-sm font-medium text-stone-700 mb-1">No transactions yet</div>
              <div className="text-xs text-stone-400 mb-4">Record your first transaction to get started</div>
              <Link href="/dashboard/transactions/new"
                className="px-4 py-2 rounded-lg text-sm font-medium text-white inline-block"
                style={{background:'#1D9E75'}}>
                + New transaction
              </Link>
            </div>
          ) : (
            <Table headers={['Date logged', 'Tx date', 'Description', 'Bank', 'Country', 'Category', 'Type', 'Currency', 'Amount', `${base} equiv.`]}>
              {transactions.map((tx: any) => (
                <tr key={tx.id} className="hover:bg-stone-50 transition">
                  <Td className="text-stone-400 text-xs whitespace-nowrap">{new Date(tx.date_logged).toLocaleString('en-GB', {dateStyle:'short', timeStyle:'short'})}</Td>
                  <Td className="text-stone-400 text-xs whitespace-nowrap">{new Date(tx.transaction_date).toLocaleDateString('en-GB')}</Td>
                  <Td className="font-medium max-w-xs truncate">{tx.description}</Td>
                  <Td className="text-stone-500 whitespace-nowrap">{tx.bank?.flag} {tx.bank?.name ?? '—'}</Td>
                  <Td className="text-stone-400 text-xs">{tx.bank?.country ?? '—'}</Td>
                  <Td><Badge variant={CATEGORY_BADGE[tx.category] ?? 'gray'}>{tx.category}</Badge></Td>
                  <Td><Badge variant={tx.type === 'credit' ? 'green' : 'red'}>{tx.type}</Badge></Td>
                  <Td className="text-stone-500 text-xs">{tx.currency}</Td>
                  <Td right className={`font-medium whitespace-nowrap ${tx.type === 'credit' ? 'text-emerald-600' : 'text-red-500'}`}>
                    {tx.type === 'credit' ? '+' : '−'}{Number(tx.amount).toLocaleString()}
                  </Td>
                  <Td right className="text-stone-500 text-xs whitespace-nowrap">
                    {tx.type === 'credit' ? '+' : '−'}{base} {Number(tx.base_amount).toLocaleString()}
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
