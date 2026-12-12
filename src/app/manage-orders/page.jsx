"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { fetchAllOrders, updateOrderStatusRequest } from "@/lib/orderApi";

const ORDER_STATUSES = [
  "pending",
  "preparing",
  "out-for-delivery",
  "delivered",
  "cancelled",
];

const ManageOrdersPage = () => {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isPending) {
      if (!session) {
        router.push("/sign-in");
      } else if (session.user.role !== "vendor" && session.user.role !== "admin") {
        toast.error("Vendor or Admin access required.");
        router.push("/dashboard");
      }
    }
  }, [isPending, session, router]);

  useEffect(() => {
    const loadOrders = async () => {
      if (!session) return;
      try {
        const data = await fetchAllOrders();
        setOrders(data);
      } catch (err) {
        toast.error(err.message || "Failed to load orders.");
      } finally {
        setLoading(false);
      }
    };
    loadOrders();
  }, [session]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      const updated = await updateOrderStatusRequest(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((order) => (order._id === updated._id ? updated : order))
      );
      toast.success(`Order status updated to ${nextStatus}`);
    } catch (err) {
      toast.error(err.message || "Failed to update status.");
    }
  };

  if (isPending || loading) {
    return <p className="p-10 text-center text-stone-600">Loading kitchen orders...</p>;
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-stone-900">Kitchen Orders</h1>
        <p className="text-sm text-stone-600">
          Update preparation and delivery stages for incoming customer orders.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-stone-600">
          No customer orders yet.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500">
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Items</th>
                <th className="py-3.5 px-4">Delivery Info</th>
                <th className="py-3.5 px-4">Total & Payment</th>
                <th className="py-3.5 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-sm">
              {orders.map((order) => (
                <tr key={order._id} className="align-top hover:bg-stone-50">
                  <td className="py-4 px-4">
                    <p className="font-semibold text-stone-900">{order.customerName}</p>
                    <p className="text-xs text-stone-500">{order.customerEmail}</p>
                  </td>
                  <td className="py-4 px-4 space-y-1">
                    {order.items?.map((item, idx) => (
                      <p key={idx} className="text-xs text-stone-700">
                        {item.name} × <span className="font-bold">{item.quantity}</span>
                      </p>
                    ))}
                  </td>
                  <td className="py-4 px-4 text-xs text-stone-600 max-w-xs">
                    <p>{order.deliveryAddress}</p>
                    <p className="font-medium text-stone-800 mt-0.5">{order.phone}</p>
                  </td>
                  <td className="py-4 px-4">
                    <p className="font-bold text-stone-900">
                      ${Number(order.totalAmount).toFixed(2)}
                    </p>
                    <span className="text-xs uppercase text-stone-500">
                      {order.paymentMethod} ({order.paymentStatus})
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-semibold capitalize"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st.replace(/-/g, " ")}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
};

export default ManageOrdersPage;