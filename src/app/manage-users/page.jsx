"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Search, Shield, Ban, CheckCircle2, Users } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import {
  fetchAllUsers,
  updateUserRoleRequest,
  toggleUserBlockRequest,
} from "@/lib/adminApi";

const ROLE_OPTIONS = ["customer", "vendor", "admin"];

const ManageUsersPage = () => {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    if (!isPending) {
      if (!session) {
        router.push("/sign-in");
      } else if (session.user.role !== "admin") {
        toast.error("Admin access required.");
        router.push("/dashboard");
      }
    }
  }, [isPending, session, router]);

  useEffect(() => {
    const loadUsers = async () => {
      if (!session || session.user.role !== "admin") return;
      setLoading(true);
      try {
        const data = await fetchAllUsers({ search, role: roleFilter });
        setUsers(data);
      } catch (err) {
        toast.error(err.message || "Unable to fetch users.");
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(loadUsers, 250);
    return () => clearTimeout(timer);
  }, [session, search, roleFilter]);

  const handleRoleChange = async (targetUser, nextRole) => {
    if (nextRole === targetUser.role) return;
    setBusyId(targetUser._id);
    try {
      const updated = await updateUserRoleRequest(targetUser._id, nextRole);
      setUsers((prev) =>
        prev.map((u) => (u._id === updated._id ? updated : u))
      );
      toast.success(`${targetUser.name} is now ${nextRole}`);
    } catch (err) {
      toast.error(err.message || "Failed to update role.");
    } finally {
      setBusyId(null);
    }
  };

  const handleBlockToggle = async (targetUser) => {
    const nextBlocked = !targetUser.isBlocked;
    const actionLabel = nextBlocked ? "Block" : "Unblock";
    const confirmed = window.confirm(
      `${actionLabel} ${targetUser.name} (${targetUser.email})?`
    );
    if (!confirmed) return;

    setBusyId(targetUser._id);
    try {
      const updated = await toggleUserBlockRequest(targetUser._id, nextBlocked);
      setUsers((prev) =>
        prev.map((u) => (u._id === updated._id ? updated : u))
      );
      toast.success(
        nextBlocked
          ? `${targetUser.name} has been blocked`
          : `${targetUser.name} has been unblocked`
      );
    } catch (err) {
      toast.error(err.message || "Failed to update user status.");
    } finally {
      setBusyId(null);
    }
  };

  if (isPending || (!session && loading)) {
    return <p className="p-10 text-center text-stone-600">Checking admin access...</p>;
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-red-600" />
            <span>Manage Users &amp; Roles</span>
          </h1>
          <p className="text-sm text-stone-600">
            Promote accounts to Vendor or Admin and block or restore user access.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-300 bg-white text-sm"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-sm font-medium capitalize"
          >
            <option value="all">All Roles</option>
            {ROLE_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Users Table */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-16 rounded-2xl bg-stone-200 animate-pulse" />
          ))}
        </div>
      ) : users.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-stone-600">
          No users matched your search filter.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500">
                <th className="py-3.5 px-4">User</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4 text-right">Access Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-sm">
              {users.map((user) => {
                const isSelf =
                  user._id === session?.user?.id || user.id === session?.user?.id;
                const isBusy = busyId === user._id;

                return (
                  <tr key={user._id} className="hover:bg-stone-50">
                    <td className="py-3.5 px-4 flex items-center gap-3">
                      {user.image ? (
                        <Image
                          src={user.image}
                          alt={user.name}
                          width={40}
                          height={40}
                          className="rounded-full object-cover border border-stone-200 shrink-0"
                        />
                      ) : (
                        <span className="w-10 h-10 rounded-full bg-red-100 text-red-700 font-bold flex items-center justify-center text-sm shrink-0">
                          {user.name?.charAt(0)?.toUpperCase() || "U"}
                        </span>
                      )}
                      <div>
                        <p className="font-semibold text-stone-900 flex items-center gap-2">
                          <span>{user.name}</span>
                          {isSelf && (
                            <span className="px-2 py-0.5 text-[11px] rounded-full bg-stone-200 text-stone-700">
                              You
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-stone-500">{user.email}</p>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      {user.isBlocked ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                          <Ban className="w-3.5 h-3.5" />
                          <span>Blocked</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Active</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <select
                        disabled={isSelf || isBusy}
                        value={user.role}
                        onChange={(e) => handleRoleChange(user, e.target.value)}
                        className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-semibold capitalize disabled:opacity-50"
                      >
                        {ROLE_OPTIONS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {isSelf ? (
                        <span className="inline-flex items-center gap-1 text-xs text-stone-400">
                          <Shield className="w-3.5 h-3.5" />
                          <span>Protected</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleBlockToggle(user)}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${
                            user.isBlocked
                              ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                              : "bg-red-50 hover:bg-red-100 text-red-700 border border-red-200"
                          }`}
                        >
                          {user.isBlocked ? "Unblock User" : "Block User"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
};

export default ManageUsersPage;