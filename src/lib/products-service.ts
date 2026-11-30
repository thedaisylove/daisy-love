import { PRODUCTS } from "@/data/products";
import { supabase } from "@/lib/supabase";
import { Product } from "@/types/shop";

export interface DbProductRow {
  id: string;
  name: string;
  category: Product["category"];
  price: number;
  original_price: number | null;
  badge: string | null;
  pet_for: "all" | "dog" | "cat";
  customizable: boolean;
  rating: number;
  review_count: number;
  sizes: string[] | null;
  color_options: { name: string; hex: string }[] | null;
  image: string;
  description: string;
  materials: string;
  lead_time: string;
  care_note: string;
  is_active: boolean;
  created_at?: string;
}

export function mapDbRowToProduct(row: DbProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    price: Number(row.price),
    originalPrice: row.original_price ? Number(row.original_price) : undefined,
    badge: row.badge || undefined,
    petFor: row.pet_for,
    customizable: Boolean(row.customizable),
    rating: Number(row.rating || 5),
    reviewCount: Number(row.review_count || 0),
    sizes: Array.isArray(row.sizes) ? row.sizes : [],
    colorOptions:
      Array.isArray(row.color_options) && row.color_options.length > 0
        ? row.color_options
        : [{ name: "Pastel Lilac", hex: "#9D6AD2" }],
    image: row.image || "/products/collars.jpg",
    description: row.description,
    materials: row.materials,
    leadTime: row.lead_time,
    careNote: row.care_note,
  };
}

export function mapProductToDbRow(p: Product, isActive = true): DbProductRow {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    price: p.price,
    original_price: p.originalPrice ?? null,
    badge: p.badge ?? null,
    pet_for: p.petFor,
    customizable: p.customizable,
    rating: p.rating,
    review_count: p.reviewCount,
    sizes: p.sizes ?? [],
    color_options: p.colorOptions,
    image: p.image,
    description: p.description,
    materials: p.materials,
    lead_time: p.leadTime,
    care_note: p.careNote,
    is_active: isActive,
  };
}

export async function fetchStoreProducts(): Promise<Product[]> {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return PRODUCTS;
    }
    return (data as DbProductRow[]).map(mapDbRowToProduct);
  } catch {
    return PRODUCTS;
  }
}
