import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge, EmptyState, GlassCard, SectionHeading, Select } from "@/components/ui/primitives";
import { ProductImage } from "@/components/ProductImage";
import { ProductDrawer } from "@/components/ProductDrawer";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { inr } from "@/lib/utils";
import { ORDER_CITIES, cityLabel, cityOf, deliveryHours, etaText } from "@/lib/orders";

export default function CartPage() {
  const { products, cart, cartCount, setCartQty, removeFromCart, city, setCity, placeOrder, user } = useStore();
  const { t, data, language } = useT();
  const navigate = useNavigate();
  const [openProductId, setOpenProductId] = useState<string | null>(null);

  const rows = cart.flatMap((line) => {
    const product = products.find((p) => p.id === line.productId);
    return product ? [{ line, product }] : [];
  });

  const subtotal = rows.reduce((sum, row) => sum + row.product.price * row.line.qty, 0);
  const destination = cityOf(city);
  const cityName = cityLabel(destination.id, language);
  const eta = etaText(deliveryHours(destination.km), language);

  const place = () => {
    const order = placeOrder();
    if (order) navigate("/orders");
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow={t("cart.eyebrow")}
        title={t("cart.title")}
        description={t("cart.desc")}
        action={<Badge tone="primary">{t("cart.items", { n: cartCount })}</Badge>}
      />

      {rows.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-5 w-5" />}
          title={t("cart.emptyTitle")}
          description={t("cart.emptyDesc")}
          action={<Button onClick={() => navigate("/explore")}>{t("cart.explore")}</Button>}
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_21rem]">
          <ul className="space-y-3">
            {rows.map(({ line, product }) => (
              <li key={line.productId}>
                <GlassCard className="flex flex-wrap items-center gap-3 p-3">
                  <button
                    type="button"
                    onClick={() => setOpenProductId(product.id)}
                    className="shrink-0 overflow-hidden rounded-xl"
                    aria-label={t("wishlist.view", { name: data(product.name) })}
                  >
                    <ProductImage product={product} className="h-16 w-16" showBrand={false} />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium">{data(product.name)}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {product.brand} · {inr(product.price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 rounded-full border border-border/70 p-1" aria-label={t("cart.qty")}>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={t("cart.decrease", { name: data(product.name) })}
                      onClick={() => setCartQty(product.id, line.qty - 1)}
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden />
                    </Button>
                    <span className="w-6 text-center text-xs font-semibold tabular-nums">{line.qty}</span>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={t("cart.increase", { name: data(product.name) })}
                      onClick={() => setCartQty(product.id, line.qty + 1)}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden />
                    </Button>
                  </div>
                  <p className="w-20 text-right text-[13px] font-semibold text-primary">{inr(product.price * line.qty)}</p>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    className="text-rose-300 hover:bg-rose-500/15"
                    aria-label={t("cart.remove", { name: data(product.name) })}
                    onClick={() => removeFromCart(product.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  </Button>
                </GlassCard>
              </li>
            ))}
          </ul>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <GlassCard className="space-y-4 p-4">
              <div>
                <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">{t("cart.deliverTo")}</p>
                <label htmlFor="cart-city" className="sr-only">
                  {t("cart.city")}
                </label>
                <Select id="cart-city" value={city} onChange={(event) => setCity(event.target.value)} aria-label={t("cart.cityAria")}>
                  {ORDER_CITIES.map((option) => (
                    <option key={option.id} value={option.id}>
                      {cityLabel(option.id, language)}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="flex items-start gap-2 rounded-xl border border-primary/25 bg-primary/10 px-3 py-2.5">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{t("cart.eta")}</p>
                  <p className="text-[12.5px] font-medium leading-snug">
                    {t("cart.etaValue", { days: eta, city: cityName, km: destination.km })}
                  </p>
                </div>
              </div>

              <dl className="space-y-1.5 border-t border-border/60 pt-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">{t("cart.subtotal")}</dt>
                  <dd className="font-medium">{inr(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">{t("cart.delivery")}</dt>
                  <dd className="font-medium text-emerald-300">{t("cart.free")}</dd>
                </div>
                <div className="flex justify-between border-t border-border/60 pt-2 text-base">
                  <dt className="font-semibold">{t("cart.total")}</dt>
                  <dd className="font-display font-semibold text-primary">{inr(subtotal)}</dd>
                </div>
              </dl>

              <Button className="w-full" size="lg" onClick={place}>
                {t("cart.placeOrder")} <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
              {!user ? <p className="text-[11px] leading-relaxed text-muted-foreground">{t("cart.signInHint")}</p> : null}
            </GlassCard>
          </aside>
        </div>
      )}

      <ProductDrawer product={products.find((p) => p.id === openProductId) ?? null} onClose={() => setOpenProductId(null)} />
    </div>
  );
}
