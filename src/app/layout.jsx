import "./globals.css";
import { Toaster } from "sonner";

export const metadata = {
  title: "Full-Stack Starter",
  description: "Next.js + Express + Better Auth + Stripe",
};

const RootLayout = ({ children }) => {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-gray-50 text-gray-900">
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
};

export default RootLayout;