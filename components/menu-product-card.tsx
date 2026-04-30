'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Check, Plus } from 'lucide-react'
import { useCart } from './cart-provider'
import { HeartButton } from './heart-button'
import { ReviewDialog } from './review-dialog'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Product } from '@/lib/types'

// High-quality Unsplash placeholder photos per category
const CATEGORY_PLACEHOLDER: Record<string, string> = {
  'לחמים': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=400&fit=crop&auto=format',
  'מאפים': 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&h=400&fit=crop&auto=format',
  'עוגות': 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=400&fit=crop&auto=format',
  'עוגיות': 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400&h=400&fit=crop&auto=format',
}

const CATEGORY_EMOJI: Record<string, string> = {
  'לחמים': '🍞',
  'מאפים': '🥐',
  'עוגות': '🎂',
  'עוגיות': '🍪',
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
  const [imgError, setImgError] = useState(false)

  function handleAdd() {
    if (!product.in_stock) return
    addItem(product)
    setAdded(true)
    setTimeout(() => setAdded(false), 1400)
  }

  const imageSrc = product.image_url || CATEGORY_PLACEHOLDER[product.category]
  const fallbackEmoji = CATEGORY_EMOJI[product.category] ?? '🍰'

  // Reset error whenever the source URL changes (e.g. admin uploads a real image)
  useEffect(() => { setImgError(false) }, [imageSrc])

  const showImage = !!imageSrc && !imgError

  return (
    <div className="group relative flex flex-col items-center px-4 py-8 text-center">
      {/* Heart — top right corner */}
      <div className="absolute top-4 right-4">
        <HeartButton productId={product.id} initialFavorited={initialFavorited} />
      </div>

      {/* Image area */}
      <div className="relative mb-6">
        {/* Warm glow behind image (matches reference style) */}
        <div className="absolute inset-0 rounded-full blur-2xl scale-75 opacity-30 bg-amber-400" />

        {showImage ? (
          <div className="relative h-40 w-40 overflow-hidden rounded-full shadow-[0_12px_40px_rgba(0,0,0,0.7)] transition-transform duration-300 group-hover:scale-105 ring-2 ring-white/10">
            <Image
              src={imageSrc}
              alt={product.name}
              fill
              className="object-cover"
              sizes="160px"
              onError={() => setImgError(true)}
            />
          </div>
        ) : (
          /* Fallback emoji if both image and placeholder fail */
          <div className="h-40 w-40 flex items-center justify-center rounded-full bg-neutral-800/60 shadow-[0_12px_40px_rgba(0,0,0,0.7)] ring-2 ring-white/10 transition-transform duration-300 group-hover:scale-105">
            <span
              className="text-[80px] leading-none select-none"
              style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.6))' }}
            >
              {fallbackEmoji}
            </span>
          </div>
        )}

        {/* Price badge */}
        <div className="absolute -top-1 -right-1 flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
          <span className="text-center leading-tight text-neutral-900">
            <span className="block text-[13px] font-black">{product.price.toFixed(0)}</span>
            <span className="block text-[10px] font-bold">₪</span>
          </span>
        </div>
      </div>

      {/* Out of stock overlay */}
      {!product.in_stock && (
        <span className="mb-2 rounded-full bg-red-900/60 px-3 py-0.5 text-xs text-red-300 border border-red-700/40">
          אזל המלאי
        </span>
      )}

      {/* Product name */}
      <h3
        className="mb-2 text-2xl font-bold text-white leading-tight"
        style={{ fontFamily: PLAYFAIR }}
      >
        {product.name}
      </h3>

      {/* Description */}
      {product.description && (
        <p className="mb-3 max-w-[220px] text-sm leading-relaxed text-neutral-400 line-clamp-3">
          {product.description}
        </p>
      )}

      {/* Reviews */}
      <ReviewDialog productId={product.id} productName={product.name} />

      {/* Add to cart */}
      <Button
        size="sm"
        onClick={handleAdd}
        disabled={!product.in_stock || added}
        className={cn(
          'mt-4 rounded-full px-5',
          added
            ? 'bg-amber-600 text-white border-amber-600 hover:bg-amber-600'
            : 'border border-amber-600/50 bg-transparent text-amber-400 hover:bg-amber-600/20 hover:border-amber-500 hover:text-amber-300',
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
