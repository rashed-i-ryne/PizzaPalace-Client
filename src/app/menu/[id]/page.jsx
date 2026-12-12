"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { fetchPizzaById } from "@/lib/pizzaApi";
import { useCart } from "@/context/CartContext";

const PizzaDetailsContent = () => {
  const { id } = useParams();
  const router = useRouter();
  const { addToCart } = useCart();
  const [pizza, setPizza] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDetails = async () => {
      try {
        const data = await fetchPizzaById(id);
        setPizza(data);
      } catch (err) {
        toast.error(err.message || "Pizza not found");
        router.push("/menu");
      } finally {
        setLoading(false);
      }
    };
    if (id) loadDetails();
  }, [id, router]);

  if (loading || !pizza) {
    return (
      <p className="p-10 text-center text-stone-600">
        Loading pizza details...
      </p>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Link
        href="/menu"
        className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-stone-900"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Menu</span>
      </Link>

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm grid md:grid-cols-2">
        <div className="relative h-72 md:h-full min-h-80 bg-stone-100">
          <Image
            src={pizza.image}
            alt={pizza.name}
            fill
            className="object-cover"
          />
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700">
              {pizza.category}
            </span>
            <span className="text-sm font-medium text-stone-500">
              {pizza.size}
            </span>
          </div>

          <h1 className="text-3xl font-extrabold text-stone-900">
            {pizza.name}
          </h1>
          <p className="text-2xl font-bold text-red-600">
            ${Number(pizza.price).toFixed(2)}
          </p>

          <p className="text-sm text-stone-600 leading-relaxed">
            {pizza.description}
          </p>

          {pizza.toppings?.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Toppings
              </h2>
              <div className="flex flex-wrap gap-2">
                {pizza.toppings.map((topping, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-lg bg-stone-100 text-stone-800 text-xs font-medium"
                  >
                    {topping}
                  </span>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => addToCart(pizza, 1)}
            className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold transition cursor-pointer"
          >
            Add to Cart — ${Number(pizza.price).toFixed(2)}
          </button>

          <p className="text-xs text-stone-400 pt-2">
            Kitchen: {pizza.creatorEmail || "PizzaPalace Official"}
          </p>
        </div>
      </div>
    </main>
  );
};

const PizzaDetailsPage = () => {
  return (
    <Suspense
      fallback={
        <p className="p-10 text-center text-stone-600">
          Loading pizza details...
        </p>
      }
    >
      <PizzaDetailsContent />
    </Suspense>
  );
};

export default PizzaDetailsPage;