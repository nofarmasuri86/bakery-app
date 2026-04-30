'use client'

import { useState } from 'react'
import { MenuProductCard } from './menu-product-card'
import { cn } from '@/lib/utils'
import type { Product } from '@/lib/types'

const CATEGORIES = [
  { id: 'all',          label: 'הכל',           emoji: '✨' },
  { id: 'לחמים וחלות', label: 'לחמים וחלות',  emoji: '🍞' },
  { id: 'מאפים',       label: 'מאפים',          emoji: '🥐' },
  { id: 'עוגות ראווה', label: 'עוגות ראווה',  emoji: '🎂' },
]

export function CategoryTabs({
  products,
  favoritedIds,
}: {
  products: Product[]
  favoritedIds: string[]
}) {
  const [active, setActive] = useState('all')
  const favSet = new Set(favoritedIds)

  const filtered =
    active === 'all' ? products : products.filter(p => p.category === active)

  return (
    <>
      {/* ── Category Tabs ── */}
      <nav
        className="mb-10 flex flex-wrap items-center justify-center gap-2"
        dir="rtl"
        aria-label="קטגוריות"
      >
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActive(cat.id)}
            aria-pressed={active === cat.id}
            className={cn(
              'flex items-center gap-1.5 rounded-full border px-5 py-2 text-sm font-medium transition-all duration-200',
              active === cat.id
                ? 'border-amber-500 bg-amber-600 text-white shadow-[0_0_20px_rgba(217,119,6,0.35)]'
                : 'border-amber-600/25 bg-transparent text-amber-400/65 hover:border-amber-500/55 hover:text-amber-300',
            )}
          >
            <span aria-hidden>{cat.emoji}</span>
            {cat.label}
          </button>
        ))}
      </nav>

      {/* ── Thin divider ── */}
      <div className="mx-auto mb-10 h-px w-24 bg-gradient-to-r from-transparent via-amber-600/40 to-transparent" />

      {/* ── Product Grid ── */}
      {filtered.length === 0 ? (
        <p className="py-20 text-center text-neutral-500">אין מוצרים בקטגוריה זו</p>
      ) : (
        <div
          key={active}
          className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filtered.map((product, i) => (
            <div key={product.id}>
              <MenuProductCard
                product={product}
                initialFavorited={favSet.has(product.id)}
              />
              {i < filtered.length - 1 && (
                <div className="mx-auto h-px w-16 bg-white/5 sm:hidden" />
              )}
            </div>
          ))}
        </div>
      )}
    </>
  )
}
