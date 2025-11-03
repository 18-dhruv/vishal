"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ShoppingCart } from "lucide-react"
import { getCart } from "@/lib/cart"

interface Auth {
  userId: string
  email: string
  role: string
}

export function Navbar() {
  const [auth, setAuth] = useState<Auth | null>(null)
  const [loading, setLoading] = useState(true)
  const [cartCount, setCartCount] = useState(0)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth/me", { method: "GET" })
        if (res.ok) {
          const data = await res.json()
          setAuth(data.user)
        }
      } catch {
        setAuth(null)
      } finally {
        setLoading(false)
      }
    }

    checkAuth()

    const cart = getCart()
    setCartCount(cart.items.length)
  }, [])

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    window.location.href = "/auth/login"
  }

  return (
    <nav className="bg-background border-b-3 border-foreground px-8 py-5 flex items-center justify-between">
      <Link href="/" className="text-3xl font-black tracking-tight text-foreground">
        EatNGo
      </Link>

      <div className="flex gap-8 items-center text-foreground font-bold">
        <Link href="/" className="hover:opacity-70 transition">
          Home
        </Link>
        <Link href="/menu" className="hover:opacity-70 transition">
          Menu
        </Link>
        <Link href="#" className="hover:opacity-70 transition">
          About
        </Link>
      </div>

      <div className="flex gap-3 items-center">
        {!loading && (
          <>
            {auth ? (
              <>
                <Link href="/cart">
                  <Button variant="ghost" className="text-foreground font-bold relative">
                    <ShoppingCart className="w-5 h-5" />
                    Cart
                    {cartCount > 0 && (
                      <span className="absolute -top-2 -right-1 bg-foreground text-background text-xs font-black w-5 h-5 rounded-full flex items-center justify-center">
                        {cartCount}
                      </span>
                    )}
                  </Button>
                </Link>
                <Link href="/profile">
                  <Button variant="ghost" className="text-foreground font-bold">
                    Profile
                  </Button>
                </Link>
                {auth.role === "admin" && (
                  <Link href="/admin">
                    <Button variant="ghost" className="text-foreground font-bold">
                      Admin
                    </Button>
                  </Link>
                )}
                <Button
                  onClick={handleLogout}
                  className="border-2 border-foreground bg-transparent text-foreground hover:bg-foreground hover:text-background font-bold rounded-full px-6"
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link href="/auth/login">
                  <Button variant="ghost" className="text-foreground font-bold">
                    Login
                  </Button>
                </Link>
                <Link href="/auth/signup">
                  <Button className="border-2 border-foreground bg-foreground text-background hover:bg-background hover:text-foreground font-bold rounded-full px-6">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </>
        )}
      </div>
    </nav>
  )
}
