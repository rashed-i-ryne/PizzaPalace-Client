"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Flame, Clock, ShieldCheck, ArrowRight } from "lucide-react";
import { fetchPizzas } from "@/lib/pizzaApi";

const HomePage = () => {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFeatured = async () => {
      try {
        const data = await fetchPizzas();
        setFeatured(data.slice(0, 3));
      } catch {
        setFeatured([]);
      } finally {
        setLoading(false);
      }
    };
    loadFeatured();
  }, []);

  return (
    <main>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-stone-900 via-stone-800 to-red-950 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 grid md:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-red-600/20 text-red-300 border border-red-500/30">
              Stone-Baked Perfection
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight">
              Hand-Stretched Dough, Melted Mozzarella, Delivered Hot.
            </h1>
            <p className="text-stone-300 text-base sm:text-lg leading-relaxed">
              Explore signature wood-fired pizzas crafted from 48-hour fermented dough, San Marzano tomatoes, and fresh local toppings.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/menu"
                className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold flex items-center gap-2 transition"
              >
                <span>Explore Full Menu</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/sign-up"
                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold border border-white/20 transition"
              >
                Join as Customer or Vendor
              </Link>
            </div>
          </div>

          <div className="relative h-72 sm:h-96 rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
            <Image
              src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1000&q=80"
              alt="Fresh wood-fired pepperoni pizza"
              fill
              priority
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 grid sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-stone-200 space-y-2">
          <Flame className="w-7 h-7 text-red-600" />
          <h2 className="font-bold text-lg">800°F Brick Oven</h2>
          <p className="text-sm text-stone-600">
            Blistered, airy crusts baked in 90 seconds for authentic Neapolitan crunch.
          </p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-stone-200 space-y-2">
          <Clock className="w-7 h-7 text-amber-600" />
          <h2 className="font-bold text-lg">30-Minute Dispatch</h2>
          <p className="text-sm text-stone-600">
            Made strictly to order—never pre-baked or sitting under heat lamps.
          </p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-stone-200 space-y-2">
          <ShieldCheck className="w-7 h-7 text-emerald-600" />
          <h2 className="font-bold text-lg">Verified Kitchens</h2>
          <p className="text-sm text-stone-600">
            Vendors publish live menu creations directly with transparent ingredients.
          </p>
        </div>
      </section>

      {/* Featured Pizzas */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-stone-900">Featured Pizzas</h2>
            <p className="text-sm text-stone-600">Latest additions straight from our kitchens</p>
          </div>
          <Link
            href="/menu"
            className="text-sm font-semibold text-red-600 hover:underline flex items-center gap-1"
          >
            <span>View all</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-72 rounded-2xl bg-stone-200 animate-pulse" />
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center space-y-3">
            <p className="text-stone-600">No pizzas added yet. Sign in as a Vendor to create the first menu item!</p>
            <Link
              href="/add-pizza"
              className="inline-block px-5 py-2.5 rounded-lg bg-red-600 text-white text-sm font-semibold"
            >
              Add First Pizza
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-3 gap-6">
            {featured.map((pizza) => (
              <Link
                key={pizza._id}
                href={`/menu/${pizza._id}`}
                className="group bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md transition"
              >
                <div className="relative h-48 w-full bg-stone-100">
                  <Image
                    src={pizza.image}
                    alt={pizza.name}
                    fill
                    className="object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-red-50 text-red-700">
                      {pizza.category}
                    </span>
                    <span className="font-bold text-stone-900">
                      ${Number(pizza.price).toFixed(2)}
                    </span>
                  </div>
                  <h3 className="font-bold text-lg text-stone-900">{pizza.name}</h3>
                  <p className="text-sm text-stone-600 line-clamp-2">{pizza.description}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default HomePage;