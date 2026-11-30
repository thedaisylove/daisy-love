"use client";

import React, { useEffect, useState } from "react";
import { ImagePlus, Loader2, Upload, X } from "lucide-react";
import { CATEGORIES } from "@/data/products";
import { supabase } from "@/lib/supabase";
import { DbProductRow } from "@/lib/products-service";
import { Product } from "@/types/shop";

interface ProductEditorModalProps {
  open: boolean;
  initialProduct: DbProductRow | null;
  onClose: () => void;
  onSaved: () => void;
}

const PRESET_IMAGES = [
  { label: "Collars & Bows", path: "/products/collars.jpg" },
  { label: "Name Tags", path: "/products/nametags.jpg" },
  { label: "Dog Tags", path: "/products/dogtags.jpg" },
  { label: "Paw Charms", path: "/products/paw-charms.jpg" },
  { label: "Room Decor", path: "/products/room-decor.jpg" },
  { label: "Wall Art & Frames", path: "/products/wallart.jpg" },
  { label: "Birthday Box", path: "/products/birthday-box.jpg" },
  { label: "Welcome Box", path: "/products/welcome-box.jpg" },
  { label: "Surprise Box", path: "/products/surprise-box.jpg" },
  { label: "Soft Toys", path: "/products/soft-toys.jpg" },
];

