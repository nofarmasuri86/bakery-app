import { NextRequest, NextResponse } from 'next/server'
import { createAdminClientDirect } from '@/lib/supabase/admin'
import { isAdminRequest } from '@/lib/supabase/auth'

export async function POST(request: NextRequest) {
  if (!await isAdminRequest(request)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await request.json()
  const { name, description, category, price, in_stock } = body

  if (!name || !category || price == null) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const supabase = createAdminClientDirect()
  const { data, error } = await supabase
    .from('products')
    .insert({ name, description: description || null, category, price: Number(price), in_stock: in_stock ?? true })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data, { status: 201 })
}
