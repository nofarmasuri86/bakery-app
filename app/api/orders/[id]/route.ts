import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { isAdminRequest } from '@/lib/supabase/auth'
import type { OrderStatus } from '@/lib/types'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!await isAdminRequest(req)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const { id } = await params
    const body = await req.json() as { status?: OrderStatus; paid?: boolean }
    const patch: Record<string, unknown> = {}
    if (body.status !== undefined) patch.status = body.status
    if (body.paid !== undefined) patch.paid = body.paid
    if (Object.keys(patch).length === 0)
      return NextResponse.json({ error: 'Nothing to update' }, { status: 400 })
    const supabase = await createAdminClient()
    const { error } = await supabase.from('orders').update(patch).eq('id', id)
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[PATCH /api/orders/[id]]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
