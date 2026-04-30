import { getOrders, getProducts } from '@/lib/supabase/queries'
import { requireAdmin } from '@/lib/supabase/auth'
import { OrdersManager } from './_components/orders-manager'
import { ProductsManager } from './_components/products-manager'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  await requireAdmin()

  const [orders, products] = await Promise.all([getOrders(), getProducts()])

  const pendingCount = orders.filter(o => o.status === 'pending').length
  const todayRevenue = orders
    .filter(o => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total_price, 0)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">פאנל ניהול — לחם של אמא</h1>
        <p className="text-muted-foreground">שלום רונית, הנה מה שמחכה לך היום</p>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">הזמנות ממתינות</p>
            <p className="text-3xl font-bold text-primary">{pendingCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">סה״כ הזמנות</p>
            <p className="text-3xl font-bold">{orders.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">סה״כ הכנסות</p>
            <p className="text-3xl font-bold">{todayRevenue.toFixed(0)}₪</p>
          </CardContent>
        </Card>
      </div>

      {/* Orders */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold">
          הזמנות
          {pendingCount > 0 && (
            <Badge className="mr-2 text-xs">{pendingCount} ממתינות</Badge>
          )}
        </h2>
        <OrdersManager initialOrders={orders} />
      </section>

      {/* Products */}
      <section>
        <h2 className="mb-4 text-xl font-semibold">מוצרים ({products.length})</h2>
        <ProductsManager initialProducts={products} />
      </section>
    </div>
  )
}
