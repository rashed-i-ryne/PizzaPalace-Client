"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { fetchPizzas } from "@/lib/pizzaApi";

const CATEGORIES = ["All", "Classic", "Meat Lovers", "Veggie", "Specialty"];

const MenuPage = () => {
  const [pizzas, setPizzas] = useState([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMenu = async () => {
      setLoading(true);
      try {
        const data = await fetchPizzas({ category, search });
        setPizzas(data);
      } catch (err) {
        toast.error(err.message || "Unable to fetch menu.");
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(loadMenu, 250);
    return () => clearTimeout(timer);
  }, [category, search]);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-stone-900">
            Our Pizza Menu
          </h1>
          <p className="text-sm text-stone-600">
            Browse freshly baked pizzas and click any item for full toppings and
            details.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search pizzas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:border-red-500"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition cursor-pointer ${
              category === cat
                ? "bg-red-600 text-white"
                : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-100"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-80 rounded-2xl bg-stone-200 animate-pulse"
            />
          ))}
        </div>
      ) : pizzas.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center space-y-2">
          <h2 className="text-lg font-bold text-stone-800">No pizzas found</h2>
          <p className="text-sm text-stone-500">
            Try clearing your search filter or switching to another category.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {pizzas.map((pizza) => (
            <div
              key={pizza._id}
              className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="relative h-52 w-full bg-stone-100">
                  <Image
                    src={pizza.image}
                    alt={pizza.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 font-semibold">
                      {pizza.category}
                    </span>
                    <span className="text-stone-500">{pizza.size}</span>
                  </div>
                  <h2 className="text-xl font-bold text-stone-900">
                    {pizza.name}
                  </h2>
                  <p className="text-sm text-stone-600 line-clamp-2">
                    {pizza.description}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 flex items-center justify-between gap-2 border-t border-stone-100">
                <span className="text-lg font-extrabold text-stone-900">
                  ${Number(pizza.price).toFixed(2)}
                </span>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/menu/${pizza._id}`}
                    className="px-3 py-2 rounded-lg border border-stone-300 hover:bg-stone-100 text-stone-800 text-xs font-semibold transition"
                  >
                    Details
                  </Link>
                  <button
                    type="button"
                    onClick={() => addToCart(pizza, 1)}
                    className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition cursor-pointer"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default MenuPage;
