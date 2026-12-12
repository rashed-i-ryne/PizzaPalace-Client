"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, ShoppingCart, ArrowRight, Pizza } from "lucide-react";
import { toast } from "sonner";
import { fetchPizzas } from "@/lib/pizzaApi";
import { useCart } from "@/context/CartContext";

const CATEGORIES = ["Classic", "Meat Lovers", "Veggie", "Specialty"];
const ITEMS_PER_CATEGORY = 6;

const MenuPage = () => {
  const { addToCart } = useCart();
  const [pizzas, setPizzas] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMenu = async () => {
      setLoading(true);
      try {
        const data = await fetchPizzas();
        setPizzas(Array.isArray(data) ? data : []);
      } catch (err) {
        toast.error(err.message || "Failed to load pizza menu.");
      } finally {
        setLoading(false);
      }
    };
    loadMenu();
  }, []);

  const searchedPizzas = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return pizzas;
    return pizzas.filter(
      (pizza) =>
        pizza.name?.toLowerCase().includes(term) ||
        pizza.description?.toLowerCase().includes(term) ||
        pizza.toppings?.some((t) => t.toLowerCase().includes(term))
    );
  }, [pizzas, search]);

  const groupedByCategory = useMemo(() => {
    return CATEGORIES.map((category) => {
      const matching = searchedPizzas.filter(
        (pizza) => pizza.category?.toLowerCase() === category.toLowerCase()
      );
      return {
        category,
        totalCount: matching.length,
        items: matching.slice(0, ITEMS_PER_CATEGORY),
      };
    }).filter((group) => group.totalCount > 0);
  }, [searchedPizzas]);

  const activeCategoryPizzas = useMemo(() => {
    if (selectedCategory === "All") return [];
    return searchedPizzas.filter(
      (pizza) =>
        pizza.category?.toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [searchedPizzas, selectedCategory]);

  const renderPizzaCard = (pizza) => (
    <div
      key={pizza._id}
      className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
    >
      <Link
        href={`/menu/${pizza._id}`}
        className="relative h-48 w-full bg-stone-100 block overflow-hidden"
      >
        <Image
          src={pizza.image}
          alt={pizza.name}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover hover:scale-105 transition duration-300"
        />
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/95 text-stone-800 shadow-xs">
          {pizza.size || 'Medium (12")'}
        </span>
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/menu/${pizza._id}`}
              className="font-bold text-lg text-stone-900 hover:text-red-600 transition line-clamp-1"
            >
              {pizza.name}
            </Link>
            <span className="font-extrabold text-red-600 shrink-0">
              ${Number(pizza.price).toFixed(2)}
            </span>
          </div>
          <p className="text-xs text-stone-600 line-clamp-2">
            {pizza.description}
          </p>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <Link
            href={`/menu/${pizza._id}`}
            className="flex-1 py-2 text-center rounded-xl border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-100 transition"
          >
            Details
          </Link>
          <button
            type="button"
            onClick={() => addToCart(pizza, 1)}
            className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-stone-900">
            Our Artisan Pizza Menu
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Browse up to 6 signature pizzas per category or filter by style.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search pizzas or toppings..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-300 bg-white text-sm"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {["All", ...CATEGORIES].map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                active
                  ? "bg-red-600 text-white shadow-xs"
                  : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-100"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Menu Content */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-72 rounded-2xl bg-stone-200 animate-pulse"
            />
          ))}
        </div>
      ) : searchedPizzas.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center space-y-2">
          <Pizza className="w-8 h-8 text-stone-400 mx-auto" />
          <p className="font-semibold text-stone-800">No pizzas found</p>
          <p className="text-sm text-stone-500">
            Try clearing your search filter or add pizzas from a Vendor account.
          </p>
        </div>
      ) : selectedCategory === "All" ? (
        <div className="space-y-12">
          {groupedByCategory.map(({ category, totalCount, items }) => (
            <section key={category} className="space-y-4">
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <div>
                  <h2 className="text-2xl font-extrabold text-stone-900">
                    {category}
                  </h2>
                  <p className="text-xs text-stone-500">
                    Showing {items.length} of {totalCount} pizzas
                  </p>
                </div>

                {totalCount > ITEMS_PER_CATEGORY && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-red-600 hover:text-red-700 cursor-pointer"
                  >
                    <span>View all {totalCount}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map(renderPizzaCard)}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-stone-200 pb-3">
            <h2 className="text-2xl font-extrabold text-stone-900">
              {selectedCategory} ({activeCategoryPizzas.length})
            </h2>
            <button
              type="button"
              onClick={() => setSelectedCategory("All")}
              className="text-sm font-semibold text-red-600 hover:text-red-700 cursor-pointer"
            >
              Back to all categories
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeCategoryPizzas.map(renderPizzaCard)}
          </div>
        </section>
      )}
    </main>
  );
};

export default MenuPage;