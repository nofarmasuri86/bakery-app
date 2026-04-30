'use client'

import { useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import { Loader2, Pencil, Search, Trash2, Upload, X } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { AddProductForm } from './add-product-form'
import type { Product } from '@/lib/types'

const CATEGORIES = ['לחמים', 'מאפים', 'עוגות', 'עוגיות']
const CATEGORY_EMOJI: Record<string, string> = {
  'לחמים': '🍞', 'מאפים': '🥐', 'עוגות': '🎂', 'עוגיות': '🍪',
}

function EditForm({ product, onSave, onCancel }: {
  product: Product
  onSave: (updated: Product) => void
  onCancel: () => void
}) {
  const [form, setForm] = useState({
    name: product.name,
    description: product.description ?? '',
    category: product.category,
    price: String(product.price),
    in_stock: product.in_stock,
  })
  const [saving, setSaving] = useState(false)

  function set(field: string, value: string | boolean) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function handleSave() {
    if (!form.name.trim() || !form.price) return
    setSaving(true)
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description.trim() || null,
          category: form.category,
          price: parseFloat(form.price),
          in_stock: form.in_stock,
        }),
      })
      if (!res.ok) throw new Error()
      const updated = await res.json()
      onSave(updated)
      toast.success('המוצר עודכן')
    } catch {
      toast.error('שגיאה בעדכון המוצר')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-3 border-t pt-3">
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <Label className="text-xs">שם</Label>
          <Input value={form.name} onChange={e => set('name', e.target.value)} className="h-8 text-sm" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">מחיר ₪</Label>
          <Input type="number" min="0" step="0.5" value={form.price}
            onChange={e => set('price', e.target.value)} className="h-8 text-sm" />
        </div>
      </div>
      <div className="space-y-1">
        <Label className="text-xs">תיאור</Label>
        <Textarea value={form.description} onChange={e => set('description', e.target.value)}
          rows={2} className="text-sm resize-none" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <Label className="text-xs">קטגוריה</Label>
          <select value={form.category} onChange={e => set('category', e.target.value)}
            className="flex h-8 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">סטטוס</Label>
          <div className="flex gap-3 pt-2">
            {[true, false].map(v => (
              <label key={String(v)} className="flex cursor-pointer items-center gap-1 text-xs">
                <input type="radio" name={`stock-${product.id}`} checked={form.in_stock === v}
                  onChange={() => set('in_stock', v)} className="accent-primary" />
                {v ? 'זמין' : 'אזל'}
              </label>
            ))}
          </div>
        </div>
      </div>
      <div className="flex gap-2 justify-end">
        <Button size="sm" variant="ghost" onClick={onCancel} disabled={saving}>
          <X className="h-3.5 w-3.5" /> ביטול
        </Button>
        <Button size="sm" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
          שמור
        </Button>
      </div>
    </div>
  )
}

