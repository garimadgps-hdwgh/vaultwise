import { ReactNode } from 'react'

// ── Badge ──────────────────────────────────────────────────────────────────
type BadgeVariant = 'green' | 'blue' | 'amber' | 'purple' | 'red' | 'gray' | 'pink'

const BADGE_STYLES: Record<BadgeVariant, string> = {
  green:  'bg-emerald-50 text-emerald-800',
  blue:   'bg-blue-50 text-blue-800',
  amber:  'bg-amber-50 text-amber-800',
  purple: 'bg-violet-50 text-violet-800',
  red:    'bg-red-50 text-red-800',
  gray:   'bg-stone-100 text-stone-600',
  pink:   'bg-pink-50 text-pink-800',
}

export function Badge({ children, variant = 'gray' }: { children: ReactNode; variant?: BadgeVariant }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium ${BADGE_STYLES[variant]}`}>
      {children}
    </span>
  )
}

// ── Card ───────────────────────────────────────────────────────────────────
export function Card({ children, className = '', padding = true }: {
  children: ReactNode; className?: string; padding?: boolean
}) {
  return (
    <div className={`bg-white rounded-xl border border-stone-200 overflow-hidden ${padding ? '' : ''} ${className}`}>
      {children}
    </div>
  )
}

// ── MetricCard ────────────────────────────────────────────────────────────
export function MetricCard({ label, value, change, changeUp }: {
  label: string; value: string; change?: string; changeUp?: boolean
}) {
  return (
    <div className="bg-stone-50 rounded-xl p-4 border border-stone-100">
      <div className="text-[11px] text-stone-500 mb-1.5 font-medium uppercase tracking-wide">{label}</div>
      <div className="text-xl font-semibold text-stone-900">{value}</div>
      {change && (
        <div className={`text-xs mt-1 font-medium ${changeUp ? 'text-emerald-600' : 'text-red-500'}`}>
          {change}
        </div>
      )}
    </div>
  )
}

// ── Table ─────────────────────────────────────────────────────────────────
export function Table({ headers, children }: { headers: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-stone-100">
            {headers.map(h => (
              <th key={h} className="text-left text-[11px] font-medium text-stone-400 px-4 py-2.5 uppercase tracking-wide whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-50">
          {children}
        </tbody>
      </table>
    </div>
  )
}

export function Td({ children, className = '', right = false }: {
  children: ReactNode; className?: string; right?: boolean
}) {
  return (
    <td className={`px-4 py-2.5 text-sm text-stone-800 ${right ? 'text-right' : ''} ${className}`}>
      {children}
    </td>
  )
}

// ── Empty State ───────────────────────────────────────────────────────────
export function EmptyState({ icon, title, description, action }: {
  icon: string; title: string; description: string; action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center px-4">
      <div className="text-4xl mb-3">{icon}</div>
      <div className="text-sm font-medium text-stone-700 mb-1">{title}</div>
      <div className="text-xs text-stone-400 max-w-xs mb-4">{description}</div>
      {action}
    </div>
  )
}

// ── Modal ────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
          <h2 className="text-sm font-semibold text-stone-900">{title}</h2>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-700 transition text-lg leading-none">×</button>
        </div>
        <div className="px-6 py-4">{children}</div>
      </div>
    </div>
  )
}

// ── Form Input ───────────────────────────────────────────────────────────
export function FormInput({ label, error, ...props }: {
  label: string; error?: string
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="block text-[11px] font-medium text-stone-500 mb-1 uppercase tracking-wide">{label}</label>
      <input
        className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition bg-white"
        {...props}
      />
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
}

export function FormSelect({ label, error, children, ...props }: {
  label: string; error?: string; children: ReactNode
} & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div>
      <label className="block text-[11px] font-medium text-stone-500 mb-1 uppercase tracking-wide">{label}</label>
      <select
        className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition bg-white"
        {...props}>
        {children}
      </select>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
}

// ── Btn ───────────────────────────────────────────────────────────────────
export function Btn({ children, variant = 'secondary', loading, ...props }: {
  children: ReactNode; variant?: 'primary' | 'secondary' | 'danger'; loading?: boolean
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const styles = {
    primary: 'text-white disabled:opacity-60',
    secondary: 'bg-transparent border border-stone-200 text-stone-700 hover:bg-stone-50',
    danger: 'bg-red-50 border border-red-200 text-red-700 hover:bg-red-100',
  }
  return (
    <button
      disabled={loading}
      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-60 ${styles[variant]}`}
      style={variant === 'primary' ? { background: '#1D9E75' } : undefined}
      {...props}>
      {loading ? 'Please wait…' : children}
    </button>
  )
}
