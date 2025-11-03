"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { getCart, removeFromCart, updateCartItem, clearCart } from "@/lib/cart"
import { Trash2 } from "lucide-react"

interface CartItem {
  productId: string
  name: string
  price: number
  qty: number
}

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([])
  const [address, setAddress] = useState("")
  const [phone, setPhone] = useState("")
  const [loading, setLoading] = useState(true)
  const [placing, setPlacing] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  useEffect(() => {
    const cartData = getCart()
    setCart(cartData.items)
    setLoading(false)
  }, [])

  const handleUpdateQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      handleRemove(productId)
      return
    }
    updateCartItem(productId, qty)
    const cartData = getCart()
    setCart(cartData.items)
  }

  const handleRemove = (productId: string) => {
    removeFromCart(productId)
    const cartData = getCart()
    setCart(cartData.items)
  }

  const handleCheckout = async () => {
    if (!address || !phone) {
      setError("Please enter address and phone")
      return
    }

    setPlacing(true)
    setError("")

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((item) => ({
            productId: item.productId,
            name: item.name,
            qty: item.qty,
            unitPrice: item.price,
          })),
          address,
          phone,
          paymentMethod: "cod",
        }),
      })

      if (res.ok) {
        const data = await res.json()
        clearCart()
        router.push(`/order/${data.order.id}`)
      } else {
        const data = await res.json()
        setError(data.error || "Checkout failed")
      }
    } catch (err) {
      setError("An error occurred during checkout")
    } finally {
      setPlacing(false)
    }
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0)
  const tax = Math.round(subtotal * 0.1 * 100) / 100
  const deliveryFee = subtotal > 0 ? 5 : 0
  const total = subtotal + tax + deliveryFee

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="text-center py-12 text-2xl font-bold">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-8 py-12">
        <h1 className="text-6xl font-black mb-12 text-foreground">Your Cart</h1>

        {cart.length === 0 ? (
          <Card className="border-3 border-foreground">
            <CardContent className="py-16 text-center">
              <p className="text-2xl font-bold text-foreground mb-6">Your cart is empty</p>
              <Link href="/menu">
                <Button className="border-2 border-foreground bg-foreground text-background hover:bg-background hover:text-foreground font-bold text-lg px-8 py-6 rounded-full">
                  Continue Shopping
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cart.map((item, index) => (
                <Card key={`${item.productId}-${index}`} className="border-3 border-foreground">
                  <CardContent className="p-6 flex justify-between items-center gap-6">
                    <div className="flex-1">
                      <h3 className="font-black text-xl text-foreground mb-2">{item.name}</h3>
                      <p className="text-foreground text-opacity-70 font-bold">${item.price.toFixed(2)} each</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 bg-yellow-100 rounded-full border-2 border-foreground p-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleUpdateQty(item.productId, item.qty - 1)}
                          className="font-black text-lg"
                        >
                          −
                        </Button>
                        <span className="w-8 text-center font-bold">{item.qty}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleUpdateQty(item.productId, item.qty + 1)}
                          className="font-black text-lg"
                        >
                          +
                        </Button>
                      </div>
                      <p className="font-black text-lg text-foreground min-w-24 text-right">
                        ${(item.price * item.qty).toFixed(2)}
                      </p>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleRemove(item.productId)}
                        className="font-bold"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Bill Summary */}
            <div className="lg:col-span-1">
              <Card className="border-3 border-foreground sticky top-4">
                <CardHeader className="border-b-3 border-foreground bg-yellow-100">
                  <CardTitle className="text-3xl font-black text-foreground">Bill</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                  {/* Bill Items */}
                  <div className="space-y-3 pb-4 border-b-2 border-foreground">
                    {cart.map((item, index) => (
                      <div
                        key={`${item.productId}-summary-${index}`}
                        className="flex justify-between font-bold text-foreground"
                      >
                        <span>
                          {item.name} x{item.qty}
                        </span>
                        <span>${(item.price * item.qty).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  {/* Bill Breakdown */}
                  <div className="space-y-3 pb-4 border-b-2 border-foreground">
                    <div className="flex justify-between font-bold text-foreground">
                      <span>Subtotal</span>
                      <span>${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-foreground">
                      <span>Tax (10%)</span>
                      <span>${tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-foreground">
                      <span>Delivery Fee</span>
                      <span>${deliveryFee.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="bg-pink-100 p-4 rounded-full border-2 border-foreground">
                    <div className="flex justify-between text-2xl font-black text-foreground">
                      <span>Total</span>
                      <span>${total.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Checkout Form */}
                  <div className="space-y-4 pt-4">
                    <div>
                      <label className="text-sm font-bold text-foreground block mb-2">Delivery Address</label>
                      <Input
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Enter your address"
                        className="border-2 border-foreground rounded-full px-4 py-2 font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-bold text-foreground block mb-2">Phone Number</label>
                      <Input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Enter phone number"
                        className="border-2 border-foreground rounded-full px-4 py-2 font-bold"
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="p-3 bg-red-100 text-red-700 rounded-lg font-bold text-sm border-2 border-red-500">
                      {error}
                    </div>
                  )}

                  <Button
                    size="lg"
                    className="w-full bg-foreground text-background hover:bg-background hover:text-foreground font-black text-lg border-2 border-foreground rounded-full py-6"
                    onClick={handleCheckout}
                    disabled={placing}
                  >
                    {placing ? "Processing..." : "Place Order"}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
