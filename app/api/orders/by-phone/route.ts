import { NextRequest, NextResponse } from 'next/server'
import { createAdminClientDirect } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
  const phone = request.nextUrl.searchParams.get('phone')?.trim()

  if (!phone || phone.length < 9) {
    return NextResponse.json({ error: 'מספר טלפון לא תקין' }, { status: 400 })
  }

  const supabase = createAdminClientDirect()
  const { data, error } = await supabase
    .from('orders')
    .select(`
      id, customer_name, customer_phone, status,
      total_price, pickup_date, notes, created_at,
      order_items (
        id, product_name, quantity, unit_price
      )
    `)
    .eq('customer_phone', phone)
    .order('created_at', { ascending: false })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}
