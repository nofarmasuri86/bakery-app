import { Geist_Mono, Inter, Playfair_Display } from 'next/font/google'
import type { Metadata } from 'next'
import './globals.css'
import { ThemeProvider } from '@/components/theme-provider'
import { AuthProvider } from '@/components/auth-provider'
import { CartProvider } from '@/components/cart-provider'
import { BakeryHeader } from '@/components/bakery-header'
import { Toaster } from '@/components/ui/sonner'
import { cn } from '@/lib/utils'

const inter = Inter({ subsets: ['latin', 'latin-ext'], variable: '--font-sans' })
const fontMono = Geist_Mono({ subsets: ['latin'], variable: '--font-mono' })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' })

export const metadata: Metadata = {
  title: 'לחם של אמא',
  description: 'מאפייה בוטיק — לחמים ומאפים טריים',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="he"
      dir="rtl"
      suppressHydrationWarning
      className={cn('antialiased', fontMono.variable, inter.variable, playfair.variable, 'font-sans')}
    >
      <body>
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              <BakeryHeader />
              {children}
            </CartProvider>
          </AuthProvider>
          <Toaster richColors position="top-center" />
        </ThemeProvider>
      </body>
    </html>
  )
}
