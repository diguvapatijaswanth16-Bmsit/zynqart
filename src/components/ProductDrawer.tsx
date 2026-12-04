import { ArrowUpRight, BellRing, GitCompareArrows, Heart, ShoppingBag, Star, Store } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { MARKET_IMAGES } from "@shared/market-images";
import { priceHistory, scoreProduct } from "@shared/scoring";
import type { PriceHistory, Product, RetailerOffer } from "@shared/types";
import { api } from "@/lib/api";
import { Modal } from "./ui/overlay";
import { Badge, Input } from "./ui/primitives";
import { Button } from "./ui/button";
import { MatchRing } from "./MatchRing";
import { WhyPanel } from "./WhyPanel";
import { cn, inr, shortDay } from "@/lib/utils";
import { ProductImage } from "./ProductImage";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { useToast } from "./Toaster";

function formatDay(timestamp: number | null | undefined, lang: string, fallback: string): string {
  if (!timestamp) return fallback;
  const iso = new Date(timestamp).toISOString().slice(0, 10);
  return `${shortDay(iso, lang)} ${iso.slice(0, 4)}`;
}

export function ProductDrawer({
  product,
  onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
  const { needs, isSaved, toggleWishlist, compare, toggleCompare, addAlert, alerts, removeAlert, cart, addToCart } = useStore();
  const { t, language, spec: specLabel, colour: colourLabel, tag: tagLabel, cat, data } = useT();
  const { push } = useToast();
  const [target, setTarget] = useState("");
  const [detail, setDetail] = useState<{ offers: RetailerOffer[]; history: PriceHistory | null } | null>(null);

  useEffect(() => {
    if (product) setTarget(String(Math.round(product.price * 0.9)));
  }, [product]);

  useEffect(() => {
    if (!product) {
      setDetail(null);
      return;
    }
    let alive = true;
    api
      .productDetail(product.id)
      .then((result) => {
        if (alive) setDetail({ offers: result.offers ?? [], history: result.history ?? null });
      })
      .catch(() => {
        if (alive) setDetail(null);
      });
    return () => {
      alive = false;
    };
  }, [product]);

  const scored = useMemo(
    () =>
      product
        ? scoreProduct(product, needs ?? { query: "", category: product.category, budget: null, tags: [], keywords: [], confidence: 0 }, language)
        : null,
    [product, needs, language],
  );
  const observedHistory = detail?.history ?? null;
  const history = useMemo(
    () => observedHistory ?? (product ? priceHistory(product) : null),
    [observedHistory, product],
  );
  const offers = detail?.offers ?? [];
  const cheapest = offers.length ? offers.reduce((a, b) => (b.price < a.price ? b : a)) : null;
  const photoCredit = product ? MARKET_IMAGES[product.id] : undefined;
  const alert = product ? alerts.find((a) => a.productId === product.id) : undefined;

  if (!product || !scored) return null;
  const saved = isSaved(product.id);
  const inCompare = compare.includes(product.id);
  const inCart = cart.some((line) => line.productId === product.id);

  return (
    <Modal open={Boolean(product)} onOpenChange={(open) => (!open ? onClose() : undefined)} title={data(product.name)} description={`${product.brand} · ${cat(product.category)}`}>
      <div className="space-y-5">
        <div className="relative overflow-hidden rounded-2xl p-5" style={{ background: "#1b1b2e" }}>
          <ProductImage product={product} className="pointer-events-none absolute inset-y-0 right-0 w-3/5 opacity-55" showBrand={false} />
          <div className="absolute inset-0 bg-gradient-to-r from-[#151524] via-[#151524]/85 to-transparent" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-white/80">{product.brand}</p>
              <h2 className="mt-1 font-display text-xl font-semibold text-white">{data(product.name)}</h2>
              <p className="mt-2 text-2xl font-semibold text-white">{inr(product.price)}</p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-white/65">
                {product.source && product.source !== "sample"
                  ? t("drawer.marketUpdated", { date: formatDay(product.priceUpdatedAt, language, t("drawer.justNow")) })
                  : t("drawer.samplePrice")}
              </p>
              <p className="mt-1 inline-flex items-center gap-1 text-xs text-white/90">
                <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" aria-hidden />
                {product.rating.toFixed(1)} / 5 · {product.tags.map((tag) => tagLabel(tag)).join(" · ")}
              </p>
            </div>
            <div className="rounded-full bg-black/30 p-1.5 backdrop-blur">
              <MatchRing score={scored.score} size={64} />
            </div>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground">
          {language === "en" ? product.summary : scored.reasons[0]}
        </p>

        {offers.length ? (
          <div className="rounded-2xl border border-border/60 bg-white/[0.03] p-3.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <Store className="h-3.5 w-3.5 text-primary" aria-hidden /> {t("drawer.liveMarket")}
              </span>
              <span className="text-muted-foreground">
                {t("drawer.storesFrom", {
                  count: offers.length,
                  label: t(offers.length === 1 ? "drawer.store" : "drawer.stores"),
                  price: inr(cheapest?.price ?? product.price),
                })}
              </span>
            </div>
            <ul className="mt-2 divide-y divide-border/60">
              {offers.map((offer) => (
                <li key={offer.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <a
                    href={offer.productUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex min-w-0 items-center gap-1 truncate capitalize text-foreground/90 hover:text-primary"
                  >
                    <span className="truncate">{offer.source}</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden />
                  </a>
                  <span className="flex shrink-0 items-center gap-2">
                    {!offer.inStock ? <Badge>{t("drawer.outOfStock")}</Badge> : null}
                    {offer.id === cheapest?.id ? <Badge tone="success">{t("drawer.lowest")}</Badge> : null}
                    <span className="font-semibold">{inr(offer.price)}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
              {t("drawer.readFrom", { date: formatDay(offers[0]?.capturedAt, language, t("drawer.justNow")) })}
            </p>
          </div>
        ) : null}

        {photoCredit ? (
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            <a
              href={photoCredit.sourceUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="underline decoration-dotted hover:text-primary"
            >
              {t("drawer.photoBy", {
                title: photoCredit.title,
                creator: photoCredit.creator,
                license: photoCredit.license,
                provider: photoCredit.provider,
              })}
            </a>
          </p>
        ) : null}

        {product.colors?.length || product.sizes?.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {product.colors?.length ? (
              <div>
                <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">{t("drawer.colours")}</p>
                <div className="flex flex-wrap gap-1.5">
                  {product.colors.map((c) => (
                    <Badge key={c}>{colourLabel(c)}</Badge>
                  ))}
                </div>
              </div>
            ) : null}
            {product.sizes?.length ? (
              <div>
                <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">{t("drawer.sizes")}</p>
                <div className="flex flex-wrap gap-1.5">
                  {product.sizes.map((s) => (
                    <Badge key={s} tone="primary">
                      {data(s)}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        <WhyPanel reasons={scored.reasons} breakdown={scored.breakdown} defaultOpen />

        <div>
          <h3 className="mb-2 font-display text-sm font-semibold">{t("drawer.specs")}</h3>
          <dl className="overflow-hidden rounded-2xl border border-border/60">
            {Object.entries(product.specs).map(([key, value], index) => (
              <div
                key={key}
                className={cn("grid grid-cols-[minmax(0,40%)_1fr] gap-3 px-3.5 py-2.5 text-sm", index % 2 === 0 ? "bg-white/[0.03]" : "")}
              >
                <dt className="text-muted-foreground">{specLabel(key)}</dt>
                <dd className="font-medium">{data(value)}</dd>
              </div>
            ))}
          </dl>
        </div>

        {history ? (
          <div className="rounded-2xl border border-border/60 bg-white/[0.03] p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <BellRing className="h-3.5 w-3.5 text-primary" aria-hidden /> {t("drawer.priceWatch")}
              </span>
              {history.dropped ? <Badge tone="success">{t("drawer.atLowest")}</Badge> : null}
            </div>
            <dl className="mt-2.5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-white/[0.04] px-2 py-2">
                <dt className="text-[10px] uppercase tracking-wide text-muted-foreground">{t("drawer.today")}</dt>
                <dd className="text-[13px] font-semibold">{inr(product.price)}</dd>
              </div>
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2 py-2">
                <dt className="text-[10px] uppercase tracking-wide text-emerald-300/90">{t("drawer.lowestReached")}</dt>
                <dd className="text-[13px] font-semibold text-emerald-300">{inr(history.lowest)}</dd>
              </div>
              <div className="rounded-xl bg-white/[0.04] px-2 py-2">
                <dt className="text-[10px] uppercase tracking-wide text-muted-foreground">{t("drawer.high30")}</dt>
                <dd className="text-[13px] font-semibold">{inr(history.highest)}</dd>
              </div>
            </dl>
            {observedHistory ? null : (
              <p className="mt-2 text-[11px] text-muted-foreground/80">{t("drawer.illustrative")}</p>
            )}
            <p className="mt-2 text-[11px] text-muted-foreground">
              {history.dropped
                ? t("drawer.lowestToday", { price: inr(product.price) })
                : t("drawer.lowestWas", {
                    lowest: inr(history.lowest),
                    day: shortDay(history.lowestDay, language),
                    pct: Math.round(((product.price - history.lowest) / product.price) * 100),
                  })}
            </p>
            <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
              <Input
                type="number"
                inputMode="numeric"
                min={1}
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                aria-label={t("drawer.targetPrice")}
                className="sm:max-w-[10rem]"
              />
              {alert ? (
                <Button
                  variant="outline"
                  onClick={() => {
                    void removeAlert(product.id);
                    push({ title: t("drawer.alertRemoved") });
                  }}
                >
                  {t("drawer.removeAlert", { price: inr(alert.targetPrice) })}
                </Button>
              ) : (
                <Button
                  onClick={() => {
                    const value = Number(target);
                    if (!Number.isFinite(value) || value <= 0) {
                      push({ title: t("drawer.invalidTarget"), variant: "error" });
                      return;
                    }
                    void addAlert(product, value);
                  }}
                >
                  {t("drawer.alertAt")}
                </Button>
              )}
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <Button onClick={() => addToCart(product)}>
            <ShoppingBag className="h-4 w-4" aria-hidden />
            {t(inCart ? "cart.inCart" : "cart.add")}
          </Button>
          <Button variant={saved ? "outline" : "secondary"} onClick={() => void toggleWishlist(product)}>
            <Heart className={cn("h-4 w-4", saved && "fill-current")} aria-hidden />
            {t(saved ? "drawer.savedWishlist" : "drawer.addWishlist")}
          </Button>
          <Button variant={inCompare ? "secondary" : "outline"} onClick={() => toggleCompare(product.id)}>
            <GitCompareArrows className="h-4 w-4" aria-hidden />
            {t(inCompare ? "drawer.inComparison" : "drawer.addCompare")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
