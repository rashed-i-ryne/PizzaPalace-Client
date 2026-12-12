"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Plus, Minus, Trash2, CreditCard, Truck, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { useCart } from "@/context/CartContext";
import {
  createStripeCheckoutRequest,
  createCodOrderRequest,
} from "@/lib/orderApi";

const CartPage = () => {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const { cart, updateQuantity, removeFromCart, clearCart, subtotal } = useCart();

  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("payment") === "cancelled") {
      toast.info("Stripe checkout was cancelled. Your cart items are still saved.");
    }
  }, []);

  const validateCheckout = () => {
    if (isPending) {
      toast.info("Checking your session, please try again in a moment.");
      return false;
    }
    if (!session) {
      toast.error("Please sign in to complete your order.");
      router.push("/sign-in");
      return false;
    }
    if (!deliveryAddress.trim() || !phone.trim()) {
      toast.error("Please enter your delivery address and phone number.");
      return false;
    }
    return true;
  };

  const handleStripeCheckout = async () => {
    if (!validateCheckout()) return;
    setProcessing(true);
    try {
      const data = await createStripeCheckoutRequest({
        items: cart,
        deliveryAddress,
        phone,
      });
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      toast.error(err.message || "Unable to start Stripe checkout.");
      setProcessing(false);
    }
  };

  const handleCodOrder = async () => {
    if (!validateCheckout()) return;
    setProcessing(true);
    try {
      await createCodOrderRequest({
        items: cart,
        deliveryAddress,
        phone,
      });
      clearCart();
      toast.success("Order placed with Cash on Delivery!");
      router.push("/orders");
    } catch (err) {
      toast.error(err.message || "Failed to place order.");
      setProcessing(false);
    }
  };

  if (cart.length === 0) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <ShoppingBag className="w-12 h-12 text-stone-400 mx-auto" />
        <h1 className="text-2xl font-extrabold text-stone-900">Your cart is empty</h1>
        <p className="text-sm text-stone-600">
          Explore our stone-baked pizzas and add your favorites to start an order.
        </p>
        <Link
          href="/menu"
          className="inline-block px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold"
        >
          Browse Menu
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid lg:grid-cols-3 gap-8">
      {/* Cart Items */}
      <div className="lg:col-span-2 space-y-4">
        <h1 className="text-2xl font-extrabold text-stone-900">Your Pizza Cart</h1>

        {cart.map((item) => (
          <div
            key={item._id}
            className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
          >
            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-stone-100 shrink-0">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <h2 className="font-bold text-stone-900">{item.name}</h2>
                <p className="text-xs text-stone-500">{item.size}</p>
                <p className="text-sm font-bold text-red-600 mt-1">
                  ${item.price.toFixed(2)} each
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-4">
              <div className="flex items-center border border-stone-300 rounded-xl">
                <button
                  type="button"
                  onClick={() => updateQuantity(item._id, -1)}
                  className="p-2 hover:bg-stone-100 rounded-l-xl cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-3.5 text-sm font-semibold">{item.quantity}</span>
                <button
                  type="button"
                  onClick={() => updateQuantity(item._id, 1)}
                  className="p-2 hover:bg-stone-100 rounded-r-xl cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <span className="font-bold text-stone-900 w-20 text-right">
                ${(item.price * item.quantity).toFixed(2)}
              </span>

              <button
                type="button"
                onClick={() => removeFromCart(item._id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                aria-label="Remove item"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Checkout Panel */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-5 h-fit shadow-sm">
        <h2 className="text-xl font-bold text-stone-900">Delivery & Payment</h2>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold uppercase text-stone-600 mb-1">
              Delivery Address *
            </label>
            <textarea
              rows={2}
              required
              placeholder="House/Flat, Road, Area..."
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              className="w-full px-3.5 py-2 border border-stone-300 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-stone-600 mb-1">
              Phone Number *
            </label>
            <input
              type="tel"
              required
              placeholder="+880 1XXX-XXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2 border border-stone-300 rounded-xl text-sm"
            />
          </div>
        </div>

        <div className="border-t border-stone-200 pt-4 space-y-2 text-sm">
          <div className="flex justify-between text-stone-600">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-stone-600">
            <span>Delivery Fee</span>
            <span className="text-emerald-600 font-medium">Free</span>
          </div>
          <div className="flex justify-between text-lg font-extrabold text-stone-900 pt-2 border-t border-stone-100">
            <span>Total</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          <button
            type="button"
            disabled={processing}
            onClick={handleStripeCheckout}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center justify-center gap-2 transition disabled:opacity-60 cursor-pointer"
          >
            <CreditCard className="w-4 h-4" />
            <span>{processing ? "Redirecting..." : "Pay with Stripe Card"}</span>
          </button>

          <button
            type="button"
            disabled={processing}
            onClick={handleCodOrder}
            className="w-full py-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold flex items-center justify-center gap-2 transition disabled:opacity-60 cursor-pointer"
          >
            <Truck className="w-4 h-4" />
            <span>Cash on Delivery</span>
          </button>
        </div>
      </div>
    </main>
  );
};

export default CartPage;