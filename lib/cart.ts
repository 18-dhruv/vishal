export interface CartItem {
  productId: string
  name: string
  price: number
  qty: number
}

export interface Cart {
  items: CartItem[]
}

const CART_KEY = "food_app_cart"

export function getCart(): Cart {
  if (typeof window === "undefined") return { items: [] }
  const stored = localStorage.getItem(CART_KEY)
  return stored ? JSON.parse(stored) : { items: [] }
}

export function saveCart(cart: Cart): void {
  if (typeof window === "undefined") return
  localStorage.setItem(CART_KEY, JSON.stringify(cart))
}

export function addToCart(item: CartItem): void {
  const cart = getCart()
  const existing = cart.items.find((i) => i.productId === item.productId)

  if (existing) {
    existing.qty += item.qty
  } else {
    cart.items.push(item)
  }

  saveCart(cart)
}

export function removeFromCart(productId: string): void {
  const cart = getCart()
  cart.items = cart.items.filter((i) => i.productId !== productId)
  saveCart(cart)
}

export function updateCartItem(productId: string, qty: number): void {
  const cart = getCart()
  const item = cart.items.find((i) => i.productId === productId)
  if (item) {
    item.qty = qty
    if (item.qty <= 0) {
      removeFromCart(productId)
    } else {
      saveCart(cart)
    }
  }
}

export function clearCart(): void {
  saveCart({ items: [] })
}

export function getCartTotal(items: CartItem[]): { subtotal: number; tax: number; deliveryFee: number; total: number } {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0)
  const tax = Math.round(subtotal * 0.09)
  const deliveryFee = items.length > 0 ? 50 : 0
  const total = subtotal + tax + deliveryFee
  return { subtotal, tax, deliveryFee, total }
}