export function ProductsManager({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState(initialProducts)
  const [uploading, setUploading] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('all')
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({})

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return products.filter(p => {
      const matchSearch = !q || p.name.toLowerCase().includes(q) || (p.description ?? '').toLowerCase().includes(q)
      const matchCat = filterCat === 'all' || p.category === filterCat
      return matchSearch && matchCat
    })
  }, [products, search, filterCat])

  async function handleUpload(productId: string, file: File) {
    setUploading(productId)
    try {
      const body = new FormData()
      body.append('file', file)
      const res = await fetch(`/api/products/${productId}/image`, { method: 'POST', body })
      if (!res.ok) throw new Error()
      const { url } = await res.json()
      setProducts(prev => prev.map(p => p.id === productId ? { ...p, image_url: url } : p))
      toast.success('התמונה הועלתה בהצלחה')
    } catch {
      toast.error('שגיאה בהעלאת התמונה')
    } finally {
      setUploading(null)
    }
  }

  async function handleToggleStock(p: Product) {
    const updated = { ...p, in_stock: !p.in_stock }
    setProducts(prev => prev.map(x => x.id === p.id ? updated : x))
    try {
      const res = await fetch(`/api/products/${p.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ in_stock: !p.in_stock }),
      })
      if (!res.ok) throw new Error()
      toast.success(updated.in_stock ? 'מוצר סומן כזמין' : 'מוצר סומן כאזל')
    } catch {
      setProducts(prev => prev.map(x => x.id === p.id ? p : x))
      toast.error('שגיאה בעדכון הסטטוס')
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id)
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      setProducts(prev => prev.filter(p => p.id !== id))
      toast.success('המוצר נמחק')
    } catch {
      toast.error('שגיאה במחיקת המוצר')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div>
      <AddProductForm onAdded={p => setProducts(prev => [p, ...prev])} />

      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="חיפוש מוצר..." value={search}
            onChange={e => setSearch(e.target.value)} className="pr-9" />
        </div>
        <Select value={filterCat} onValueChange={setFilterCat}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="קטגוריה" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">כל הקטגוריות</SelectItem>
            {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <span className="flex items-center text-sm text-muted-foreground">{filtered.length} מוצרים</span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map(p => (
          <Card key={p.id} className={p.in_stock ? '' : 'opacity-60'}>
            <CardContent className="p-3">
              <div className="flex items-center gap-3">
                {/* Thumbnail */}
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                  {p.image_url ? (
                    <Image src={p.image_url} alt={p.name} fill className="object-cover" />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-3xl select-none">
                      {CATEGORY_EMOJI[p.category] ?? '🍰'}
                    </span>
                  )}
                </div>

                {/* Info */}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{p.name}</p>
                  <p className="text-sm text-muted-foreground">{p.price.toFixed(0)}₪ · {p.category}</p>
                  <button
                    onClick={() => handleToggleStock(p)}
                    className="mt-1 cursor-pointer"
                    title="לחץ לשינוי סטטוס"
                  >
                    <Badge
                      variant={p.in_stock ? 'default' : 'secondary'}
                      className="text-xs hover:opacity-80 transition-opacity"
                    >
                      {p.in_stock ? 'זמין' : 'אזל'}
                    </Badge>
                  </button>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 flex-col gap-1">
                  {/* Upload image */}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    ref={el => { fileRefs.current[p.id] = el }}
                    onChange={e => {
                      const file = e.target.files?.[0]
                      if (file) handleUpload(p.id, file)
                      e.target.value = ''
                    }}
                  />
                  <Button size="sm" variant="outline" className="h-7 gap-1 px-2 text-xs"
                    disabled={uploading === p.id}
                    onClick={() => fileRefs.current[p.id]?.click()}>
                    {uploading === p.id
                      ? <Loader2 className="h-3 w-3 animate-spin" />
                      : <Upload className="h-3 w-3" />}
                    תמונה
                  </Button>

                  {/* Edit */}
                  <Button size="sm" variant="outline" className="h-7 gap-1 px-2 text-xs"
                    onClick={() => setEditingId(editingId === p.id ? null : p.id)}>
                    <Pencil className="h-3 w-3" />
                    עריכה
                  </Button>

                  {/* Delete */}
                  <Button size="sm" variant="outline"
                    className="h-7 gap-1 px-2 text-xs text-destructive hover:bg-destructive hover:text-destructive-foreground"
                    disabled={deletingId === p.id}
                    onClick={() => {
                      if (confirm(`למחוק את "${p.name}"?`)) handleDelete(p.id)
                    }}>
                    {deletingId === p.id
                      ? <Loader2 className="h-3 w-3 animate-spin" />
                      : <Trash2 className="h-3 w-3" />}
                    מחיקה
                  </Button>
                </div>
              </div>

              {/* Inline edit form */}
              {editingId === p.id && (
                <EditForm
                  product={p}
                  onSave={updated => {
                    setProducts(prev => prev.map(x => x.id === updated.id ? updated : x))
                    setEditingId(null)
                  }}
                  onCancel={() => setEditingId(null)}
                />
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
