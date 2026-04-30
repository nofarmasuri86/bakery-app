'use client'

import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Order, OrderStatus } from '@/lib/types'

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending:   'ממתין',
  confirmed: 'אושר',
  ready:     'מוכן לאיסוף',
  delivered: 'נמסר',
  cancelled: 'בוטל',
}

const STATUS_CLASS: Record<OrderStatus, string> = {
  pending:   'border-yellow-400 text-yellow-700 bg-yellow-50 dark:bg-yellow-950/30',
  confirmed: 'border-blue-400 text-blue-700 bg-blue-50 dark:bg-blue-950/30',
  ready:     'border-green-500 text-green-700 bg-green-50 dark:bg-green-950/30',
  delivered: 'border-gray-400 text-gray-500 bg-gray-50 dark:bg-gray-900/30',
  cancelled: 'border-red-400 text-red-600 bg-red-50 dark:bg-red-950/30',
}

export function OrdersManager({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState(initialOrders)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | OrderStatus>('all')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return orders.filter(o => {
      const matchSearch = !q ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_phone.includes(q) ||
        (o.customer_email ?? '').toLowerCase().includes(q)
      const matchStatus = filterStatus === 'all' || o.status === filterStatus
      return matchSearch && matchStatus
    })
  }, [orders, search, filterStatus])

  async function updateOrder(id: string, patch: { status?: OrderStatus; paid?: boolean }) {
    const prev = orders
    setOrders(o => o.map(order => order.id === id ? { ...order, ...patch } : order))
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      })
      if (!res.ok) throw new Error()
      toast.success('עודכן בהצלחה')
    } catch {
      setOrders(prev)
      toast.error('שגיאה בעדכון')
    }
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="חיפוש לפי שם / טלפון / מייל..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pr-9"
          />
        </div>
        <Select value={filterStatus} onValueChange={v => setFilterStatus(v as typeof filterStatus)}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="סנן לפי סטטוס" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">כל הסטטוסים</SelectItem>
            {(Object.entries(STATUS_LABELS) as [OrderStatus, string][]).map(([v, l]) => (
              <SelectItem key={v} value={v}>{l}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="flex items-center text-sm text-muted-foreground">
          {filtered.length} הזמנות
        </span>
      </div>

      {filtered.length === 0 && (
        <div className="flex h-40 items-center justify-center rounded-lg border border-dashed text-muted-foreground">
          {orders.length === 0 ? 'עדיין אין הזמנות' : 'לא נמצאו תוצאות'}
        </div>
      )}

      {filtered.map(order => (
        <Card key={order.id} className="overflow-hidden">
          <CardContent className="p-0">
            <div className="flex flex-wrap items-start justify-between gap-3 p-4">
              {/* Customer info */}
              <div className="space-y-0.5 min-w-0">
                <p className="font-semibold">{order.customer_name}</p>
                <p className="text-sm text-muted-foreground">{order.customer_phone}</p>
                {order.customer_email && (
                  <p className="text-xs text-muted-foreground">{order.customer_email}</p>
                )}
                {order.pickup_date && (
                  <p className="text-xs font-medium text-primary">
                    📅 {new Date(order.pickup_date).toLocaleDateString('he-IL')}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  {new Date(order.created_at).toLocaleDateString('he-IL', {
                    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
                  })}
                </p>
              </div>

              {/* Price + paid */}
              <div className="flex flex-col items-end gap-2">
                <p className="text-2xl font-bold">{Number(order.total_price).toFixed(0)}₪</p>
                <Button
                  size="sm"
                  variant={order.paid ? 'default' : 'outline'}
                  className={order.paid
                    ? 'bg-green-600 hover:bg-green-700 text-white border-0 h-7 text-xs'
                    : 'border-dashed h-7 text-xs'}
                  onClick={() => updateOrder(order.id, { paid: !order.paid })}
                >
                  {order.paid ? '✓ שולם' : 'סמן כשולם'}
                </Button>
              </div>

              {/* Status + badge */}
              <div className="flex flex-col items-end gap-2">
                <Badge variant="outline" className={STATUS_CLASS[order.status as OrderStatus]}>
                  {STATUS_LABELS[order.status as OrderStatus]}
                </Badge>
                <Select
                  value={order.status}
                  onValueChange={v => updateOrder(order.id, { status: v as OrderStatus })}
                >
                  <SelectTrigger className="h-8 w-40 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.entries(STATUS_LABELS) as [OrderStatus, string][]).map(([v, l]) => (
                      <SelectItem key={v} value={v} className="text-xs">{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Items + notes */}
            {(order.order_items?.length || order.notes) && (
              <div className="border-t bg-muted/30 px-4 py-3">
                {order.order_items && order.order_items.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-2">
                    {order.order_items.map(item => (
                      <span key={item.id} className="rounded-full bg-background px-2.5 py-1 text-xs font-medium border">
                        {item.product_name} × {item.quantity}
                      </span>
                    ))}
                  </div>
                )}
                {order.notes && (
                  <p className="text-sm text-muted-foreground">💬 {order.notes}</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
