import { getOrders, getProducts } from '@/lib/supabase/queries'
import { requireAdmin } from '@/lib/supabase/auth'
import { OrdersManager } from './_components/orders-manager'
import { ProductsManager } from './_components/products-manager'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Package, ShoppingBag } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  await requireAdmin()

  const [orders, products] = await Promise.all([getOrders(), getProducts()])

  const pendingCount = orders.filter(o => o.status === 'pending').length
  const unpaidCount  = orders.filter(o => !o.paid && o.status !== 'cancelled').length
  const totalRevenue = orders
    .filter(o => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total_price, 0)
  const outOfStock = products.filter(p => !p.in_stock).length

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">פאנל ניהול — לחם של אמא</h1>
        <p className="text-muted-foreground mt-1">שלום רונית, הנה מה שמחכה לך היום</p>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">ממתינות לטיפול</p>
            <p className="text-3xl font-bold text-yellow-600">{pendingCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">טרם שולמו</p>
            <p className="text-3xl font-bold text-red-500">{unpaidCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">סה״כ הכנסות</p>
            <p className="text-3xl font-bold">{totalRevenue.toFixed(0)}₪</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">מוצרים שאזלו</p>
            <p className="text-3xl font-bold text-muted-foreground">{outOfStock}</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="orders" dir="rtl">
        <TabsList className="mb-6 h-11 w-full sm:w-auto">
          <TabsTrigger value="orders" className="flex-1 sm:flex-none gap-2 text-sm px-6">
            <ShoppingBag className="h-4 w-4" />
            הזמנות
            {pendingCount > 0 && (
              <Badge className="h-5 px-1.5 text-xs">{pendingCount}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="products" className="flex-1 sm:flex-none gap-2 text-sm px-6">
            <Package className="h-4 w-4" />
            מוצרים
            {outOfStock > 0 && (
              <Badge variant="secondary" className="h-5 px-1.5 text-xs">{outOfStock} אזלו</Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="orders">
          <div className="mb-3">
            <h2 className="text-lg font-semibold">ניהול הזמנות</h2>
            <p className="text-sm text-muted-foreground">שינוי סטטוס, סימון תשלום, חיפוש וסינון</p>
          </div>
          <OrdersManager initialOrders={orders} />
        </TabsContent>

        <TabsContent value="products">
          <div className="mb-3">
            <h2 className="text-lg font-semibold">ניהול מוצרים</h2>
            <p className="text-sm text-muted-foreground">הוספה, עריכה, מחיקה, סימון זמינות, העלאת תמונה</p>
          </div>
          <ProductsManager initialProducts={products} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
