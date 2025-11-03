"use client"
import { Button } from "@/components/ui/button"
import Link from "next/link"

interface CartItem {
  productId: string
  name: string
  price: number
  qty: number
}

export function CartSidebar({ items = [], onClose }: { items: CartItem[]; onClose: () => void }) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0)
  const tax = Math.round(subtotal * 0.1 * 100) / 100
  const deliveryFee = subtotal > 0 ? 5 : 0
  const total = subtotal + tax + deliveryFee

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 z-40" onClick={onClose} />
      <div className="fixed right-0 top-0 h-screen w-96 bg-background border-l-4 border-foreground shadow-xl z-50 flex flex-col">
        <div className="p-6 border-b-3 border-foreground">
          <h2 className="text-3xl font-black text-foreground mb-2">Your Cart</h2>
          <button onClick={onClose} className="text-2xl font-bold text-foreground hover:opacity-60">
            X
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <p className="text-center text-foreground text-opacity-60 py-8">Cart is empty</p>
          ) : (
            items.map((item) => (
              <div key={item.productId} className="flex justify-between items-center border-b-2 border-foreground pb-4">
                <div>
                  <p className="font-bold text-foreground">{item.name}</p>
                  <p className="text-sm text-foreground text-opacity-60">x{item.qty}</p>
                </div>
                <p className="font-bold text-foreground">${(item.price * item.qty).toFixed(2)}</p>
              </div>
            ))
          )}
        </div>

        <div className="border-t-3 border-foreground p-6 space-y-3">
          <div className="flex justify-between font-bold text-foreground">
            <span>Subtotal:</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold text-foreground">
            <span>Tax (10%):</span>
            <span>${tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold text-foreground">
            <span>Delivery:</span>
            <span>${deliveryFee.toFixed(2)}</span>
          </div>
          <div className="border-t-2 border-foreground pt-3 flex justify-between text-xl font-black text-foreground">
            <span>Total:</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <Link href="/checkout" onClick={onClose}>
            <Button className="w-full bg-foreground text-background font-bold rounded-full py-6 hover:opacity-80">
              Proceed to Checkout
            </Button>
          </Link>
        </div>
      </div>
    </>
  )
}
