export const CATEGORIES = [
  "laptops",
  "smartphones",
  "headphones",
  "smartwatches",
  "cameras",
  "appliances",
  "clothing",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const TAGS = [
  "gaming",
  "coding",
  "camera",
  "battery",
  "lightweight",
  "student",
  "premium",
  "budget",
  "casual",
  "formal",
  "ethnic",
  "party",
  "winter",
  "running",
] as const;

export type Tag = (typeof TAGS)[number];

export type Specs = Record<string, string>;

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: Category;
  price: number;
  rating: number;
  tags: Tag[];
  specs: Specs;
  summary: string;
  colors?: string[];
  sizes?: string[];
  /** Real product photo; absent products fall back to the vector illustration. */
  imageUrl?: string | null;
  /** `sample` for the bundled catalogue, otherwise the retailer the price came from. */
  source?: string;
  /** ISO currency code of `price`. Prices are never converted between currencies. */
  currency?: string;
  /** Retailer listing the current price was read from. */
  productUrl?: string | null;
  /** When the current price was observed at the retailer. */
  priceUpdatedAt?: number | null;
}

/** One retailer listing. Unmatched listings are staged with a null productId. */
export interface RetailerOffer {
  id: string;
  productId: string | null;
  source: string;
  externalId: string;
  title: string;
  productUrl: string;
  imageUrl?: string | null;
  price: number;
  currency: string;
  inStock: boolean;
  status: "matched" | "pending" | "rejected";
  capturedAt: number;
  updatedAt: number;
}

/** A verified price observation. `isSample` rows never come from a retailer. */
export interface PriceHistoryRow {
  id: string;
  productId: string;
  source: string;
  price: number;
  currency: string;
  recordedAt: number;
  offerId?: string | null;
  isSample: boolean;
}

export interface Needs {
  query: string;
  category: Category | null;
  budget: number | null;
  tags: Tag[];
  keywords: string[];
  /** 0..1 — how sure we are the request is specific enough to recommend */
  confidence: number;
}

export interface ScoreBreakdown {
  needs: number;
  budget: number;
  rating: number;
  tagFit: number;
}

export interface ScoredProduct {
  product: Product;
  score: number;
  breakdown: ScoreBreakdown;
  reasons: string[];
}

export interface Recommendation extends ScoredProduct {
  aiReason?: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommendations?: Recommendation[];
  needs?: Needs | null;
  at: number;
}

export interface ChatResult {
  message: string;
  needs: Needs;
  recommendations: Recommendation[];
  clarifyingQuestion?: string | null;
  source: "llm" | "rules";
}

export interface Verdict {
  summary: string;
  pros: string[];
  cons: string[];
  pick: { productId: string; reason: string } | null;
  source: "llm" | "rules";
}

export interface WishlistRow {
  productId: string;
  addedAt: number;
}

export interface PriceAlert {
  productId: string;
  targetPrice: number;
  createdAt: number;
}

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  provider: "password" | "google";
  avatarUrl?: string | null;
}

export interface PricePoint {
  day: string;
  price: number;
}

export interface PriceHistory {
  productId: string;
  currentPrice: number;
  lowest: number;
  /** Day the lowest price was reached, ISO yyyy-mm-dd */
  lowestDay: string;
  highest: number;
  points: PricePoint[];
  dropped: boolean;
  /** `market` for observed retailer prices, `sample` for the illustrative curve. */
  source?: "market" | "sample";
  currency?: string;
}

/** One product in the cart, with its quantity. */
export interface CartLine {
  productId: string;
  qty: number;
}

/** One line of a placed order, with the price frozen at checkout. */
export interface OrderItem {
  productId: string;
  name: string;
  qty: number;
  price: number;
}

export type OrderStage = "placed" | "packed" | "shipped" | "out" | "delivered";

/** A placed order. `city` and `distanceKm` drive the delivery estimate. */
export interface Order {
  id: string;
  items: OrderItem[];
  total: number;
  city: string;
  distanceKm: number;
  /** Estimated hours from checkout to delivery, from the road distance. */
  totalHours: number;
  placedAt: number;
  etaAt: number;
  cancelledAt: number | null;
}
