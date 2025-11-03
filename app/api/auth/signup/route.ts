import { type NextRequest, NextResponse } from "next/server"
import { db, hashPassword } from "@/lib/db"
import { createToken } from "@/lib/auth"
import crypto from "crypto"

export async function POST(request: NextRequest) {
  try {
    const { email, password, name, isAdmin, restaurantId } = await request.json()

    if (!email || !password || !name) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Check if user exists
    const existingUser = Array.from(db.users.values()).find((u) => u.email === email)
    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 })
    }

    const userId = crypto.randomUUID()
    const user = {
      id: userId,
      name,
      email,
      passwordHash: hashPassword(password),
      role: isAdmin ? ("admin" as const) : ("user" as const),
      phone: "",
      address: "",
      restaurantId: isAdmin ? restaurantId : null,
      createdAt: new Date(),
    }

    db.users.set(userId, user)

    const token = await createToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    })

    const response = NextResponse.json(
      { message: "User created successfully", user: { id: user.id, name: user.name, email: user.email } },
      { status: 201 },
    )

    response.cookies.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
    })

    return response
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
