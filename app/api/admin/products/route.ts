import { type NextRequest, NextResponse } from "next/server"
import { db, type Product } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import crypto from "crypto"

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value
    const auth = token ? await verifyToken(token) : null

    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { name, description, price, category, imageUrl } = await request.json()

    if (!name || !description || !price || !category) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const productId = crypto.randomUUID()
    const product: Product = {
      id: productId,
      name,
      description,
      price,
      category,
      imageUrl: imageUrl || `/placeholder.svg?height=200&width=200&query=${encodeURIComponent(name)}`,
      available: true,
      createdAt: new Date(),
    }

    db.products.set(productId, product)

    return NextResponse.json({ message: "Product created", product }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
