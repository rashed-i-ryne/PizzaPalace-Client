"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Pizza, Menu, X, LogOut, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { useSession, signOut } from "@/lib/auth-client";
import { useCart } from "@/context/CartContext";

const Navbar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const { totalItems } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = session?.user?.role === "admin";
  const canManage =
    session?.user?.role === "vendor" || isAdmin;

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/menu", label: "Menu" },
    ...(session ? [{ href: "/orders", label: "My Orders" }] : []),
    ...(canManage
      ? [
          { href: "/add-pizza", label: "Add Pizza" },
          { href: "/manage-menu", label: "Manage Menu" },
          { href: "/manage-orders", label: "Kitchen Orders" },
        ]
      : []),
    ...(isAdmin ? [{ href: "/manage-users", label: "Manage Users" }] : []),
    ...(session ? [{ href: "/dashboard", label: "Dashboard" }] : []),
  ];

  const handleLogout = async () => {
    await signOut();
    toast.success("Signed out");
    setMobileOpen(false);
    router.push("/sign-in");
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-stone-200">
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-extrabold text-xl text-stone-900 shrink-0"
        >
          <span className="p-2 rounded-xl bg-red-600 text-white">
            <Pizza className="w-5 h-5" />
          </span>
          <span>
            Pizza<span className="text-red-600">Palace</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-4">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium whitespace-nowrap transition ${
                  active
                    ? "text-red-600 font-semibold"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Desktop Cart & Auth */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <Link
            href="/cart"
            className="relative p-2 rounded-xl border border-stone-200 hover:bg-stone-100 text-stone-800 transition"
            aria-label="Shopping Cart"
          >
            <ShoppingCart className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>

          {isPending ? (
            <div className="w-24 h-8 bg-stone-100 animate-pulse rounded-lg" />
          ) : session ? (
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard"
                className="flex items-center gap-2 text-sm font-medium text-stone-700 hover:text-stone-900"
              >
                {session.user.image ? (
                  <Image
                    src={session.user.image}
                    alt={session.user.name || "User"}
                    width={32}
                    height={32}
                    className="rounded-full object-cover border border-stone-200"
                  />
                ) : (
                  <span className="w-8 h-8 rounded-full bg-red-100 text-red-700 font-bold flex items-center justify-center text-xs">
                    {session.user.name?.charAt(0)?.toUpperCase() || "U"}
                  </span>
                )}
                <span className="max-w-28 truncate">{session.user.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 text-sm font-medium rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-100 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="px-4 py-2 text-sm font-medium text-stone-700 hover:text-stone-900 whitespace-nowrap"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-red-600 text-white hover:bg-red-700 transition whitespace-nowrap"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Cart & Toggle */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/cart"
            className="relative p-2 rounded-xl border border-stone-200 text-stone-800"
            aria-label="Shopping Cart"
          >
            <ShoppingCart className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="p-2 rounded-lg text-stone-700 hover:bg-stone-100"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-stone-200 bg-white px-4 py-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`block py-2 text-sm font-medium ${
                pathname === link.href ? "text-red-600 font-semibold" : "text-stone-700"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-stone-100 flex flex-col gap-2">
            {session ? (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2 text-sm font-medium rounded-lg border border-stone-300 text-stone-800 cursor-pointer"
              >
                Sign Out ({session.user.name})
              </button>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  onClick={() => setMobileOpen(false)}
                  className="w-full py-2 text-center text-sm font-medium rounded-lg border border-stone-300"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  onClick={() => setMobileOpen(false)}
                  className="w-full py-2 text-center text-sm font-semibold rounded-lg bg-red-600 text-white"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;