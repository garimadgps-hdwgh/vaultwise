'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/lib/types'

const NAV = [
  { section: 'Overview', items: [
    { label: 'Dashboard', href: '/dashboard', dot: '#1D9E75' },
    { label: 'Transactions', href: '/dashboard/transactions', dot: '#378ADD' },
  ]},
  { section: 'Categories', items: [
    { label: 'Property', href: '/dashboard/property', dot: '#534AB7' },
    { label: 'Investments', href: '/dashboard/investments', dot: '#BA7517' },
    { label: 'Business', href: '/dashboard/business', dot: '#D85A30' },
    { label: 'Savings / Cash / FDs', href: '/dashboard/savings', dot: '#639922' },
    { label: 'Insurance', href: '/dashboard/insurance', dot: '#D4537E' },
    { label: 'Debtors / Creditors', href: '/dashboard/debtors', dot: '#888780' },
  ]},
  { section: 'Reports', items: [
    { label: 'Financial Reports', href: '/dashboard/reports', dot: '#1D9E75' },
  ]},
]

export default function Sidebar({ profile }: { profile: Profile | null }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/')
  }

  return (
    <aside className="w-56 flex-shrink-0 bg-white border-r border-stone-200 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="px-4 py-4 border-b border-stone-100">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{background:'#1D9E75'}}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L3 7v10l9 5 9-5V7L12 2z" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
              <path d="M3 7l9 5 9-5" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
            </svg>
          </div>
          <div>
            <div className="text-xs font-semibold tracking-widest text-stone-800">VAULTWISE</div>
            <div className="text-[10px] text-stone-400">Portfolio Manager</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2">
        {NAV.map(group => (
          <div key={group.section}>
            <div className="px-4 py-2 text-[10px] font-medium text-stone-400 uppercase tracking-widest">
              {group.section}
            </div>
            {group.items.map(item => {
              const active = pathname === item.href
              return (
                <Link key={item.href} href={item.href}
                  className={`flex items-center gap-2.5 px-4 py-2 text-sm transition-all border-l-2 ${
                    active
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800 font-medium'
                      : 'border-transparent text-stone-500 hover:text-stone-800 hover:bg-stone-50'
                  }`}>
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{background: item.dot}} />
                  {item.label}
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-stone-100 space-y-1">
        <div className="text-xs text-stone-500">
          Base: <span className="font-medium text-stone-800">{profile?.base_currency ?? 'GBP'}</span>
        </div>
        <div className="text-xs text-stone-400">
          {profile?.full_name ?? profile?.email ?? ''}
        </div>
        <button onClick={signOut}
          className="text-xs text-stone-400 hover:text-red-500 transition mt-1">
          Sign out
        </button>
      </div>
    </aside>
  )
}
