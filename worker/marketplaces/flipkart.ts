import type { Env } from "../env";
import type { MarketplaceOffer } from "../../shared/types";

type UnknownRecord = Record<string, unknown>;

function record(value: unknown): UnknownRecord {
  return value && typeof value === "object" && !Array.isArray(value) ? value as UnknownRecord : {};
}

function amount(value: unknown): number | null {
  const raw = record(value).amount ?? value;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function trustedUrl(value: unknown, allowedSuffixes: string[]): string | null {
  if (typeof value !== "string" || value.length > 2048) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    const host = url.hostname.toLowerCase();
    if (!allowedSuffixes.some((suffix) => host === suffix || host.endsWith("." + suffix))) return null;
    url.protocol = "https:";
    return url.toString();
  } catch {
    return null;
  }
}

export function flipkartConfigured(env: Env): boolean {
  return Boolean(env.FLIPKART_AFFILIATE_ID?.trim() && env.FLIPKART_AFFILIATE_TOKEN?.trim());
}

/** Searches the documented Flipkart Affiliate keyword endpoint. Credentials stay on the Worker. */
export async function searchFlipkart(env: Env, query: string, resultCount = 10): Promise<MarketplaceOffer[]> {
  if (!flipkartConfigured(env)) throw new Error("Flipkart Affiliate API is not configured");

  const url = new URL("https://affiliate-api.flipkart.net/affiliate/search/json");
  url.searchParams.set("query", query);
  url.searchParams.set("resultCount", String(Math.max(1, Math.min(10, resultCount))));

  const response = await fetch(url, {
    headers: {
      "Fk-Affiliate-Id": env.FLIPKART_AFFILIATE_ID!,
      "Fk-Affiliate-Token": env.FLIPKART_AFFILIATE_TOKEN!,
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(9000),
  });
  if (!response.ok) throw new Error("Flipkart Affiliate API request failed");

  const payload = record(await response.json());
  const rows = Array.isArray(payload.productInfoList) ? payload.productInfoList : [];
  const fetchedAt = new Date().toISOString();

  return rows.flatMap((row): MarketplaceOffer[] => {
    const item = record(row);
    const base = record(item.productBaseInfo);
    const attrs = record(base.productAttributes);
    const identifier = record(base.productIdentifier);
    const title = typeof attrs.title === "string" ? attrs.title.trim() : "";
    const productId = typeof identifier.productId === "string" ? identifier.productId : "";
    const sellingPrice = amount(attrs.sellingPrice);
    const mrp = amount(attrs.maximumRetailPrice);
    const productUrl = trustedUrl(attrs.productUrl, ["flipkart.com"]);
    const imageUrls = record(attrs.imageUrls);
    const imageUrl = trustedUrl(
      imageUrls["400x400"] ?? imageUrls["200x200"] ?? imageUrls.unknown,
      ["flixcart.com", "fkcdn.com"],
    );
    const brand = typeof attrs.productBrand === "string" && attrs.productBrand.trim()
      ? attrs.productBrand.trim()
      : "Unknown brand";

    if (!title || !productId || !sellingPrice || !productUrl) return [];
    return [{
      id: productId,
      retailer: "Flipkart",
      title,
      brand,
      price: sellingPrice,
      mrp,
      currency: "INR",
      imageUrl,
      productUrl,
      inStock: attrs.inStock === true,
      fetchedAt,
      source: "flipkart-affiliate",
    }];
  });
}
