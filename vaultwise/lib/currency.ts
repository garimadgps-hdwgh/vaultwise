import type { Currency } from './types'

export const CURRENCIES: { code: Currency; name: string; symbol: string; flag: string }[] = [
  { code: 'GBP', name: 'British Pound', symbol: '£', flag: '🇬🇧' },
  { code: 'USD', name: 'US Dollar', symbol: '$', flag: '🇺🇸' },
  { code: 'EUR', name: 'Euro', symbol: '€', flag: '🇪🇺' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'AED', flag: '🇦🇪' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', flag: '🇮🇳' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', flag: '🇸🇬' },
  { code: 'SAR', name: 'Saudi Riyal', symbol: 'SAR', flag: '🇸🇦' },
  { code: 'PKR', name: 'Pakistani Rupee', symbol: '₨', flag: '🇵🇰' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'CA$', flag: '🇨🇦' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', flag: '🇦🇺' },
]

export const CITIES = [
  { name: 'London', country: 'UK', flag: '🇬🇧' },
  { name: 'Birmingham', country: 'UK', flag: '🇬🇧' },
  { name: 'Manchester', country: 'UK', flag: '🇬🇧' },
  { name: 'Dubai', country: 'UAE', flag: '🇦🇪' },
  { name: 'Abu Dhabi', country: 'UAE', flag: '🇦🇪' },
  { name: 'Mumbai', country: 'India', flag: '🇮🇳' },
  { name: 'New Delhi', country: 'India', flag: '🇮🇳' },
  { name: 'Bangalore', country: 'India', flag: '🇮🇳' },
  { name: 'New York', country: 'USA', flag: '🇺🇸' },
  { name: 'Los Angeles', country: 'USA', flag: '🇺🇸' },
  { name: 'Singapore', country: 'Singapore', flag: '🇸🇬' },
  { name: 'Frankfurt', country: 'Germany', flag: '🇩🇪' },
  { name: 'Paris', country: 'France', flag: '🇫🇷' },
  { name: 'Toronto', country: 'Canada', flag: '🇨🇦' },
  { name: 'Sydney', country: 'Australia', flag: '🇦🇺' },
  { name: 'Lahore', country: 'Pakistan', flag: '🇵🇰' },
  { name: 'Karachi', country: 'Pakistan', flag: '🇵🇰' },
  { name: 'Riyadh', country: 'Saudi Arabia', flag: '🇸🇦' },
]

export const CATEGORY_COLORS: Record<string, string> = {
  property: '#534AB7',
  investments: '#BA7517',
  business: '#D85A30',
  savings: '#639922',
  cash: '#639922',
  fd: '#639922',
  insurance: '#D4537E',
  debtors: '#378ADD',
  creditors: '#E24B4A',
}

export const CATEGORY_LABELS: Record<string, string> = {
  property: 'Property',
  investments: 'Investments',
  business: 'Business',
  savings: 'Savings',
  cash: 'Cash',
  fd: 'Fixed Deposits',
  insurance: 'Insurance',
  debtors: 'Debtors',
  creditors: 'Creditors',
}

export function getCurrencySymbol(code: Currency): string {
  return CURRENCIES.find(c => c.code === code)?.symbol ?? code
}

export function getCurrencyFlag(code: Currency): string {
  return CURRENCIES.find(c => c.code === code)?.flag ?? ''
}

export function formatMoney(amount: number, currency: Currency, compact = false): string {
  const symbol = getCurrencySymbol(currency)
  if (compact && Math.abs(amount) >= 1_000_000) {
    return `${symbol}${(amount / 1_000_000).toFixed(2)}M`
  }
  if (compact && Math.abs(amount) >= 1_000) {
    return `${symbol}${(amount / 1_000).toFixed(0)}K`
  }
  return new Intl.NumberFormat('en-GB', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount).replace(/^/, symbol)
}

export function formatPercent(value: number): string {
  const sign = value >= 0 ? '+' : ''
  return `${sign}${value.toFixed(1)}%`
}

// Fallback static rates (used when API is unavailable)
const FALLBACK_RATES_TO_GBP: Record<string, number> = {
  GBP: 1,
  USD: 0.787,
  EUR: 0.854,
  AED: 0.214,
  INR: 0.00944,
  SGD: 0.581,
  SAR: 0.21,
  PKR: 0.00281,
  CAD: 0.578,
  AUD: 0.503,
}

export async function fetchExchangeRates(base: Currency): Promise<Record<string, number>> {
  try {
    const res = await fetch(
      `https://open.er-api.com/v6/latest/${base}`,
      { next: { revalidate: 3600 } }
    )
    if (!res.ok) throw new Error('Rate fetch failed')
    const data = await res.json()
    return data.rates as Record<string, number>
  } catch {
    // Convert fallback rates to the requested base
    const baseToGBP = FALLBACK_RATES_TO_GBP[base] ?? 1
    const result: Record<string, number> = {}
    for (const [code, toGBP] of Object.entries(FALLBACK_RATES_TO_GBP)) {
      result[code] = toGBP / baseToGBP
    }
    return result
  }
}

export function convertAmount(
  amount: number,
  from: Currency,
  to: Currency,
  rates: Record<string, number>
): number {
  if (from === to) return amount
  // rates are relative to 'from' currency
  const rate = rates[to]
  if (!rate) return amount
  return amount * rate
}
