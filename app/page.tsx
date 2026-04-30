import { getProducts } from '@/lib/supabase/queries'
import { createClient } from '@/lib/supabase/server'
import { CategoryTabs } from '@/components/category-tabs'

export const dynamic = 'force-dynamic'

const PLAYFAIR = 'var(--font-playfair, Georgia, serif)'

export default async function Page() {
  const products = await getProducts()

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let favoritedIds: string[] = []
  if (user) {
    const { data } = await supabase
      .from('favorites')
      .select('product_id')
      .eq('user_id', user.id)
    if (data) favoritedIds = data.map((f: { product_id: string }) => f.product_id)
  }

  return (
    <div>
      {/* ───── HERO — bread photo simulation ───── */}
      <section
        className="relative overflow-hidden"
        style={{ height: '44vh', minHeight: '300px' }}
      >
        {/* Warm amber gradient base */}
        <div className="absolute inset-0 bg-gradient-to-b from-amber-900 via-amber-800 to-neutral-900" />

        {/* Background bread emojis — blurred, layered to simulate a photo */}
        <div className="absolute inset-0 overflow-hidden select-none" aria-hidden>
          <span className="absolute -top-4 -left-6 text-[200px] opacity-50 blur-[3px]">🍞</span>
          <span className="absolute top-2 left-[28%] text-[130px] opacity-35 blur-[2px]">🥖</span>
          <span className="absolute -top-6 right-4 text-[170px] opacity-45 blur-[2px]">🍞</span>
          <span className="absolute top-6 right-[22%] text-[110px] opacity-30 blur-[1px]">🫓</span>
          <span className="absolute top-10 left-[52%] text-[90px] opacity-25">🥐</span>
          <span className="absolute top-0 left-[12%] text-[85px] opacity-20 blur-[1px]">🥖</span>
        </div>

        {/* Fade to dark at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-36 bg-gradient-to-t from-[#1a1714] to-transparent" />
      </section>

      {/* ───── DARK MENU SECTION ───── */}
      <section className="bg-[#1a1714] pb-24">
        <div className="container mx-auto px-4">

          {/* ── Menu Title ── */}
          <div className="py-14 text-center">
            {/* Top ornamental line */}
            <div className="mx-auto mb-5 flex items-center justify-center gap-4">
              <div className="h-px w-20 bg-gradient-to-l from-amber-500/60 to-transparent" />
              <span className="text-lg text-amber-500/70">✦</span>
              <div className="h-px w-20 bg-gradient-to-r from-amber-500/60 to-transparent" />
            </div>

            {/* Main title */}
            <h2
              className="text-6xl font-bold tracking-[0.15em] text-white sm:text-7xl"
              style={{ fontFamily: PLAYFAIR }}
            >
              Menu
            </h2>

            {/* Subtitle */}
            <p className="mt-3 text-sm tracking-widest text-amber-400/80 uppercase">
              לחם של אמא · טרי מהתנור
            </p>

            {/* Bottom ornamental line */}
            <div className="mx-auto mt-5 flex items-center justify-center gap-4">
              <div className="h-px w-20 bg-gradient-to-l from-amber-500/60 to-transparent" />
              <span className="text-lg text-amber-500/70">✦</span>
              <div className="h-px w-20 bg-gradient-to-r from-amber-500/60 to-transparent" />
            </div>
          </div>

          {/* ── Category Tabs + Product Grid ── */}
          {products.length === 0 ? (
            <p className="py-20 text-center text-neutral-500">אין מוצרים זמינים כרגע</p>
          ) : (
            <CategoryTabs products={products} favoritedIds={favoritedIds} />
          )}
        </div>

        {/* Footer */}
        <div className="mt-16 border-t border-white/5 pt-8 text-center text-xs text-neutral-600">
          © לחם של אמא · כל הזכויות שמורות
        </div>
      </section>
    </div>
  )
}
