"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { uploadImageToImgBB } from "@/lib/uploadImage";
import { createPizzaRequest } from "@/lib/pizzaApi";

const AddPizzaPage = () => {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Classic");
  const [size, setSize] = useState("Medium (12\")");
  const [price, setPrice] = useState("");
  const [toppings, setToppings] = useState("");
  const [description, setDescription] = useState("");
  const [photoFile, setPhotoFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isPending) {
      if (!session) {
        router.push("/sign-in");
      } else if (session.user.role !== "vendor" && session.user.role !== "admin") {
        toast.error("Only Vendor or Admin accounts can add pizzas.");
        router.push("/dashboard");
      }
    }
  }, [isPending, session, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!photoFile) {
      toast.error("Please select a pizza image to upload.");
      return;
    }

    setSubmitting(true);
    try {
      const imageUrl = await uploadImageToImgBB(photoFile);
      await createPizzaRequest({
        name,
        category,
        size,
        price: Number(price),
        image: imageUrl,
        toppings,
        description,
      });

      toast.success("Pizza added to the menu!");
      router.push("/manage-menu");
    } catch (err) {
      toast.error(err.message || "Failed to add pizza.");
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending || !session) {
    return <p className="p-10 text-center text-stone-600">Checking permissions...</p>;
  }

  return (
    <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">Add New Pizza</h1>
          <p className="text-sm text-stone-600">
            Upload a high-resolution pizza photo via ImgBB and publish it to the live menu.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Pizza Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Smoky BBQ Chicken Feast"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-stone-300 rounded-xl"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-stone-300 rounded-xl bg-white"
              >
                <option value="Classic">Classic</option>
                <option value="Meat Lovers">Meat Lovers</option>
                <option value="Veggie">Veggie</option>
                <option value="Specialty">Specialty</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">
                Size
              </label>
              <select
                value={size}
                onChange={(e) => setSize(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-stone-300 rounded-xl bg-white"
              >
                <option value={'Small (10")'}>Small (10&quot;)</option>
                <option value={'Medium (12")'}>Medium (12&quot;)</option>
                <option value={'Large (16")'}>Large (16&quot;)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">
                Price (USD) *
              </label>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                placeholder="16.99"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-stone-300 rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Toppings (comma-separated)
            </label>
            <input
              type="text"
              placeholder="Mozzarella, Grilled Chicken, Red Onions, BBQ Drizzle"
              value={toppings}
              onChange={(e) => setToppings(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-stone-300 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              placeholder="Describe the crust, sauce, and flavor profile..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-stone-300 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Pizza Photo (ImgBB Upload) *
            </label>
            <input
              type="file"
              accept="image/*"
              required
              onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
              className="w-full text-sm border border-stone-300 rounded-xl p-2"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold transition disabled:opacity-60 cursor-pointer"
          >
            {submitting ? "Uploading & Publishing..." : "Publish Pizza"}
          </button>
        </form>
      </div>
    </main>
  );
};

export default AddPizzaPage;