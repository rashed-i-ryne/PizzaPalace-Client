"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Pizza,
  ShoppingBag,
  PlusCircle,
  Settings,
  Users,
  ClipboardList,
  LogOut,
  DollarSign,
} from "lucide-react";
import { useSession, signOut } from "@/lib/auth-client";
import { fetchAdminStats } from "@/lib/adminApi";

const DashboardPage = () => {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/sign-in");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    const loadStats = async () => {
      if (session?.user?.role !== "admin") return;
      try {
        const data = await fetchAdminStats();
        setStats(data);
      } catch {
        setStats(null);
      }
    };
    loadStats();
  }, [session]);

  const handleLogout = async () => {
    await signOut();
    router.push("/sign-in");
  };

  if (isPending || !session) {
    return <p className="p-10 text-center text-stone-600">Loading dashboard...</p>;
  }

  const role = session.user.role || "customer";
  const isAdmin = role === "admin";
  const isVendorOrAdmin = role === "vendor" || isAdmin;

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Profile Card */}
      <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {session.user.image ? (
            <Image
              src={session.user.image}
              alt={session.user.name || "User avatar"}
              width={64}
              height={64}
              className="rounded-full object-cover border border-stone-200"
            />
          ) : (
            <span className="w-16 h-16 rounded-full bg-red-100 text-red-700 font-bold text-xl flex items-center justify-center">
              {session.user.name?.charAt(0)?.toUpperCase() || "U"}
            </span>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-stone-900">
                {session.user.name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize bg-red-50 text-red-700 border border-red-200">
                {role}
              </span>
            </div>
            <p className="text-sm text-stone-600">{session.user.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="px-4 py-2 rounded-xl border border-stone-300 text-sm font-medium text-stone-700 hover:bg-stone-100 inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Admin Live Metrics */}
      {isAdmin && stats && (
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
            <p className="text-xs font-semibold uppercase text-stone-500">Total Users</p>
            <p className="text-2xl font-extrabold text-stone-900 mt-1">
              {stats.totalUsers}
            </p>
            <p className="text-xs text-red-600 mt-1">{stats.blockedUsers} blocked</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
            <p className="text-xs font-semibold uppercase text-stone-500">Menu Pizzas</p>
            <p className="text-2xl font-extrabold text-stone-900 mt-1">
              {stats.totalPizzas}
            </p>
            <p className="text-xs text-stone-500 mt-1">Active catalog</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
            <p className="text-xs font-semibold uppercase text-stone-500">Total Orders</p>
            <p className="text-2xl font-extrabold text-stone-900 mt-1">
              {stats.totalOrders}
            </p>
            <p className="text-xs text-stone-500 mt-1">Stripe &amp; COD</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
            <p className="text-xs font-semibold uppercase text-stone-500 flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
              <span>Gross Revenue</span>
            </p>
            <p className="text-2xl font-extrabold text-emerald-700 mt-1">
              ${Number(stats.totalRevenue).toFixed(2)}
            </p>
            <p className="text-xs text-stone-500 mt-1">Excludes cancelled</p>
          </div>
        </section>
      )}

      {/* Quick Actions */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-stone-900">Quick Actions</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link
            href="/menu"
            className="bg-white p-5 rounded-2xl border border-stone-200 hover:border-red-300 shadow-sm transition space-y-2"
          >
            <Pizza className="w-6 h-6 text-red-600" />
            <h3 className="font-bold text-stone-900">Browse Menu</h3>
            <p className="text-xs text-stone-600">
              Explore wood-fired pizzas and add items to your cart.
            </p>
          </Link>

          <Link
            href="/orders"
            className="bg-white p-5 rounded-2xl border border-stone-200 hover:border-red-300 shadow-sm transition space-y-2"
          >
            <ShoppingBag className="w-6 h-6 text-amber-600" />
            <h3 className="font-bold text-stone-900">My Orders</h3>
            <p className="text-xs text-stone-600">
              Track your active orders and view payment receipts.
            </p>
          </Link>

          {isVendorOrAdmin && (
            <>
              <Link
                href="/add-pizza"
                className="bg-white p-5 rounded-2xl border border-stone-200 hover:border-red-300 shadow-sm transition space-y-2"
              >
                <PlusCircle className="w-6 h-6 text-emerald-600" />
                <h3 className="font-bold text-stone-900">Add New Pizza</h3>
                <p className="text-xs text-stone-600">
                  Upload a pizza image via ImgBB and publish to the catalog.
                </p>
              </Link>

              <Link
                href="/manage-menu"
                className="bg-white p-5 rounded-2xl border border-stone-200 hover:border-red-300 shadow-sm transition space-y-2"
              >
                <Settings className="w-6 h-6 text-stone-700" />
                <h3 className="font-bold text-stone-900">Manage Menu</h3>
                <p className="text-xs text-stone-600">
                  Update prices, edit toppings, or remove menu items.
                </p>
              </Link>

              <Link
                href="/manage-orders"
                className="bg-white p-5 rounded-2xl border border-stone-200 hover:border-red-300 shadow-sm transition space-y-2"
              >
                <ClipboardList className="w-6 h-6 text-blue-600" />
                <h3 className="font-bold text-stone-900">Kitchen Orders</h3>
                <p className="text-xs text-stone-600">
                  Advance customer orders from preparing to delivered.
                </p>
              </Link>
            </>
          )}

          {isAdmin && (
            <Link
              href="/manage-users"
              className="bg-white p-5 rounded-2xl border border-red-200 hover:border-red-400 shadow-sm transition space-y-2"
            >
              <Users className="w-6 h-6 text-red-600" />
              <h3 className="font-bold text-stone-900">Manage Users</h3>
              <p className="text-xs text-stone-600">
                Assign customer, vendor, or admin roles and block accounts.
              </p>
            </Link>
          )}
        </div>
      </section>
    </main>
  );
};

export default DashboardPage;