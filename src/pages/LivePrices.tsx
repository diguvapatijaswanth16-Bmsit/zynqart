import { useEffect, useState, type FormEvent } from "react";
import { ExternalLink, ImageOff, Loader2, Search, ShieldCheck, WifiOff } from "lucide-react";
import type { MarketplaceOffer } from "@shared/types";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge, GlassCard, Input, SectionHeading } from "@/components/ui/primitives";

function rupees(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

export default function LivePricesPage() {
  const [query, setQuery] = useState("");
  const [offers, setOffers] = useState<MarketplaceOffer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connected, setConnected] = useState<boolean | null>(null);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);

  useEffect(() => {
    api.marketplaceStatus()
      .then((status) => setConnected(status.providers.flipkart))
      .catch(() => setConnected(false));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = query.trim();
    if (term.length < 2) {
      setError("Enter at least two characters.");
      return;
    }
    setLoading(true);
    setError(null);
    setOffers([]);
    setFetchedAt(null);
    try {
      const result = await api.marketplaceSearch(term);
      setOffers(result.offers);
      setFetchedAt(result.fetchedAt);
      setConnected(true);
      if (!result.offers.length) setError("No retailer listings were returned for that search.");
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Live retailer search failed.";
      setError(message);
      if (message.toLowerCase().includes("not connected") || message.toLowerCase().includes("not configured")) {
        setConnected(false);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Verified retailer feed"
        title="Live product prices"
        description="Search Flipkart's authorised affiliate catalogue to see the product photo and listed selling price returned by the retailer feed."
      />

      <GlassCard className="space-y-4 p-4 sm:p-5">
        <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={80}
            placeholder="Search a product, e.g. iPhone 15 128GB"
            aria-label="Search retailer products"
          />
          <Button type="submit" disabled={loading || query.trim().length < 2} className="shrink-0">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Search className="h-4 w-4" aria-hidden />}
            {loading ? "Searching…" : "Search prices"}
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Badge tone={connected ? "success" : "warning"}>
            {connected ? "Flipkart API configured" : "Flipkart API not configured"}
          </Badge>
          <Badge tone="default">Amazon API not connected</Badge>
        </div>

        {connected === false ? (
          <div className="flex gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm">
            <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden />
            <div>
              <p className="font-medium">Live retailer access still needs credentials.</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Configure FLIPKART_AFFILIATE_ID and FLIPKART_AFFILIATE_TOKEN as server-side Cloudflare Worker secrets. Never paste them into the website or GitHub source files.
              </p>
            </div>
          </div>
        ) : null}
        {error ? <p role="status" className="text-sm text-amber-300">{error}</p> : null}
      </GlassCard>

      {offers.length > 0 ? (
        <section className="space-y-3" aria-label="Live Flipkart offers">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold">{offers.length} retailer results</h2>
            {fetchedAt ? <p className="text-xs text-muted-foreground">Feed fetched {new Date(fetchedAt).toLocaleString("en-IN")}</p> : null}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => (
              <GlassCard key={offer.id} className="flex flex-col gap-3 p-4">
                <div className="grid h-48 place-items-center overflow-hidden rounded-xl bg-white p-3">
                  {offer.imageUrl ? (
                    <img src={offer.imageUrl} alt={offer.title} loading="lazy" className="h-full max-w-full object-contain" />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-slate-500">
                      <ImageOff className="h-8 w-8" aria-hidden />
                      <span className="text-xs">Photo unavailable</span>
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{offer.brand} · {offer.retailer}</p>
                  <h3 className="line-clamp-2 min-h-10 text-sm font-semibold">{offer.title}</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-xl font-bold text-primary">{rupees(offer.price)}</span>
                    {offer.mrp && offer.mrp > offer.price ? (
                      <span className="text-xs text-muted-foreground line-through">{rupees(offer.mrp)}</span>
                    ) : null}
                  </div>
                  <Badge tone={offer.inStock ? "success" : "warning"}>{offer.inStock ? "In stock in feed" : "Stock not confirmed"}</Badge>
                </div>
                <a
                  href={offer.productUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
                >
                  Check retailer listing <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </a>
                <p className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                  <ShieldCheck className="h-3 w-3" aria-hidden />
                  Flipkart Affiliate feed · {new Date(offer.fetchedAt).toLocaleTimeString("en-IN")}
                </p>
              </GlassCard>
            ))}
          </div>
        </section>
      ) : null}

      <div className="flex gap-3 rounded-2xl border border-border/60 bg-background/40 p-4 text-xs leading-relaxed text-muted-foreground">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden />
        <p>
          The existing Explore catalogue contains sample prices and illustrations. This page shows retailer-feed photos and prices only when the affiliate API is configured. The retailer's checkout page is the final authority for price, delivery charges and availability.
        </p>
      </div>
    </div>
  );
}
