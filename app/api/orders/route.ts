import { type NextRequest, NextResponse } from "next/server"
import { db, type Order } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import crypto from "crypto"

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value
    const auth = token ? await verifyToken(token) : null

    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { items, address, phone, paymentMethod } = await request.json()

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "No items in order" }, { status: 400 })
    }

    const subtotal = items.reduce((sum: number, item: any) => sum + item.unitPrice * item.qty, 0)
    const tax = Math.round(subtotal * 0.09)
    const deliveryFee = 50
    const total = subtotal + tax + deliveryFee

    const orderId = crypto.randomUUID()
    const order: Order = {
      id: orderId,
      userId: auth.userId,
      items,
      subtotal,
      tax,
      deliveryFee,
      total,
      status: "pending",
      paymentMethod: paymentMethod || "cod",
      address,
      phone,
      createdAt: new Date(),
    }

    db.orders.set(orderId, order)

    return NextResponse.json({ message: "Order created", order }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value
    const auth = token ? await verifyToken(token) : null

    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const orders = Array.from(db.orders.values()).filter((o) => o.userId === auth.userId)

    return NextResponse.json({ orders }, { status: 200 })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
