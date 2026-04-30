'use client'

import { useState } from 'react'
import { Check, ShoppingBasket } from 'lucide-react'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useCart } from './cart-provider'
import type { Product } from '@/lib/types'

const CATEGORY_EMOJI: Record<string, string> = {
  'לחמים': '🍞',
  'עוגות': '🎂',
  'מאפים': '🥐',
  'עוגיות': '🍪',
}

const CATEGORY_BG: Record<string, string> = {
  'לחמים': 'from-amber-100 to-orange-50',
  'עוגות': 'from-pink-100 to-rose-50',
  'מאפים': 'from-yellow-100 to-amber-50',
  'עוגיות': 'from-orange-100 to-yellow-50',
}

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)

  function handleAdd() {
    addItem(product)
    setAdded(true)
    setTimeout(() => setAdded(false), 1400)
  }

  const emoji = CATEGORY_EMOJI[product.category] ?? '🍰'
  const bg = CATEGORY_BG[product.category] ?? 'from-muted to-muted/50'

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5">
      <div className={`flex h-40 items-center justify-center bg-gradient-to-br ${bg} text-6xl select-none`}>
        {emoji}
      </div>
      <CardContent className="flex flex-grow flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold leading-snug">{product.name}</h3>
          <Badge variant="secondary" className="shrink-0 text-xs">{product.category}</Badge>
        </div>
        {product.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
        )}
      </CardContent>
      <CardFooter className="flex items-center justify-between border-t bg-muted/20 px-4 py-3">
        <span className="text-xl font-bold">{product.price.toFixed(0)}₪</span>
        <Button
          size="sm"
          onClick={handleAdd}
          disabled={!product.in_stock || added}
          className="gap-1.5 transition-all"
        >
          {added
            ? <><Check className="h-3.5 w-3.5" /> נוסף!</>
            : <><ShoppingBasket className="h-3.5 w-3.5" /> {product.in_stock ? 'הוסף לסל' : 'אזל המלאי'}</>
          }
        </Button>
      </CardFooter>
    </Card>
  )
}
