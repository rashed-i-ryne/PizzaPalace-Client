"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const ROLES = [
  { key: "customer", label: "Login as Customer" },
  { key: "vendor", label: "Login as Vendor" },
  { key: "admin", label: "Login as Admin" },
];

const DemoLoginButtons = () => {
  const router = useRouter();
  const [busyRole, setBusyRole] = useState(null);

  const handleDemoLogin = async (role) => {
    setBusyRole(role);
    try {
      const res = await fetch("/api/demo-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ role }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Demo login failed.");
      }

      toast.success(`Signed in as ${role}!`);
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      toast.error(err.message || "Unable to sign in with demo account.");
    } finally {
      setBusyRole(null);
    }
  };

  return (
    <div className="space-y-2.5 pt-2 border-t border-stone-200">
      <p className="text-xs font-semibold uppercase tracking-wide text-stone-500 text-center">
        1-Click Demo Access
      </p>
      <div className="grid grid-cols-1 gap-2">
        {ROLES.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            disabled={busyRole !== null}
            onClick={() => handleDemoLogin(key)}
            className="w-full py-2 rounded-xl border border-stone-300 bg-stone-50 hover:bg-stone-100 text-xs font-semibold text-stone-800 transition disabled:opacity-60 cursor-pointer"
          >
            {busyRole === key ? "Signing in..." : label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default DemoLoginButtons;