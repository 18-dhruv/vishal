// Simple in-memory database for demo (in production, use Postgres/MongoDB)
import crypto from "crypto"

export interface Restaurant {
  id: string
  name: string
  description: string
  address: string
  phone: string
  createdAt: Date
}

export interface User {
  id: string
  name: string
  email: string
  passwordHash: string
  role: "user" | "admin"
  phone: string
  address: string
  restaurantId: string | null
  createdAt: Date
}

export interface Product {
  id: string
  restaurantId: string
  name: string
  description: string
  price: number
  category: string
  imageUrl: string
  available: boolean
  createdAt: Date
}

export interface OrderItem {
  productId: string
  name: string
  qty: number
  unitPrice: number
}

export interface Order {
  id: string
  userId: string
  restaurantId: string
  items: OrderItem[]
  subtotal: number
  tax: number
  deliveryFee: number
  total: number
  status: "pending" | "confirmed" | "preparing" | "out_for_delivery" | "delivered" | "cancelled"
  paymentMethod: "cod" | "card"
  address: string
  phone: string
  createdAt: Date
}

// In-memory storage (replace with database in production)
export const db = {
  restaurants: new Map<string, Restaurant>(),
  users: new Map<string, User>(),
  products: new Map<string, Product>(),
  orders: new Map<string, Order>(),
}

// Image pool (replace with your local images if needed)
const imagePool: Record<string, string[]> = {
  Burgers: [
    "/burger.png",
    "/1.jpg",
    "/1.jpg",
    "/images/burger4.jpg",
  ],
  Pizza: [
    "/2.jpg",
    "/2.jpg",
    "/2.jpg",
    "/2.jpg",
  ],
  Drinks: [
    "/3.jpg",
    "/3.jpg",
    "/3.jpg",
    "/3.jpg",
  ],
  Desserts: [
    "/4.jpg",
    "/4.jpg",
    "/4.jpg",
    "/4.jpg",
  ],
}

// Helper for random image per dish
function getImageForDish(category: string, index: number): string {
  const images = imagePool[category] || []
  return images[index % images.length] || "/images/default.jpg"
}

export function initializeDatabase() {
  const restaurant1Id = crypto.randomUUID()
  db.restaurants.set(restaurant1Id, {
    id: restaurant1Id,
    name: "Foodika Main",
    description: "Main restaurant branch",
    address: "123 Main Street",
    phone: "555-0001",
    createdAt: new Date(),
  })

  const restaurant2Id = crypto.randomUUID()
  db.restaurants.set(restaurant2Id, {
    id: restaurant2Id,
    name: "Foodika Downtown",
    description: "Downtown branch",
    address: "456 Downtown Ave",
    phone: "555-0002",
    createdAt: new Date(),
  })

  // Admin users for each restaurant
  const admin1Id = crypto.randomUUID()
  db.users.set(admin1Id, {
    id: admin1Id,
    name: "Admin Foodika Main",
    email: "admin@foodika-main.com",
    passwordHash: hashPassword("admin123"),
    role: "admin",
    phone: "555-0001",
    address: "123 Main Street",
    restaurantId: restaurant1Id,
    createdAt: new Date(),
  })

  const admin2Id = crypto.randomUUID()
  db.users.set(admin2Id, {
    id: admin2Id,
    name: "Admin Foodika Downtown",
    email: "admin@foodika-downtown.com",
    passwordHash: hashPassword("admin123"),
    role: "admin",
    phone: "555-0002",
    address: "456 Downtown Ave",
    restaurantId: restaurant2Id,
    createdAt: new Date(),
  })

  // Sample regular user
  const userId = crypto.randomUUID()
  db.users.set(userId, {
    id: userId,
    name: "John Doe",
    email: "user@example.com",
    passwordHash: hashPassword("user123"),
    role: "user",
    phone: "555-1234",
    address: "789 User Street",
    restaurantId: null,
    createdAt: new Date(),
  })

  // Sample products for restaurant 1
  const categories = ["Burgers", "Pizza", "Drinks", "Desserts"]
  const productNames: Record<string, string[]> = {
    Burgers: ["Classic Burger", "Cheese Burger", "Bacon Burger", "Mushroom Burger"],
    Pizza: ["Margherita", "Pepperoni", "Veggie Pizza", "BBQ Chicken"],
    Drinks: ["Coke", "Sprite", "Orange Juice", "Iced Tea"],
    Desserts: ["Chocolate Cake", "Ice Cream", "Cheesecake", "Brownies"],
  }

  for (const category of categories) {
    productNames[category].forEach((name, index) => {
      const id = crypto.randomUUID()
      const basePrice = Math.floor(Math.random() * 30) + 5
      db.products.set(id, {
        id,
        restaurantId: restaurant1Id,
        name,
        description: `Delicious ${name} made with fresh ingredients`,
        price: basePrice,
        category,
        imageUrl: getImageForDish(category, index),
        available: true,
        createdAt: new Date(),
      })
    })
  }

  // Sample products for restaurant 2
  for (const category of categories) {
    productNames[category].forEach((name, index) => {
      const id = crypto.randomUUID()
      const basePrice = Math.floor(Math.random() * 30) + 5
      db.products.set(id, {
        id,
        restaurantId: restaurant2Id,
        name,
        description: `Delicious ${name} made with fresh ingredients`,
        price: basePrice,
        category,
        imageUrl: getImageForDish(category, (index + 2) % 4),
        available: true,
        createdAt: new Date(),
      })
    })
  }
}

export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex")
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash
}

// Initialize on module load
if (typeof window === "undefined") {
  initializeDatabase()
}
