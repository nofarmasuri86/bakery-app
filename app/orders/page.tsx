'use client'

import { useState } from 'react'
import { Loader2, Package, Phone, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import type { Order } from '@/lib/types'

const STATUS_CONFIG: Record<string, { label: string; variant: string; className: string }> = {
  pending:   { label: 'בטיפול',   variant: 'outline', className: 'border-yellow-400 text-yellow-600 bg-yellow-50 dark:bg-yellow-950/30' },
  confirmed: { label: 'אושרה',    variant: 'outline', className: 'border-blue-400 text-blue-600 bg-blue-50 dark:bg-blue-950/30' },
  ready:     { label: 'מוכנה לאיסוף', variant: 'outline', className: 'border-green-500 text-green-700 bg-green-50 dark:bg-green-950/30' },
  delivered: { label: 'נמסרה',   variant: 'outline', className: 'border-gray-400 text-gray-500 bg-gray-50 dark:bg-gray-900/30' },
  cancelled: { label: 'בוטלה',   variant: 'outline', className: 'border-red-400 text-red-600 bg-red-50 dark:bg-red-950/30' },
}

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] ?? { label: status, variant: 'outline', className: '' }
  return (
    <Badge variant="outline" className={`text-xs font-medium ${cfg.className}`}>
      {cfg.label}
    </Badge>
  )
}

export default function OrdersPage() {
  const [phone, setPhone] = useState('')
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState('')

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!phone.trim()) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/orders/by-phone?phone=${encodeURIComponent(phone.trim())}`)
      const data = await res.json()
      if (!res.ok) { setError(data.error); return }
      setOrders(data)
      setSearched(true)
    } catch {
      setError('שגיאה בחיפוש — נסי שוב')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-10">
      <div className="mb-8 text-center">
        <Package className="mx-auto mb-3 h-10 w-10 text-amber-500" />
        <h1 className="text-3xl font-bold">ההזמנות שלי</h1>
        <p className="mt-1 text-muted-foreground">הזיני את מספר הטלפון שמסרת בהזמנה</p>
      </div>

      {/* Search form */}
      <form onSubmit={handleSearch} className="mb-8">
        <Label htmlFor="phone" className="mb-1.5 block text-sm font-medium">מספר טלפון</Label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Phone className="absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="phone"
              type="tel"
              placeholder="050-0000000"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              className="pr-9"
              dir="ltr"
            />
          </div>
          <Button type="submit" disabled={loading || !phone.trim()} className="gap-1.5">
            {loading
              ? <Loader2 className="h-4 w-4 animate-spin" />
              : <Search className="h-4 w-4" />}
            {loading ? 'מחפש...' : 'חפש'}
          </Button>
        </div>
        {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
      </form>

      {/* Loading skeletons */}
      {loading && (
        <div className="space-y-4">
          {[1, 2].map(i => (
            <Card key={i}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
              </CardHeader>
              <CardContent className="space-y-3 pt-0">
                <div className="rounded-lg bg-muted/50 px-3 py-2 space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
                <Skeleton className="h-px w-full" />
                <div className="flex justify-between">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-12" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Results */}
      {searched && !loading && orders.length === 0 && (
        <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          לא נמצאו הזמנות עבור מספר זה
        </div>
      )}

      {!loading && orders.length > 0 && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">{orders.length} הזמנות נמצאו</p>
          {orders.map(order => (
            <Card key={order.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">{order.customer_name}</CardTitle>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {new Date(order.created_at).toLocaleDateString('he-IL', {
                        day: 'numeric', month: 'long', year: 'numeric',
                      })}
                    </p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
              </CardHeader>
              <CardContent className="space-y-3 pt-0">
                {/* Items */}
                {order.order_items && order.order_items.length > 0 && (
                  <div className="space-y-1.5 rounded-lg bg-muted/50 px-3 py-2">
                    {order.order_items.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span>{item.product_name} × {item.quantity}</span>
                        <span className="text-muted-foreground">{(item.unit_price * item.quantity).toFixed(0)}₪</span>
                      </div>
                    ))}
                  </div>
                )}

                <Separator />

                <div className="flex items-center justify-between">
                  <span className="font-semibold">סה״כ</span>
                  <span className="font-bold text-lg">{Number(order.total_price).toFixed(0)}₪</span>
                </div>

                {order.pickup_date && (
                  <p className="text-sm text-muted-foreground">
                    📅 תאריך איסוף: {new Date(order.pickup_date).toLocaleDateString('he-IL', { day: 'numeric', month: 'long' })}
                  </p>
                )}
                {order.notes && (
                  <p className="text-sm text-muted-foreground">💬 {order.notes}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
