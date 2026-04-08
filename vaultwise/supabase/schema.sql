-- VaultWise Database Schema
-- Run this in your Supabase SQL editor

-- Enable RLS
alter database postgres set "app.jwt_secret" to 'your-jwt-secret';

-- Profiles
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text,
  base_currency text not null default 'GBP',
  additional_currencies text[] default '{}',
  selected_cities text[] default '{}',
  onboarding_complete boolean default false,
  financial_year_start text default '01-01',
  created_at timestamptz default now()
);

alter table profiles enable row level security;
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);

-- Banks
create table if not exists banks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  name text not null,
  country text not null,
  currency text not null,
  flag text default '',
  created_at timestamptz default now()
);

alter table banks enable row level security;
create policy "Users can manage own banks" on banks for all using (auth.uid() = user_id);

-- Transactions
create table if not exists transactions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  date_logged timestamptz not null default now(),
  transaction_date date not null,
  description text not null,
  category text not null,
  type text not null check (type in ('credit', 'debit')),
  bank_id uuid references banks(id) on delete set null,
  currency text not null,
  amount numeric not null,
  base_amount numeric not null,
  exchange_rate numeric not null default 1,
  notes text,
  asset_id uuid,
  created_at timestamptz default now()
);

alter table transactions enable row level security;
create policy "Users can manage own transactions" on transactions for all using (auth.uid() = user_id);

-- Properties
create table if not exists properties (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  name text not null,
  location text not null,
  country text not null,
  currency text not null,
  cost_price numeric not null,
  current_value numeric not null,
  base_cost numeric not null,
  base_value numeric not null,
  status text not null default 'ready' check (status in ('ready', 'under_construction')),
  ownership_type text not null default 'sole' check (ownership_type in ('sole', 'joint', 'partial')),
  ownership_percentage numeric not null default 100,
  bank_id uuid references banks(id) on delete set null,
  annual_rental_income numeric,
  notes text,
  created_at timestamptz default now()
);

alter table properties enable row level security;
create policy "Users can manage own properties" on properties for all using (auth.uid() = user_id);

-- Investments
create table if not exists investments (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  name text not null,
  ticker text,
  type text not null default 'stock' check (type in ('stock', 'etf', 'reit', 'bond', 'crypto', 'other')),
  currency text not null,
  quantity numeric not null,
  cost_per_unit numeric not null,
  current_price numeric not null,
  base_cost numeric not null,
  base_value numeric not null,
  bank_id uuid references banks(id) on delete set null,
  notes text,
  created_at timestamptz default now()
);

alter table investments enable row level security;
create policy "Users can manage own investments" on investments for all using (auth.uid() = user_id);

-- Business entities
create table if not exists business_entities (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  name text not null,
  country text not null,
  currency text not null,
  ownership_percentage numeric not null default 100,
  valuation numeric not null,
  base_valuation numeric not null,
  monthly_revenue numeric,
  bank_id uuid references banks(id) on delete set null,
  status text not null default 'active' check (status in ('active', 'inactive', 'sold')),
  notes text,
  created_at timestamptz default now()
);

alter table business_entities enable row level security;
create policy "Users can manage own businesses" on business_entities for all using (auth.uid() = user_id);

-- Savings accounts
create table if not exists savings_accounts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  name text not null,
  type text not null default 'savings' check (type in ('savings', 'cash', 'fd', 'isa', 'current')),
  currency text not null,
  balance numeric not null,
  base_balance numeric not null,
  interest_rate numeric,
  maturity_date date,
  bank_id uuid references banks(id) on delete set null,
  notes text,
  created_at timestamptz default now()
);

alter table savings_accounts enable row level security;
create policy "Users can manage own savings" on savings_accounts for all using (auth.uid() = user_id);

-- Insurance policies
create table if not exists insurance_policies (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  name text not null,
  provider text not null,
  country text not null,
  type text not null default 'life' check (type in ('life', 'property', 'health', 'vehicle', 'other')),
  currency text not null,
  premium_amount numeric not null,
  premium_frequency text not null default 'monthly' check (premium_frequency in ('monthly', 'quarterly', 'annual')),
  coverage_amount numeric not null,
  renewal_date date,
  notes text,
  created_at timestamptz default now()
);

alter table insurance_policies enable row level security;
create policy "Users can manage own insurance" on insurance_policies for all using (auth.uid() = user_id);

-- Debtors & creditors
create table if not exists debtors_creditors (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  name text not null,
  type text not null check (type in ('debtor', 'creditor')),
  currency text not null,
  amount numeric not null,
  base_amount numeric not null,
  due_date date,
  notes text,
  created_at timestamptz default now()
);

alter table debtors_creditors enable row level security;
create policy "Users can manage own debtors/creditors" on debtors_creditors for all using (auth.uid() = user_id);

-- Trigger to auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