export function ProductEditorModal({
  open,
  initialProduct,
  onClose,
  onSaved,
}: ProductEditorModalProps) {
  const isEdit = Boolean(initialProduct);

  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Product["category"]>("color-collars-bows");
  const [price, setPrice] = useState("28");
  const [originalPrice, setOriginalPrice] = useState("");
  const [badge, setBadge] = useState("");
  const [petFor, setPetFor] = useState<"all" | "dog" | "cat">("all");
  const [customizable, setCustomizable] = useState(true);
  const [sizesText, setSizesText] = useState("Small, Medium, Large");
  const [colorsText, setColorsText] = useState(
    "Royal Lavender:#9D6AD2, Bubblegum Pink:#FF7EB9"
  );
  const [image, setImage] = useState("/products/collars.jpg");
  const [description, setDescription] = useState("");
  const [materials, setMaterials] = useState("");
  const [leadTime, setLeadTime] = useState("Handcrafted in 2–3 days");
  const [careNote, setCareNote] = useState("Spot clean gently and air dry.");
  const [isActive, setIsActive] = useState(true);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (initialProduct) {
      setId(initialProduct.id);
      setName(initialProduct.name);
      setCategory(initialProduct.category);
      setPrice(String(initialProduct.price));
      setOriginalPrice(
        initialProduct.original_price ? String(initialProduct.original_price) : ""
      );
      setBadge(initialProduct.badge || "");
      setPetFor(initialProduct.pet_for);
      setCustomizable(initialProduct.customizable);
      setSizesText((initialProduct.sizes || []).join(", "));
      setColorsText(
        (initialProduct.color_options || [])
          .map((c) => `${c.name}:${c.hex}`)
          .join(", ")
      );
      setImage(initialProduct.image);
      setDescription(initialProduct.description);
      setMaterials(initialProduct.materials);
      setLeadTime(initialProduct.lead_time);
      setCareNote(initialProduct.care_note);
      setIsActive(initialProduct.is_active);
    } else {
      setId(`dl-${Date.now().toString(36)}`);
      setName("");
      setCategory("color-collars-bows");
      setPrice("28");
      setOriginalPrice("");
      setBadge("Handmade");
      setPetFor("all");
      setCustomizable(true);
      setSizesText("Small, Medium, Large");
      setColorsText("Royal Lavender:#9D6AD2, Bubblegum Pink:#FF7EB9");
      setImage("/products/collars.jpg");
      setDescription("");
      setMaterials("Artisan pastel cotton, brass hardware");
      setLeadTime("Handcrafted in 2–3 days");
      setCareNote("Spot clean gently and air dry.");
      setIsActive(true);
    }
  }, [open, initialProduct]);

  if (!open) return null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);

    try {
      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `products/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from("product-images")
        .upload(filePath, file, { upsert: true });

      if (uploadErr) {
        setError(`Image upload failed: ${uploadErr.message}`);
      } else {
        const { data: pub } = supabase.storage
          .from("product-images")
          .getPublicUrl(filePath);
        if (pub?.publicUrl) {
          setImage(pub.publicUrl);
        }
      }
    } catch {
      setError("Could not upload image to Supabase Storage.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim() || saving) return;
    setSaving(true);
    setError(null);

    const parsedSizes = sizesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const parsedColors = colorsText
      .split(",")
      .map((entry) => {
        const [cName, cHex] = entry.split(":").map((x) => x.trim());
        if (!cName) return null;
        return { name: cName, hex: cHex || "#9D6AD2" };
      })
      .filter(Boolean) as { name: string; hex: string }[];

    const payload: DbProductRow = {
      id: id.trim() || `dl-${Date.now().toString(36)}`,
      name: name.trim(),
      category,
      price: Number(price) || 0,
      original_price: originalPrice.trim() ? Number(originalPrice) : null,
      badge: badge.trim() || null,
      pet_for: petFor,
      customizable,
      rating: initialProduct?.rating ?? 5.0,
      review_count: initialProduct?.review_count ?? 12,
      sizes: parsedSizes,
      color_options:
        parsedColors.length > 0
          ? parsedColors
          : [{ name: "Pastel Lilac", hex: "#9D6AD2" }],
      image: image.trim() || "/products/collars.jpg",
      description: description.trim(),
      materials: materials.trim(),
      lead_time: leadTime.trim(),
      care_note: careNote.trim(),
      is_active: isActive,
    };

    try {
      const { error: dbErr } = await supabase
        .from("products")
        .upsert(payload, { onConflict: "id" });

      if (dbErr) {
        setError(dbErr.message);
      } else {
        onSaved();
        onClose();
      }
    } catch {
      setError("Could not save product to Supabase.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#29173B]/45 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white shadow-2xl border border-[#6A329F]/15 p-6 sm:p-8"
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#6A329F]/10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FF7EB9]">
              Catalog Manager
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#6A329F]">
              {isEdit ? "Edit Product" : "Add New Product"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#FFF6FA] text-[#6A329F] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Image Upload & Preview */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center rounded-2xl bg-[#FFF6FA] p-4 border border-[#6A329F]/10">
            <div className="sm:col-span-4 aspect-[4/5] rounded-xl overflow-hidden bg-white border border-[#6A329F]/10">
              <img src={image} alt="Product preview" className="w-full h-full object-cover" />
            </div>

            <div className="sm:col-span-8 space-y-3">
              <label className="block text-xs font-semibold text-[#29173B]">
                Product Photo (Upload to Supabase Storage or Choose URL)
              </label>

              <div className="flex flex-wrap items-center gap-2">
                <label className="clay-btn-pink px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                  {uploading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" />
                      Upload Image
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>

                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setImage(e.target.value);
                  }}
                  className="px-3 py-2 rounded-full bg-white border border-[#6A329F]/15 text-xs font-semibold text-[#6A329F]"
                >
                  <option value="">Or pick studio preset...</option>
                  {PRESET_IMAGES.map((p) => (
                    <option key={p.path} value={p.path}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative">
                <ImagePlus className="w-4 h-4 text-[#6C5782] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://... or /products/collars.jpg"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#6A329F]/15 text-xs focus:outline-none focus:border-[#6A329F]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#29173B] mb-1">
                Product Name *
              </label>
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Daisy Gingham Bow Collar"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/15 text-sm focus:outline-none focus:border-[#6A329F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#29173B] mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Product["category"])}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/15 text-sm focus:outline-none focus:border-[#6A329F]"
              >
                {CATEGORIES.filter((c) => c.id !== "all").map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#29173B] mb-1">
                Price ($) *
              </label>
              <input
                required
                type="number"
                min="1"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/15 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#29173B] mb-1">
                Compare Price ($)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                placeholder="Optional"
                className="w-full px-3 py-2 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/15 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#29173B] mb-1">
                Badge
              </label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="Best Seller"
                className="w-full px-3 py-2 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/15 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#29173B] mb-1">
                Pet Type
              </label>
              <select
                value={petFor}
                onChange={(e) => setPetFor(e.target.value as "all" | "dog" | "cat")}
                className="w-full px-3 py-2 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/15 text-sm"
              >
                <option value="all">Dogs &amp; Cats</option>
                <option value="dog">Dogs Only</option>
                <option value="cat">Cats Only</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#29173B] mb-1">
              Description *
            </label>
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the craftsmanship and materials..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/15 text-sm focus:outline-none focus:border-[#6A329F]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#29173B] mb-1">
                Sizes (comma-separated)
              </label>
              <input
                type="text"
                value={sizesText}
                onChange={(e) => setSizesText(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/15 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#29173B] mb-1">
                Color Swatches (Name:#HEX, ...)
              </label>
              <input
                type="text"
                value={colorsText}
                onChange={(e) => setColorsText(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/15 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#29173B] mb-1">
                Materials
              </label>
              <input
                type="text"
                value={materials}
                onChange={(e) => setMaterials(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/15 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#29173B] mb-1">
                Crafting Lead Time
              </label>
              <input
                type="text"
                value={leadTime}
                onChange={(e) => setLeadTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/15 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#29173B] mb-1">
                Care Instructions
              </label>
              <input
                type="text"
                value={careNote}
                onChange={(e) => setCareNote(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/15 text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#29173B] cursor-pointer">
              <input
                type="checkbox"
                checked={customizable}
                onChange={(e) => setCustomizable(e.target.checked)}
                className="accent-[#6A329F] w-4 h-4"
              />
              Allow Custom Pet Name Input
            </label>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#29173B] cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="accent-[#6A329F] w-4 h-4"
              />
              Visible on Live Storefront
            </label>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#6A329F]/10">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full text-xs font-semibold text-[#6C5782] hover:bg-[#FFF6FA] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="clay-btn-pink px-6 py-2.5 rounded-full font-display text-sm font-semibold cursor-pointer"
            >
              {saving ? "Saving..." : isEdit ? "Save Changes" : "Publish Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
