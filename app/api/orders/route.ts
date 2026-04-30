import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import type { CartItem } from '@/lib/types'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      customer_name: string
      customer_phone: string
      customer_email?: string
      pickup_date?: string
      notes?: string
      items: CartItem[]
    }

    const { customer_name, customer_phone, customer_email, pickup_date, notes, items } = body

    if (!customer_name || !customer_phone || !items?.length) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const total_price = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0)
    const supabase = await createAdminClient()

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        customer_name,
        customer_phone,
        customer_email: customer_email || null,
        pickup_date: pickup_date || null,
        notes: notes || null,
        total_price,
      })
      .select()
      .single()

    if (orderError) throw orderError

    const { error: itemsError } = await supabase.from('order_items').insert(
      items.map(i => ({
        order_id: order.id,
        product_id: i.product.id,
        product_name: i.product.name,
        quantity: i.quantity,
        unit_price: i.product.price,
      })),
    )

    if (itemsError) throw itemsError

    return NextResponse.json({ orderId: order.id }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/orders]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
