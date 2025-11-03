"use client"

import { useState, useEffect } from "react"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { addToCart, getCart } from "@/lib/cart"
import { ShoppingCart } from "lucide-react"

interface Product {
  id: string
  name: string
  description: string
  price: number
  category: string
  imageUrl: string
}

interface Restaurant {
  id: string
  name: string
  description: string
}

const pastelColors = ["bg-yellow-100", "bg-pink-100", "bg-purple-100", "bg-blue-100", "bg-green-100", "bg-orange-100"]

export default function MenuPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<string[]>(["All"])
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [restaurantId, setRestaurantId] = useState<string>("")
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [cartItems, setCartItems] = useState<Set<string>>(new Set())

  useEffect(() => {
    fetchRestaurants()
  }, [])

  useEffect(() => {
    if (restaurantId) {
      fetchProducts()
    }
  }, [selectedCategory, search, restaurantId])

  useEffect(() => {
    const cart = getCart()
    setCartItems(new Set(cart.items.map((item) => item.productId)))
  }, [])

  const fetchRestaurants = async () => {
    try {
      const res = await fetch("/api/restaurants")
      const data = await res.json()
      setRestaurants(data.restaurants || [])
      if (data.restaurants?.length > 0) {
        setRestaurantId(data.restaurants[0].id)
      }
    } catch (error) {
      console.error("Error fetching restaurants:", error)
    }
  }

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (restaurantId) params.append("restaurantId", restaurantId)
      if (selectedCategory !== "All") params.append("category", selectedCategory)
      if (search) params.append("search", search)

      const res = await fetch(`/api/products?${params}`)
      if (!res.ok) throw new Error("Failed to fetch products")
      const data = await res.json()
      setProducts(data.products || [])

      const cats = ["All", ...new Set(data.products?.map((p: Product) => p.category))]
      setCategories(cats)
    } catch (error) {
      console.error("Error fetching products:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = (product: Product) => {
    addToCart(product)
    setCartItems(new Set([...cartItems, product.id]))
    setTimeout(() => {
      setCartItems((prev) => {
        const updated = new Set(prev)
        updated.delete(product.id)
        return updated
      })
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-8 py-12">
        <h1 className="text-6xl font-black mb-10 text-foreground">Menu</h1>

        {/* Restaurant Selector */}
        <div className="mb-10 flex gap-3 flex-wrap">
          {restaurants.map((restaurant) => (
            <Button
              key={restaurant.id}
              variant={restaurantId === restaurant.id ? "default" : "outline"}
              onClick={() => {
                setRestaurantId(restaurant.id)
                setSelectedCategory("All")
              }}
              className={`font-bold rounded-full border-2 text-lg px-6 py-3 ${
                restaurantId === restaurant.id
                  ? "bg-foreground text-background border-foreground"
                  : "bg-transparent text-foreground border-foreground hover:bg-foreground hover:text-background"
              }`}
            >
              {restaurant.name}
            </Button>
          ))}
        </div>

        {/* Search */}
        <div className="mb-10 space-y-6">
          <Input
            type="text"
            placeholder="Search menu items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-md border-2 border-foreground rounded-full px-6 py-3 text-lg font-bold"
          />

          {/* Category Filter */}
          <div className="flex flex-wrap gap-3">
            {categories.map((cat) => (
              <Button
                key={cat}
                variant={selectedCategory === cat ? "default" : "outline"}
                onClick={() => setSelectedCategory(cat)}
                className={`font-bold rounded-full border-2 ${
                  selectedCategory === cat
                    ? "bg-foreground text-background border-foreground"
                    : "bg-transparent text-foreground border-foreground hover:bg-foreground hover:text-background"
                }`}
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-2xl font-bold">Loading...</div>
        ) : (
          /* Product grid with circular pastel backgrounds */
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
            {products.map((product, index) => (
              <div key={product.id} className="text-center group">
                <div
                  className={`w-full aspect-square rounded-full ${pastelColors[index % pastelColors.length]} flex items-center justify-center mb-4 border-3 border-foreground shadow-lg group-hover:shadow-xl transition-shadow relative`}
                >
                  <img
                    src={product.imageUrl || "/public/burger.jpg"}
                    alt={product.name}
                    className="w-3/4 h-3/4 object-contain"
                  />
                  <Button
                    onClick={() => handleAddToCart(product)}
                    className="absolute bottom-2 right-2 bg-foreground text-background rounded-full p-2 border-2 border-foreground hover:bg-background hover:text-foreground transition-all"
                    size="icon"
                  >
                    <ShoppingCart className="w-5 h-5" />
                  </Button>
                </div>
                <Link href={`/menu/${product.id}`}>
                  <h3 className="font-black text-lg text-foreground mb-1 hover:opacity-70 cursor-pointer">
                    {product.name}
                  </h3>
                </Link>
                <p className="text-foreground text-opacity-60 text-sm mb-3">{product.description}</p>
                <p className="font-black text-xl text-foreground">${product.price.toFixed(2)}</p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
