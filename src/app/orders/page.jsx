"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { useCart } from "@/context/CartContext";
import { fetchMyOrders, verifyStripeSessionRequest } from "@/lib/orderApi";

const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  preparing: "bg-blue-50 text-blue-800 border-blue-200",
  "out-for-delivery": "bg-purple-50 text-purple-800 border-purple-200",
  delivered: "bg-emerald-50 text-emerald-800 border-emerald-200",
  cancelled: "bg-red-50 text-red-800 border-red-200",
};

const OrdersPage = () => {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const { clearCart } = useCart();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/sign-in");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    const syncAndLoad = async () => {
      if (!session) return;

      const params = new URLSearchParams(window.location.search);
      const paymentStatus = params.get("payment");
      const sessionId = params.get("session_id");

      if (paymentStatus === "success" && sessionId) {
        try {
          await verifyStripeSessionRequest(sessionId);
          clearCart();
          toast.success("Payment confirmed! Your pizza is now being prepared.");
          window.history.replaceState({}, "", "/orders");
        } catch (err) {
          toast.error(err.message || "Payment verification pending.");
        }
      }

      try {
        const data = await fetchMyOrders();
        setOrders(data);
      } catch (err) {
        toast.error(err.message || "Failed to load orders.");
      } finally {
        setLoading(false);
      }
    };

    syncAndLoad();
  }, [session, clearCart]);

  if (isPending || loading) {
    return <p className="p-10 text-center text-stone-600">Loading your orders...</p>;
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">My Orders</h1>
          <p className="text-sm text-stone-600">
            Track your live pizza preparation and delivery status.
          </p>
        </div>
        <Link
          href="/menu"
          className="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold"
        >
          Order Again
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center space-y-3">
          <p className="text-stone-600">You haven&apos;t placed any orders yet.</p>
          <Link
            href="/menu"
            className="inline-block px-5 py-2.5 rounded-lg bg-stone-900 text-white text-sm font-medium"
          >
            Browse Pizzas
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
                <div>
                  <p className="text-xs text-stone-400">Order #{order._id.slice(-8)}</p>
                  <p className="text-xs text-stone-500">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${
                      order.paymentStatus === "paid"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-stone-100 text-stone-700"
                    }`}
                  >
                    {order.paymentMethod} • {order.paymentStatus}
                  </span>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold capitalize border ${
                      STATUS_STYLES[order.status] || "bg-stone-100 text-stone-700"
                    }`}
                  >
                    {order.status.replace(/-/g, " ")}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                {order.items?.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                      {item.image && (
                        <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-stone-100">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                      <span>
                        <span className="font-semibold">{item.name}</span>{" "}
                        <span className="text-stone-500">× {item.quantity}</span>
                      </span>
                    </div>
                    <span className="font-semibold">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-stone-100 text-sm">
                <p className="text-stone-600 text-xs">
                  Deliver to: <span className="font-medium">{order.deliveryAddress}</span> (
                  {order.phone})
                </p>
                <p className="text-base font-extrabold text-stone-900">
                  Total: ${Number(order.totalAmount).toFixed(2)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default OrdersPage;