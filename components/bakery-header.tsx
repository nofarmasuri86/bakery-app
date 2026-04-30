'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Heart, LogIn, LogOut, Package, Settings, ShoppingBasket } from 'lucide-react'
import { toast } from 'sonner'
import { useCart } from './cart-provider'
import { useAuth } from './auth-provider'
import { getBrowserClient } from '@/lib/supabase/browser'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export function BakeryHeader() {
  const { count } = useCart()
  const { user, isAdmin, loading } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const isHome = pathname === '/'

  async function handleLogout() {
    await getBrowserClient().auth.signOut()
    toast.success('התנתקת בהצלחה')
    router.push('/')
    router.refresh()
  }

  const ghostCls = cn(
    'gap-1.5',
    isHome && 'text-neutral-300 hover:bg-white/10 hover:text-white',
  )

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b backdrop-blur transition-colors duration-300 supports-[backdrop-filter]:backdrop-blur',
        isHome
          ? 'border-white/10 bg-neutral-900/95 text-white'
          : 'border-border bg-background/95',
      )}
    >
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-3 transition-opacity hover:opacity-80">
          <span className="text-3xl">🥐</span>
          <div>
            <p className={cn('text-base font-bold leading-none', isHome ? 'text-white' : '')}>
              לחם של אמא
            </p>
            <p className={cn('text-xs', isHome ? 'text-neutral-400' : 'text-muted-foreground')}>
              טרי מהתנור אליך
            </p>
          </div>
        </Link>

        <nav className="flex items-center gap-1">
          {/* Auth-dependent — hidden while loading to prevent flash */}
          {!loading && (
            user ? (
              <>
                {/* Admin button — only for users with admin role */}
                {isAdmin && (
                  <Link href="/admin">
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(ghostCls, pathname === '/admin' && !isHome && 'bg-muted')}
                    >
                      <Settings className="h-4 w-4" />
                      ניהול
                    </Button>
                  </Link>
                )}
                <Link href="/profile/favorites">
                  <Button variant="ghost" size="sm" className={ghostCls}>
                    <Heart className="h-4 w-4" />
                    מועדפים
                  </Button>
                </Link>
                <Button variant="ghost" size="sm" className={ghostCls} onClick={handleLogout}>
                  <LogOut className="h-4 w-4" />
                  יציאה
                </Button>
              </>
            ) : (
              <Link href="/auth">
                <Button variant="ghost" size="sm" className={ghostCls}>
                  <LogIn className="h-4 w-4" />
                  התחבר
                </Button>
              </Link>
            )
          )}

          {/* My orders — always visible */}
          <Link href="/orders">
            <Button variant="ghost" size="sm" className={ghostCls}>
              <Package className="h-4 w-4" />
              ההזמנות שלי
            </Button>
          </Link>

          {/* Cart */}
          <Link href="/cart">
            <Button
              variant="outline"
              size="sm"
              className={cn(
                'relative gap-2',
                isHome && 'border-white/25 text-white hover:bg-white/10 hover:text-white',
              )}
            >
              <ShoppingBasket className="h-4 w-4" />
              הסל שלי
              {count > 0 && (
                <Badge
                  className={cn(
                    'absolute -top-2 -left-2 h-5 w-5 justify-center rounded-full p-0 text-xs',
                    isHome && 'bg-amber-500 text-white',
                  )}
                >
                  {count}
                </Badge>
              )}
            </Button>
          </Link>
        </nav>
      </div>
    </header>
  )
}
