"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function AdminDashboard() {
  const [stats, setStats] = useState({ todayOrders: 0, todayRevenue: 0, pendingOrders: 0 })
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/orders")
      if (res.ok) {
        const data = await res.json()
        const orders = data.orders || []
        const today = new Date()
        const todayOrders = orders.filter((o: any) => new Date(o.createdAt).toDateString() === today.toDateString())
        const todayRevenue = todayOrders.reduce((sum: number, o: any) => sum + o.total, 0)
        const pendingOrders = orders.filter((o: any) => o.status === "pending").length

        setStats({
          todayOrders: todayOrders.length,
          todayRevenue,
          pendingOrders,
        })
      } else {
        router.push("/auth/login")
      }
    } catch (error) {
      console.error("Error fetching stats:", error)
      router.push("/auth/login")
    } finally {
      setLoading(false)
    }
  }

  if (loading)
    return (
      <div className="min-h-screen">
        <Navbar /> <div className="text-center py-12">Loading...</div>
      </div>
    )

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">Admin Dashboard</h1>
          <div className="flex gap-4">
            <Link href="/admin/products">
              <Button>Manage Products</Button>
            </Link>
            <Link href="/admin/orders">
              <Button variant="outline">Manage Orders</Button>
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">Today's Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold">{stats.todayOrders}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">Today's Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold">₹{stats.todayRevenue}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">Pending Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold">{stats.pendingOrders}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Manage your food ordering platform</CardDescription>
          </CardHeader>
          <CardContent className="grid md:grid-cols-2 gap-4">
            <Link href="/admin/products" className="block">
              <div className="p-4 border rounded-lg hover:bg-muted cursor-pointer">
                <p className="font-semibold">Manage Menu Items</p>
                <p className="text-sm text-muted-foreground">Add, edit, or remove products</p>
              </div>
            </Link>
            <Link href="/admin/orders" className="block">
              <div className="p-4 border rounded-lg hover:bg-muted cursor-pointer">
                <p className="font-semibold">View Orders</p>
                <p className="text-sm text-muted-foreground">Track and manage customer orders</p>
              </div>
            </Link>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
