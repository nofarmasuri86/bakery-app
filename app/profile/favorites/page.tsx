import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { MenuProductCard } from '@/components/menu-product-card'
import type { Product } from '@/lib/types'

export const dynamic = 'force-dynamic'

const PLAYFAIR = 'var(--font-playfair, Georgia, serif)'

export default async function FavoritesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth')

  const { data } = await supabase
    .from('favorites')
    .select('product:products(*)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const favorites = (data ?? []).flatMap(f =>
    f.product ? [f.product as unknown as Product] : [],
  )

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#1a1714]">
      <div className="container mx-auto px-4 py-12">

        {/* Title */}
        <div className="mb-12 text-center">
          <div className="mx-auto mb-5 flex items-center justify-center gap-4">
            <div className="h-px w-16 bg-gradient-to-l from-amber-500/60 to-transparent" />
            <span className="text-lg text-amber-500/70">✦</span>
            <div className="h-px w-16 bg-gradient-to-r from-amber-500/60 to-transparent" />
          </div>
          <h1
            className="text-5xl font-bold text-white"
            style={{ fontFamily: PLAYFAIR }}
          >
            המועדפים שלי
          </h1>
          <p className="mt-3 text-sm tracking-widest text-amber-400/80 uppercase">
            {favorites.length > 0 ? `${favorites.length} לחמים שאהבת` : 'הלחמים שאהבת'}
          </p>
          <div className="mx-auto mt-5 flex items-center justify-center gap-4">
            <div className="h-px w-16 bg-gradient-to-l from-amber-500/60 to-transparent" />
            <span className="text-lg text-amber-500/70">✦</span>
            <div className="h-px w-16 bg-gradient-to-r from-amber-500/60 to-transparent" />
          </div>
        </div>

        {favorites.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <span className="text-7xl opacity-40">🤍</span>
            <p className="text-neutral-400">עדיין לא הוספת מועדפים.</p>
            <a href="/" className="text-amber-400 underline hover:text-amber-300">
              חזרי לתפריט
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {favorites.map(product => (
              <MenuProductCard key={product.id} product={product} initialFavorited={true} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
