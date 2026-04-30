'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'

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

/**
 * Priority: real image_url → Unsplash category placeholder → emoji fallback.
 * Must be placed inside a relative-positioned container with defined dimensions.
 */
export function ProductImage({
  imageUrl,
  category,
  alt,
  sizes = '80px',
}: {
  imageUrl: string | null | undefined
  category: string
  alt: string
  sizes?: string
}) {
  const src = imageUrl || CATEGORY_PLACEHOLDER[category]
  const [imgError, setImgError] = useState(false)

  // Reset on source change so a newly-uploaded image is shown immediately
  useEffect(() => { setImgError(false) }, [src])

  if (src && !imgError) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        className="object-cover"
        sizes={sizes}
        onError={() => setImgError(true)}
      />
    )
  }

  return (
    <span className="flex h-full w-full items-center justify-center text-3xl select-none">
      {CATEGORY_EMOJI[category] ?? '🍰'}
    </span>
  )
}
