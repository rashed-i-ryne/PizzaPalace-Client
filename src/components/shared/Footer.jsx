import Link from "next/link";
import { Pizza } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-stone-900 text-stone-300 mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-white font-bold text-lg">
          <Pizza className="w-5 h-5 text-red-500" />
          <span>PizzaPalace</span>
        </div>
        <p className="text-xs text-stone-400">
          Wood-fired artisan pizzas crafted fresh to order.
        </p>
        <div className="flex gap-5 text-sm">
          <Link href="/" className="hover:text-white">
            Home
          </Link>
          <Link href="/menu" className="hover:text-white">
            Menu
          </Link>
          <Link href="/dashboard" className="hover:text-white">
            Dashboard
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;