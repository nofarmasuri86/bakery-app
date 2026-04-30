export type Product = {
  id: string
  name: string
  description: string | null
  price: number
  category: string
  image_url: string | null
  in_stock: boolean
  created_at: string
}

export type CartItem = {
  product: Product
  quantity: number
}

export type OrderStatus = 'pending' | 'confirmed' | 'ready' | 'delivered' | 'cancelled'

export type Order = {
  id: string
  user_id: string | null
  customer_name: string
  customer_phone: string
  customer_email: string | null
  status: OrderStatus
  total_price: number
  paid: boolean
  notes: string | null
  pickup_date: string | null
  created_at: string
  order_items?: OrderItem[]
}

export type OrderItem = {
  id: string
  order_id: string
  product_id: string | null
  product_name: string
  quantity: number
  unit_price: number
}
