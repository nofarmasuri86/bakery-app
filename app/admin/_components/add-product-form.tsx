'use client'

import { useRef, useState } from 'react'
import { Loader2, Plus, ImagePlus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Product } from '@/lib/types'

const CATEGORIES = ['לחמים', 'מאפים', 'עוגות', 'עוגיות']

const EMPTY = { name: '', description: '', category: 'לחמים', price: '', in_stock: true }

export function AddProductForm({ onAdded }: { onAdded: (product: Product) => void }) {
  const [form, setForm] = useState(EMPTY)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  function set(field: string, value: string | boolean) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim() || !form.price) return
    setSaving(true)

    try {
      // 1. Create the product
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description.trim() || null,
          category: form.category,
          price: parseFloat(form.price),
          in_stock: form.in_stock,
        }),
      })

      if (!res.ok) {
        const { error } = await res.json()
        throw new Error(error)
      }

      const product: Product = await res.json()

      // 2. Upload image if selected
      if (imageFile) {
        const body = new FormData()
        body.append('file', imageFile)
        const imgRes = await fetch(`/api/products/${product.id}/image`, { method: 'POST', body })
        if (imgRes.ok) {
          const { url } = await imgRes.json()
          product.image_url = url
        }
      }

      onAdded(product)
      setForm(EMPTY)
      setImageFile(null)
      if (fileRef.current) fileRef.current.value = ''
      toast.success(`${product.name} נוסף בהצלחה!`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'שגיאה בהוספת המוצר')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="mb-6">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Plus className="h-4 w-4" />
          הוספת מוצר חדש
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Name */}
            <div className="space-y-1.5">
              <Label htmlFor="p-name">שם המוצר *</Label>
              <Input
                id="p-name"
                value={form.name}
                onChange={e => set('name', e.target.value)}
                placeholder="לחם שיפון"
                required
              />
            </div>

            {/* Price */}
            <div className="space-y-1.5">
              <Label htmlFor="p-price">מחיר (₪) *</Label>
              <Input
                id="p-price"
                type="number"
                min="0"
                step="0.5"
                value={form.price}
                onChange={e => set('price', e.target.value)}
                placeholder="35"
                required
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="p-desc">תיאור</Label>
            <Textarea
              id="p-desc"
              value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="תיאור קצר של המאפה..."
              rows={2}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Category */}
            <div className="space-y-1.5">
              <Label htmlFor="p-cat">קטגוריה</Label>
              <select
                id="p-cat"
                value={form.category}
                onChange={e => set('category', e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* In stock */}
            <div className="space-y-1.5">
              <Label>סטטוס</Label>
              <div className="flex gap-4 pt-1.5">
                {[true, false].map(v => (
                  <label key={String(v)} className="flex cursor-pointer items-center gap-1.5 text-sm">
                    <input
                      type="radio"
                      name="in_stock"
                      checked={form.in_stock === v}
                      onChange={() => set('in_stock', v)}
                      className="accent-primary"
                    />
                    {v ? 'זמין' : 'אזל המלאי'}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Image */}
          <div className="space-y-1.5">
            <Label>תמונה (אופציונלי)</Label>
            <div className="flex items-center gap-3">
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={e => setImageFile(e.target.files?.[0] ?? null)}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={() => fileRef.current?.click()}
              >
                <ImagePlus className="h-3.5 w-3.5" />
                {imageFile ? 'החלף תמונה' : 'בחר תמונה'}
              </Button>
              {imageFile && (
                <span className="text-sm text-muted-foreground truncate max-w-[200px]">
                  {imageFile.name}
                </span>
              )}
            </div>
          </div>

          <Button type="submit" disabled={saving || !form.name.trim() || !form.price} className="w-full sm:w-auto">
            {saving ? (
              <><Loader2 className="ml-2 h-4 w-4 animate-spin" />שומר...</>
            ) : (
              <><Plus className="ml-2 h-4 w-4" />הוסף מוצר</>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
