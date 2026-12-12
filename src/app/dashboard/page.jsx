"use client";

import { useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";

const DashboardPage = () => {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/sign-in");
    }
  }, [isPending, session, router]);

  const handleLogout = async () => {
    await signOut();
    router.push("/sign-in");
  };

  if (isPending || !session) {
    return <p className="p-8 text-center">Loading session...</p>;
  }

  return (
    <main className="max-w-xl mx-auto p-6">
      <div className="bg-white p-6 rounded-2xl border shadow-sm space-y-4">
        <div className="flex items-center gap-4">
          {session.user.image && (
            <Image
              src={session.user.image}
              alt={session.user.name || "User avatar"}
              width={56}
              height={56}
              className="rounded-full object-cover border"
            />
          )}
          <div>
            <h1 className="text-xl font-bold">{session.user.name}</h1>
            <p className="text-sm text-gray-600">{session.user.email}</p>
          </div>
        </div>

        <div className="text-sm text-gray-700 space-y-1">
          <p>
            Role: <span className="font-semibold capitalize">{session.user.role}</span>
          </p>
          <p>
            Plan: <span className="font-semibold uppercase">{session.user.subscriptionPlan}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="px-4 py-2 border rounded-lg font-medium hover:bg-gray-100 cursor-pointer"
        >
          Sign Out
        </button>
      </div>
    </main>
  );
};

export default DashboardPage;