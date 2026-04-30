'use client'

import { useState } from 'react'
import { Heart } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { getBrowserClient } from '@/lib/supabase/browser'
import { useAuth } from './auth-provider'
import { cn } from '@/lib/utils'

interface Props {
  productId: string
  initialFavorited?: boolean
}

export function HeartButton({ productId, initialFavorited = false }: Props) {
  const { user } = useAuth()
  const router = useRouter()
  const [favorited, setFavorited] = useState(initialFavorited)
  const [busy, setBusy] = useState(false)

  async function toggle(e: React.MouseEvent) {
    e.stopPropagation()
    if (!user) {
      router.push('/auth')
      return
    }
    if (busy) return
    setBusy(true)
    const supabase = getBrowserClient()
    if (favorited) {
      await supabase.from('favorites').delete()
        .eq('user_id', user.id).eq('product_id', productId)
      setFavorited(false)
    } else {
      await supabase.from('favorites').insert({ user_id: user.id, product_id: productId })
      setFavorited(true)
    }
    setBusy(false)
  }

  return (
    <button
      onClick={toggle}
      disabled={busy}
      aria-label={favorited ? 'הסר ממועדפים' : 'הוסף למועדפים'}
      className={cn(
        'flex h-8 w-8 items-center justify-center rounded-full transition-all',
        'bg-black/40 backdrop-blur-sm hover:bg-black/60',
        busy && 'opacity-50',
      )}
    >
      <Heart
        className={cn(
          'h-4 w-4 transition-all duration-200',
          favorited ? 'fill-red-500 text-red-500 scale-110' : 'text-white',
        )}
      />
    </button>
  )
}
