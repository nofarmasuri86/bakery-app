'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Check, Plus } from 'lucide-react'
import { useCart } from './cart-provider'
import { HeartButton } from './heart-button'
import { ReviewDialog } from './review-dialog'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Product } from '@/lib/types'

const CATEGORY_EMOJI: Record<string, string> = {
  'לחמים וחלות': '🍞',
  'מאפים':       '🥐',
  'עוגות ראווה': '🎂',
}

const PLAYFAIR = 'var(--font-playfair, Georgia, serif)'

export function MenuProductCard({
  product,
  initialFavorited = false,
}: {
  product: Product
  initialFavorited?: boolean
}) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)

  function handleAdd() {
    if (!product.in_stock) return
    addItem(product)
    setAdded(true)
    setTimeout(() => setAdded(false), 1400)
  }

  return (
    <div className="group relative flex flex-col items-center px-4 py-6 text-center">
      {/* Heart — top right corner */}
      <div className="absolute top-4 right-4">
        <HeartButton productId={product.id} initialFavorited={initialFavorited} />
      </div>

      {/* Image or emoji + price badge */}
      <div className="relative mb-5">
        {product.image_url ? (
          <div className="relative h-28 w-28 overflow-hidden rounded-full shadow-[0_8px_24px_rgba(0,0,0,0.6)] transition-transform duration-300 group-hover:scale-105">
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              className="object-cover"
              sizes="112px"
            />
          </div>
        ) : (
          <span
            className="block text-[96px] leading-none select-none transition-transform duration-300 group-hover:scale-110"
            style={{ filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.5))' }}
          >
            {CATEGORY_EMOJI[product.category] ?? '🍰'}
          </span>
        )}
        <div className="absolute -top-2 -right-2 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-[0_2px_12px_rgba(0,0,0,0.4)]">
          <span className="text-[11px] font-black leading-tight text-neutral-900">
            {product.price.toFixed(0)}
            <span className="block text-[9px]">₪</span>
          </span>
        </div>
      </div>

      {/* Name */}
      <h3
        className="mb-2 text-2xl font-bold text-white"
        style={{ fontFamily: PLAYFAIR }}
      >
        {product.name}
      </h3>

      {/* Description */}
      {product.description && (
        <p className="mb-2 max-w-[210px] text-sm leading-relaxed text-neutral-400 line-clamp-3">
          {product.description}
        </p>
      )}

      {/* Star rating / reviews trigger */}
      <ReviewDialog productId={product.id} productName={product.name} />

      {/* Add to cart */}
      <Button
        size="sm"
        onClick={handleAdd}
        disabled={!product.in_stock || added}
        className={cn(
          'mt-4',
          added
            ? 'bg-amber-600 text-white border-amber-600 hover:bg-amber-600'
            : 'border border-amber-600/50 bg-transparent text-amber-400 hover:bg-amber-600/15 hover:border-amber-500 hover:text-amber-300',
        )}
        variant="outline"
      >
        {added ? (
          <><Check className="ml-1.5 h-3.5 w-3.5" />נוסף לסל!</>
        ) : (
          <><Plus className="ml-1.5 h-3.5 w-3.5" />{product.in_stock ? 'הוסף לסל' : 'אזל המלאי'}</>
        )}
      </Button>
    </div>
  )
}
