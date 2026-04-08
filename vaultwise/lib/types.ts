export type Category =
  | 'property'
  | 'investments'
  | 'business'
  | 'savings'
  | 'cash'
  | 'fd'
  | 'insurance'
  | 'debtors'
  | 'creditors'

export type Currency = 'GBP' | 'USD' | 'EUR' | 'AED' | 'INR' | 'SGD' | 'SAR' | 'PKR' | 'CAD' | 'AUD'

export type PropertyStatus = 'ready' | 'under_construction'
export type OwnershipType = 'sole' | 'joint' | 'partial'

export interface Profile {
  id: string
  email: string
  full_name: string
  base_currency: Currency
  additional_currencies: Currency[]
  selected_cities: string[]
  onboarding_complete: boolean
  financial_year_start: string
  created_at: string
}

export interface Bank {
  id: string
  user_id: string
  name: string
  country: string
  currency: Currency
  flag: string
  created_at: string
}

export interface Transaction {
  id: string
  user_id: string
  date_logged: string
  transaction_date: string
  description: string
  category: Category
  type: 'credit' | 'debit'
  bank_id: string
  bank?: Bank
  currency: Currency
  amount: number
  base_amount: number
  exchange_rate: number
  notes?: string
  asset_id?: string
  created_at: string
}

export interface Property {
  id: string
  user_id: string
  name: string
  location: string
  country: string
  currency: Currency
  cost_price: number
  current_value: number
  base_cost: number
  base_value: number
  status: PropertyStatus
  ownership_type: OwnershipType
  ownership_percentage: number
  bank_id?: string
  bank?: Bank
  annual_rental_income?: number
  notes?: string
  created_at: string
}

export interface Investment {
  id: string
  user_id: string
  name: string
  ticker?: string
  type: 'stock' | 'etf' | 'reit' | 'bond' | 'crypto' | 'other'
  currency: Currency
  quantity: number
  cost_per_unit: number
  current_price: number
  base_cost: number
  base_value: number
  bank_id?: string
  bank?: Bank
  notes?: string
  created_at: string
}

export interface BusinessEntity {
  id: string
  user_id: string
  name: string
  country: string
  currency: Currency
  ownership_percentage: number
  valuation: number
  base_valuation: number
  monthly_revenue?: number
  bank_id?: string
  bank?: Bank
  status: 'active' | 'inactive' | 'sold'
  notes?: string
  created_at: string
}

export interface SavingsAccount {
  id: string
  user_id: string
  name: string
  type: 'savings' | 'cash' | 'fd' | 'isa' | 'current'
  currency: Currency
  balance: number
  base_balance: number
  interest_rate?: number
  maturity_date?: string
  bank_id?: string
  bank?: Bank
  notes?: string
  created_at: string
}

export interface InsurancePolicy {
  id: string
  user_id: string
  name: string
  provider: string
  country: string
  type: 'life' | 'property' | 'health' | 'vehicle' | 'other'
  currency: Currency
  premium_amount: number
  premium_frequency: 'monthly' | 'quarterly' | 'annual'
  coverage_amount: number
  renewal_date?: string
  notes?: string
  created_at: string
}

export interface DebtorCreditor {
  id: string
  user_id: string
  name: string
  type: 'debtor' | 'creditor'
  currency: Currency
  amount: number
  base_amount: number
  due_date?: string
  notes?: string
  created_at: string
}

export interface ExchangeRate {
  from: Currency
  to: Currency
  rate: number
  updated_at: string
}

export interface PortfolioSummary {
  total_base: number
  by_category: Record<string, number>
  change_pct: number
}
