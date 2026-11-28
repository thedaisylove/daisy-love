export type CategoryId =
  | "all"
  | "color-collars-bows"
  | "handmade-name-tags"
  | "handmade-dog-name-tags"
  | "paw-charms"
  | "pet-room-decor"
  | "wall-hangings-paw-paintings"
  | "birthday-boxes"
  | "welcome-pet-boxes"
  | "surprise-boxes"
  | "pet-photo-frames"
  | "memory-cards"
  | "pet-toys";

export interface CategoryInfo {
  id: CategoryId;
  label: string;
  shortLabel: string;
  emoji: string;
  accent: string;
  tagline: string;
}

export type TagShape = "paw" | "heart" | "bone" | "cloud";
export type PetSpecies = "dog" | "cat";
export type RimFinish = "gold" | "silver";

export interface TagColorOption {
  id: string;
  name: string;
  hex: string;
  textHex: string;
}

export interface CustomTagConfig {
  petName: string;
  species: PetSpecies;
  shape: TagShape;
  color: TagColorOption;
  rim: RimFinish;
}

export interface Product {
  id: string;
  name: string;
  category: Exclude<CategoryId, "all">;
  price: number;
  originalPrice?: number;
  badge?: string;
  petFor: "all" | "dog" | "cat";
  customizable: boolean;
  description: string;
  materials: string;
  leadTime: string;
  palette: {
    primary: string;
    secondary: string;
    accent: string;
  };
  motif:
    | "collar-bow"
    | "name-tag"
    | "dog-tag"
    | "paw-charm"
    | "room-decor"
    | "paw-painting"
    | "birthday-box"
    | "welcome-box"
    | "surprise-box"
    | "photo-frame"
    | "memory-card"
    | "soft-toy";
}

export interface CartItem {
  cartKey: string;
  productId: string;
  name: string;
  categoryLabel: string;
  price: number;
  quantity: number;
  petNameNote: string;
  palette: {
    primary: string;
    secondary: string;
    accent: string;
  };
  motif: Product["motif"];
  customTagMeta?: CustomTagConfig;
}
