"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Navbar } from "@/components/navbar"

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-8 py-16">
        <section className="text-center mb-20">
          <div className="flex items-center justify-center gap-8 mb-12">
            {/* Sad face */}
            <div className="w-24 h-32 border-4 border-foreground rounded-3xl flex flex-col items-center justify-center">
              <div className="text-3xl">• •</div>
              <div className="text-2xl mt-2">_</div>
            </div>

            {/* Main headline */}
            <div>
              <h1 className="text-8xl font-black leading-none mb-2">FOOD</h1>
              <h1 className="text-8xl font-black leading-none">MOOD</h1>
            </div>

            {/* Happy face */}
            <div className="w-24 h-32 border-4 border-foreground rounded-3xl flex flex-col items-center justify-center">
              <div className="text-3xl">• •</div>
              <div className="text-2xl mt-2">⌣</div>
            </div>
          </div>

          <p className="text-xl text-foreground mb-10 max-w-2xl mx-auto">
            Choose from our delicious menu and satisfy your cravings
          </p>
          <Link href="/menu">
            <Button className="border-3 border-foreground bg-foreground text-background hover:bg-background hover:text-foreground font-bold text-lg px-10 py-6 rounded-full">
              Explore Menu
            </Button>
          </Link>
        </section>

        <section className="grid md:grid-cols-3 gap-8 mb-12">
          <div className="p-8 rounded-2xl border-3 border-foreground bg-white">
            <h3 className="text-2xl font-black mb-3 text-foreground">Easy Ordering</h3>
            <p className="text-foreground text-opacity-70">Browse our menu and place your order in minutes</p>
          </div>
          <div className="p-8 rounded-2xl border-3 border-foreground bg-white">
            <h3 className="text-2xl font-black mb-3 text-foreground">Fast Delivery</h3>
            <p className="text-foreground text-opacity-70">Get your food delivered hot and fresh</p>
          </div>
          <div className="p-8 rounded-2xl border-3 border-foreground bg-white">
            <h3 className="text-2xl font-black mb-3 text-foreground">Great Prices</h3>
            <p className="text-foreground text-opacity-70">Competitive prices with special discounts</p>
          </div>
        </section>
      </main>
    </div>
  )
}
