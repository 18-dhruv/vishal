import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const restaurantId = searchParams.get("restaurantId")
    const category = searchParams.get("category")
    const search = searchParams.get("search")?.toLowerCase()

    let products = Array.from(db.products.values())

    if (restaurantId) {
      products = products.filter((p) => p.restaurantId === restaurantId)
    }

    if (category && category !== "All") {
      products = products.filter((p) => p.category === category)
    }

    if (search) {
      products = products.filter(
        (p) => p.name.toLowerCase().includes(search) || p.description.toLowerCase().includes(search),
      )
    }

    return NextResponse.json({ products }, { status: 200 })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
