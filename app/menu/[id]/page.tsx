"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { addToCart } from "@/lib/cart"

interface Product {
  id: string
  name: string
  description: string
  price: number
  category: string
  imageUrl: string
}

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [product, setProduct] = useState<Product | null>(null)
  const [qty, setQty] = useState(1)
  const [loading, setLoading] = useState(true)
  const [added, setAdded] = useState(false)
  const router = useRouter()
  const [resolvedParams, setResolvedParams] = useState<{ id: string } | null>(null)

  useEffect(() => {
    params.then(setResolvedParams)
  }, [params])

  useEffect(() => {
    if (resolvedParams?.id) {
      fetchProduct(resolvedParams.id)
    }
  }, [resolvedParams?.id])

  const fetchProduct = async (id: string) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/products/${id}`)
      const data = await res.json()
      setProduct(data.product)
    } catch (error) {
      console.error("Error fetching product:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = () => {
    if (product) {
      addToCart({
        productId: product.id,
        name: product.name,
        price: product.price,
        qty,
      })
      setAdded(true)
      setTimeout(() => setAdded(false), 2000)
    }
  }

  if (loading)
    return (
      <div className="min-h-screen">
        <Navbar /> <div className="text-center py-12">Loading...</div>
      </div>
    )
  if (!product)
    return (
      <div className="min-h-screen">
        <Navbar /> <div className="text-center py-12">Product not found</div>
      </div>
    )

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <Link href="/menu" className="text-primary hover:underline mb-4 inline-block">
          ← Back to Menu
        </Link>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl">
          <div>
            <img
              src={product.imageUrl || "/placeholder.svg"}
              alt={product.name}
              className="w-full h-96 object-cover rounded-lg"
            />
          </div>

          <div className="space-y-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">{product.name}</h1>
              <p className="text-lg text-muted-foreground mb-4">{product.category}</p>
              <p className="text-gray-600 mb-6">{product.description}</p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-3xl text-primary">₹{product.price}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Quantity</label>
                  <div className="flex items-center gap-4 mt-2">
                    <Button variant="outline" onClick={() => setQty(Math.max(1, qty - 1))}>
                      −
                    </Button>
                    <span className="text-xl font-semibold">{qty}</span>
                    <Button variant="outline" onClick={() => setQty(qty + 1)}>
                      +
                    </Button>
                  </div>
                </div>

                <Button size="lg" className="w-full" onClick={handleAddToCart}>
                  {added ? "✓ Added to Cart" : "Add to Cart"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
