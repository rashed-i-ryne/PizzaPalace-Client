"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { uploadImageToImgBB } from "@/lib/uploadImage";
import {
  fetchPizzas,
  updatePizzaRequest,
  deletePizzaRequest,
} from "@/lib/pizzaApi";

const ManageMenuPage = () => {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingPizza, setEditingPizza] = useState(null);
  const [newPhotoFile, setNewPhotoFile] = useState(null);
  const [saving, setSaving] = useState(false);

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
    const loadItems = async () => {
      if (!session) return;
      try {
        const all = await fetchPizzas();
        const visible =
          session.user.role === "admin"
            ? all
            : all.filter((item) => item.createdBy === session.user.id);
        setPizzas(visible);
      } catch (err) {
        toast.error(err.message || "Failed to load menu items.");
      } finally {
        setLoading(false);
      }
    };
    loadItems();
  }, [session]);

  const openEditModal = (pizza) => {
    setNewPhotoFile(null);
    setEditingPizza({
      ...pizza,
      toppingsText: Array.isArray(pizza.toppings) ? pizza.toppings.join(", ") : "",
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingPizza) return;
    setSaving(true);

    try {
      let imageUrl = editingPizza.image;
      if (newPhotoFile) {
        imageUrl = await uploadImageToImgBB(newPhotoFile);
      }

      const updated = await updatePizzaRequest(editingPizza._id, {
        name: editingPizza.name,
        category: editingPizza.category,
        size: editingPizza.size,
        price: Number(editingPizza.price),
        image: imageUrl,
        toppings: editingPizza.toppingsText,
        description: editingPizza.description,
      });

      setPizzas((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      toast.success("Pizza updated successfully");
      setEditingPizza(null);
    } catch (err) {
      toast.error(err.message || "Failed to update pizza.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    const confirmed = window.confirm(`Delete "${name}" from the menu?`);
    if (!confirmed) return;

    try {
      await deletePizzaRequest(id);
      setPizzas((prev) => prev.filter((item) => item._id !== id));
      toast.success("Pizza deleted");
    } catch (err) {
      toast.error(err.message || "Failed to delete pizza.");
    }
  };

  if (isPending || loading) {
    return <p className="p-10 text-center text-stone-600">Loading menu manager...</p>;
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">Manage Menu Items</h1>
          <p className="text-sm text-stone-600">
            Edit pricing, swap ImgBB photos, or remove pizzas from your catalog.
          </p>
        </div>
        <Link
          href="/add-pizza"
          className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Pizza</span>
        </Link>
      </div>

      {pizzas.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center space-y-3">
          <p className="text-stone-600">You haven&apos;t created any pizzas yet.</p>
          <Link
            href="/add-pizza"
            className="inline-block px-5 py-2.5 rounded-lg bg-stone-900 text-white text-sm font-medium"
          >
            Create Your First Pizza
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-xs uppercase text-stone-500 bg-stone-50">
                <th className="py-3.5 px-4">Pizza</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Size</th>
                <th className="py-3.5 px-4">Price</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-sm">
              {pizzas.map((pizza) => (
                <tr key={pizza._id} className="hover:bg-stone-50">
                  <td className="py-3.5 px-4 flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-stone-100 shrink-0">
                      <Image
                        src={pizza.image}
                        alt={pizza.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <span className="font-semibold text-stone-900">{pizza.name}</span>
                  </td>
                  <td className="py-3.5 px-4 text-stone-600">{pizza.category}</td>
                  <td className="py-3.5 px-4 text-stone-600">{pizza.size}</td>
                  <td className="py-3.5 px-4 font-bold text-stone-900">
                    ${Number(pizza.price).toFixed(2)}
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(pizza)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(pizza._id, pizza.name)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Modal */}
      {editingPizza && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-stone-900">Edit Pizza</h2>
              <button
                type="button"
                onClick={() => setEditingPizza(null)}
                className="p-1.5 rounded-lg hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-3.5">
              <input
                type="text"
                required
                value={editingPizza.name}
                onChange={(e) =>
                  setEditingPizza({ ...editingPizza, name: e.target.value })
                }
                className="w-full px-3.5 py-2 border border-stone-300 rounded-xl"
              />

              <div className="grid grid-cols-3 gap-3">
                <select
                  value={editingPizza.category}
                  onChange={(e) =>
                    setEditingPizza({ ...editingPizza, category: e.target.value })
                  }
                  className="px-3 py-2 border border-stone-300 rounded-xl bg-white text-sm"
                >
                  <option value="Classic">Classic</option>
                  <option value="Meat Lovers">Meat Lovers</option>
                  <option value="Veggie">Veggie</option>
                  <option value="Specialty">Specialty</option>
                </select>

                <select
                  value={editingPizza.size}
                  onChange={(e) =>
                    setEditingPizza({ ...editingPizza, size: e.target.value })
                  }
                  className="px-3 py-2 border border-stone-300 rounded-xl bg-white text-sm"
                >
                  <option value={'Small (10")'}>Small (10&quot;)</option>
                  <option value={'Medium (12")'}>Medium (12&quot;)</option>
                  <option value={'Large (16")'}>Large (16&quot;)</option>
                </select>

                <input
                  type="number"
                  step="0.01"
                  required
                  value={editingPizza.price}
                  onChange={(e) =>
                    setEditingPizza({ ...editingPizza, price: e.target.value })
                  }
                  className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
                />
              </div>

              <input
                type="text"
                placeholder="Toppings (comma-separated)"
                value={editingPizza.toppingsText}
                onChange={(e) =>
                  setEditingPizza({ ...editingPizza, toppingsText: e.target.value })
                }
                className="w-full px-3.5 py-2 border border-stone-300 rounded-xl text-sm"
              />

              <textarea
                rows={3}
                value={editingPizza.description}
                onChange={(e) =>
                  setEditingPizza({ ...editingPizza, description: e.target.value })
                }
                className="w-full px-3.5 py-2 border border-stone-300 rounded-xl text-sm"
              />

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Replace Photo (Optional — ImgBB)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setNewPhotoFile(e.target.files?.[0] || null)}
                  className="w-full text-xs border border-stone-300 rounded-xl p-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingPizza(null)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

export default ManageMenuPage;