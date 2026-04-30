'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Loader2, Minus, Plus, Trash2, ShoppingBasket } from 'lucide-react'
import { toast } from 'sonner'
import { useCart } from '@/components/cart-provider'
import { ProductImage } from '@/components/product-image'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, total } = useCart()
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    pickup_date: '',
    notes: '',
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (items.length === 0) { toast.error('הסל שלך ריק'); return }
    setSubmitting(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, items }),
      })
      if (!res.ok) throw new Error()
      clearCart()
      toast.success('ההזמנה נקלטה בהצלחה! ניצור איתך קשר בקרוב 🥐')
      router.push('/')
    } catch {
      toast.error('שגיאה ביצירת ההזמנה — נסה שוב')
    } finally {
      setSubmitting(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <ShoppingBasket className="h-16 w-16 text-muted-foreground" />
        <h2 className="text-2xl font-bold">הסל שלך ריק</h2>
        <p className="text-muted-foreground">חזור לתפריט ובחר מוצרים טעימים</p>
        <Link href="/"><Button size="lg">לתפריט</Button></Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold">סל הקניות</h1>
      <div className="grid gap-8 lg:grid-cols-3">

        {/* Cart items */}
        <div className="space-y-3 lg:col-span-2">
          {items.map(({ product, quantity }) => (
            <Card key={product.id}>
              <CardContent className="flex items-center gap-3 p-4">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-muted">
                  <ProductImage
                    imageUrl={product.image_url}
                    category={product.category}
                    alt={product.name}
                    sizes="48px"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{product.name}</p>
                  <p className="text-sm text-muted-foreground">{product.price.toFixed(0)}₪ ליחידה</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="icon" className="h-8 w-8"
                    onClick={() => updateQuantity(product.id, quantity - 1)}>
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-6 text-center font-semibold">{quantity}</span>
                  <Button variant="outline" size="icon" className="h-8 w-8"
                    onClick={() => updateQuantity(product.id, quantity + 1)}>
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
                <p className="w-16 text-left font-bold">{(product.price * quantity).toFixed(0)}₪</p>
                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"
                  onClick={() => removeItem(product.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
          <div className="flex justify-between rounded-lg bg-muted px-4 py-3 text-lg font-bold">
            <span>סה״כ</span>
            <span>{total.toFixed(0)}₪</span>
          </div>
        </div>

        {/* Order form */}
        <Card>
          <CardHeader>
            <CardTitle>פרטי ההזמנה</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name">שם מלא *</Label>
                <Input id="name" required placeholder="ישראלה ישראלי"
                  value={form.customer_name}
                  onChange={e => setForm(f => ({ ...f, customer_name: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">טלפון *</Label>
                <Input id="phone" type="tel" required placeholder="050-0000000"
                  value={form.customer_phone}
                  onChange={e => setForm(f => ({ ...f, customer_phone: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">אימייל</Label>
                <Input id="email" type="email" placeholder="you@example.com"
                  value={form.customer_email}
                  onChange={e => setForm(f => ({ ...f, customer_email: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pickup">תאריך איסוף</Label>
                <Input id="pickup" type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={form.pickup_date}
                  onChange={e => setForm(f => ({ ...f, pickup_date: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="notes">הערות</Label>
                <Textarea id="notes" placeholder="אלרגיות, בקשות מיוחדות..."
                  value={form.notes}
                  onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
              </div>
              <Separator />
              <div className="flex justify-between text-base font-semibold">
                <span>סה״כ לתשלום</span>
                <span>{total.toFixed(0)}₪</span>
              </div>
              <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting ? 'שולח הזמנה...' : 'שלח הזמנה 🥐'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
