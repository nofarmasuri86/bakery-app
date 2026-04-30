'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Heart, LogIn, LogOut, Menu, Package, Settings, ShoppingBasket, X } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { useCart } from './cart-provider'
import { useAuth } from './auth-provider'
import { getBrowserClient } from '@/lib/supabase/browser'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

export function BakeryHeader() {
  const { count } = useCart()
  const { user, isAdmin, loading } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const isHome = pathname === '/'
  const [menuOpen, setMenuOpen] = useState(false)

  async function handleLogout() {
    await getBrowserClient().auth.signOut()
    toast.success('התנתקת בהצלחה')
    setMenuOpen(false)
    router.push('/')
    router.refresh()
  }

  const ghostCls = cn(
    'gap-1.5',
    isHome && 'text-neutral-300 hover:bg-white/10 hover:text-white',
  )

  function activeCls(href: string) {
    const active = pathname === href
    return cn(
      ghostCls,
      active && !isHome && 'bg-muted font-semibold',
      active && isHome && 'text-white',
    )
  }

  // Shared nav links — used in both desktop and mobile menu
  function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
    const linkCls = (href: string) => cn(
      'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted',
      pathname === href && 'bg-muted text-foreground',
      pathname !== href && 'text-muted-foreground',
    )
    return (
      <>
        {!loading && (
          user ? (
            <>
              {isAdmin && (
                <Link href="/admin" onClick={onNavigate} className={linkCls('/admin')}>
                  <Settings className="h-4 w-4" />
                  ניהול
                </Link>
              )}
              <Link href="/profile/favorites" onClick={onNavigate} className={linkCls('/profile/favorites')}>
                <Heart className="h-4 w-4" />
                מועדפים
              </Link>
              <button onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted">
                <LogOut className="h-4 w-4" />
                יציאה
              </button>
            </>
          ) : (
            <Link href="/auth" onClick={onNavigate} className={linkCls('/auth')}>
              <LogIn className="h-4 w-4" />
              התחבר
            </Link>
          )
        )}
        <Link href="/orders" onClick={onNavigate} className={linkCls('/orders')}>
          <Package className="h-4 w-4" />
          ההזמנות שלי
        </Link>
      </>
    )
  }

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b backdrop-blur transition-colors duration-300',
        isHome
          ? 'border-white/10 bg-neutral-900/95 text-white'
          : 'border-border bg-background/95',
      )}
    >
      <div className="container mx-auto flex h-16 items-center justify-between px-4">

        {/* Logo */}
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

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {!loading && (
            user ? (
              <>
                {isAdmin && (
                  <Link href="/admin">
                    <Button variant="ghost" size="sm" className={activeCls('/admin')}>
                      <Settings className="h-4 w-4" />
                      ניהול
                    </Button>
                  </Link>
                )}
                <Link href="/profile/favorites">
                  <Button variant="ghost" size="sm" className={activeCls('/profile/favorites')}>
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
                <Button variant="ghost" size="sm" className={activeCls('/auth')}>
                  <LogIn className="h-4 w-4" />
                  התחבר
                </Button>
              </Link>
            )
          )}

          <Link href="/orders">
            <Button variant="ghost" size="sm" className={activeCls('/orders')}>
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
                pathname === '/cart' && !isHome && 'bg-muted',
              )}
            >
              <ShoppingBasket className="h-4 w-4" />
              הסל
              {count > 0 && (
                <Badge
                  className={cn(
                    'absolute -top-2 -left-2 h-5 w-5 justify-center rounded-full p-0 text-xs',
                    isHome ? 'bg-amber-500 text-white' : '',
                  )}
                >
                  {count}
                </Badge>
              )}
            </Button>
          </Link>
        </nav>

        {/* Mobile: cart + hamburger */}
        <div className="flex md:hidden items-center gap-2">
          <Link href="/cart">
            <Button
              variant="outline"
              size="sm"
              className={cn(
                'relative gap-1.5 px-3',
                isHome && 'border-white/25 text-white hover:bg-white/10 hover:text-white',
              )}
            >
              <ShoppingBasket className="h-4 w-4" />
              {count > 0 && (
                <Badge
                  className={cn(
                    'absolute -top-2 -left-2 h-5 w-5 justify-center rounded-full p-0 text-xs',
                    isHome ? 'bg-amber-500 text-white' : '',
                  )}
                >
                  {count}
                </Badge>
              )}
            </Button>
          </Link>

          <Button
            variant="ghost"
            size="icon"
            className={cn('h-9 w-9', isHome && 'text-white hover:bg-white/10')}
            onClick={() => setMenuOpen(true)}
            aria-label="פתח תפריט"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Mobile slide-in menu */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="right" className="w-72 p-0" dir="rtl">
          <SheetHeader className="flex flex-row items-center justify-between border-b px-4 py-3">
            <SheetTitle className="flex items-center gap-2 text-base">
              <span className="text-2xl">🥐</span>
              לחם של אמא
            </SheetTitle>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setMenuOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </SheetHeader>

          <nav className="flex flex-col gap-1 p-3">
            <NavLinks onNavigate={() => setMenuOpen(false)} />
            <Separator className="my-2" />
            <Link
              href="/cart"
              onClick={() => setMenuOpen(false)}
              className={cn(
                'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted',
                pathname === '/cart' ? 'bg-muted text-foreground' : 'text-muted-foreground',
              )}
            >
              <ShoppingBasket className="h-4 w-4" />
              סל הקניות
              {count > 0 && (
                <Badge className="mr-auto h-5 px-1.5 text-xs">{count}</Badge>
              )}
            </Link>
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  )
}
