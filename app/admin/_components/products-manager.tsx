'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { Loader2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { AddProductForm } from './add-product-form'
import type { Product } from '@/lib/types'

const CATEGORY_EMOJI: Record<string, string> = {
  'לחמים וחלות': '🍞',
  'מאפים':       '🥐',
  'עוגות ראווה': '🎂',
}

export function ProductsManager({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState(initialProducts)
  const [uploading, setUploading] = useState<string | null>(null)
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({})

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

  return (
    <div>
      <AddProductForm onAdded={p => setProducts(prev => [p, ...prev])} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {products.map(p => (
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
                <Badge variant={p.in_stock ? 'default' : 'secondary'} className="mt-1 text-xs">
                  {p.in_stock ? 'זמין' : 'אזל'}
                </Badge>
              </div>

              {/* Upload */}
              <div className="shrink-0">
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
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5"
                  disabled={uploading === p.id}
                  onClick={() => fileRefs.current[p.id]?.click()}
                >
                  {uploading === p.id
                    ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    : <Upload className="h-3.5 w-3.5" />}
                  תמונה
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
      </div>
    </div>
  )
}
