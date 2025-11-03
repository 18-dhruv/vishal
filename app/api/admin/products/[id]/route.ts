import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { verifyToken } from "@/lib/auth"

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const token = request.cookies.get("auth_token")?.value
    const auth = token ? await verifyToken(token) : null

    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const product = db.products.get(id)

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    const { name, description, price, category, available, imageUrl } = await request.json()

    const updated = {
      ...product,
      ...(name && { name }),
      ...(description && { description }),
      ...(price && { price }),
      ...(category && { category }),
      ...(imageUrl && { imageUrl }),
      ...(available !== undefined && { available }),
    }

    db.products.set(id, updated)

    return NextResponse.json({ message: "Product updated", product: updated }, { status: 200 })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const token = request.cookies.get("auth_token")?.value
    const auth = token ? await verifyToken(token) : null

    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    if (!db.products.has(id)) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    db.products.delete(id)

    return NextResponse.json({ message: "Product deleted" }, { status: 200 })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
