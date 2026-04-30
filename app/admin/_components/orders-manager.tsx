'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import type { Order, OrderStatus } from '@/lib/types'

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'ממתין',
  confirmed: 'אושר',
  ready: 'מוכן לאיסוף',
  delivered: 'נמסר',
  cancelled: 'בוטל',
}

const STATUS_VARIANT: Record<OrderStatus, 'default' | 'secondary' | 'outline' | 'destructive'> = {
  pending: 'secondary',
  confirmed: 'default',
  ready: 'default',
  delivered: 'outline',
  cancelled: 'destructive',
}

export function OrdersManager({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState(initialOrders)

  async function handleStatusChange(id: string, status: OrderStatus) {
    const prev = orders
    setOrders(o => o.map(order => order.id === id ? { ...order, status } : order))
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) throw new Error()
      toast.success('סטטוס עודכן')
    } catch {
      setOrders(prev)
      toast.error('שגיאה בעדכון הסטטוס')
    }
  }

  if (orders.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-lg border border-dashed text-muted-foreground">
        עדיין אין הזמנות
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {orders.map(order => (
        <Card key={order.id} className="overflow-hidden">
          <CardContent className="p-0">
            <div className="flex flex-wrap items-start justify-between gap-4 p-4">
              <div className="space-y-1">
                <p className="font-semibold">{order.customer_name}</p>
                <p className="text-sm text-muted-foreground">{order.customer_phone}</p>
                {order.customer_email && (
                  <p className="text-sm text-muted-foreground">{order.customer_email}</p>
                )}
              </div>

              <div className="space-y-1 text-left">
                <p className="text-2xl font-bold">{order.total_price.toFixed(0)}₪</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(order.created_at).toLocaleDateString('he-IL', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
                {order.pickup_date && (
                  <p className="text-xs font-medium text-primary">
                    איסוף: {new Date(order.pickup_date).toLocaleDateString('he-IL')}
                  </p>
                )}
              </div>

              <Select
                value={order.status}
                onValueChange={v => handleStatusChange(order.id, v as OrderStatus)}
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.entries(STATUS_LABELS) as [OrderStatus, string][]).map(([value, label]) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {order.order_items && order.order_items.length > 0 && (
              <div className="border-t bg-muted/30 px-4 py-3">
                <div className="flex flex-wrap gap-2">
                  {order.order_items.map(item => (
                    <span key={item.id} className="rounded-full bg-background px-2.5 py-1 text-xs font-medium border">
                      {item.product_name} × {item.quantity}
                    </span>
                  ))}
                </div>
                {order.notes && (
                  <p className="mt-2 text-sm text-muted-foreground">💬 {order.notes}</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
