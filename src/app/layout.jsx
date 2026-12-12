import { Suspense } from "react";
import "./globals.css";
import { Toaster } from "sonner";
import { CartProvider } from "@/context/CartContext";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";

export const metadata = {
  title: "PizzaPalace | Wood-Fired Artisan Pizzas",
  description: "Order fresh artisan pizzas or manage your vendor menu on PizzaPalace.",
};

const RootLayout = ({ children }) => {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
        <CartProvider>
          <Suspense
            fallback={
              <header className="h-16 bg-white border-b border-stone-200" />
            }
          >
            <Navbar />
          </Suspense>
          <div className="flex-1">{children}</div>
          <Footer />
        </CartProvider>
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
};

export default RootLayout;