import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const base = searchParams.get('base') || 'GBP'

  try {
    const res = await fetch(`https://open.er-api.com/v6/latest/${base}`, {
      next: { revalidate: 3600 }
    })
    if (!res.ok) throw new Error('Failed to fetch rates')
    const data = await res.json()
    return NextResponse.json({ rates: data.rates, base, updated: data.time_last_update_utc })
  } catch {
    // Fallback static rates relative to GBP
    const fallback: Record<string, number> = {
      GBP: 1, USD: 1.27, EUR: 1.17, AED: 4.67,
      INR: 106.2, SGD: 1.72, SAR: 4.76, PKR: 355.4,
      CAD: 1.73, AUD: 1.99
    }
    return NextResponse.json({ rates: fallback, base, updated: new Date().toISOString() })
  }
}
