import { Package, ShoppingBag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge, EmptyState, GlassCard, SectionHeading } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { OrderTracker } from "@/components/OrderTracker";
import { SupportBot } from "@/components/SupportBot";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { inr } from "@/lib/utils";
import { etaDays, placedDate, stageIndex, stageKey } from "@/lib/orders";

export default function OrdersPage() {
  const { orders, cancelOrder } = useStore();
  const { t, data, language } = useT();
  const navigate = useNavigate();
  const now = Date.now();

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow={t("orders.eyebrow")}
        title={t("orders.title")}
        description={t("orders.desc")}
        action={<Badge tone="primary">{t("orders.items", { n: orders.length })}</Badge>}
      />

      {orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-5 w-5" />}
          title={t("orders.emptyTitle")}
          description={t("orders.emptyDesc")}
          action={
            <Button onClick={() => navigate("/cart")}>
              <ShoppingBag className="h-4 w-4" aria-hidden /> {t("orders.emptyAction")}
            </Button>
          }
        />
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => {
            const index = stageIndex(order, now);
            const stage = stageKey(index);
            const days = etaDays(order.totalHours);
            const cancelled = Boolean(order.cancelledAt);
            return (
              <li key={order.id}>
                <GlassCard className="space-y-4 p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-display text-sm font-semibold">
                        {t("orders.order")} {order.id}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {t("orders.placedOn", { date: placedDate(order.placedAt, language) })}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {cancelled ? (
                        <Badge tone="warning">{t("orders.cancelled")}</Badge>
                      ) : stage === "delivered" ? (
                        <Badge tone="success">{t("orders.delivered")}</Badge>
                      ) : (
                        <Badge tone="primary">
                          {t("orders.arriving", { days: t(days === 1 ? "cart.day" : "cart.days", { n: days }) })}
                        </Badge>
                      )}
                      <Badge>{t("orders.items", { n: order.items.reduce((count, item) => count + item.qty, 0) })}</Badge>
                    </div>
                  </div>

                  <ul className="flex flex-wrap gap-1.5">
                    {order.items.map((item) => (
                      <li key={item.productId} className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[11px]">
                        {data(item.name)} × {item.qty}
                      </li>
                    ))}
                  </ul>

                  <OrderTracker order={order} />

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
                    <p className="text-sm">
                      <span className="text-muted-foreground">{t("orders.total")} </span>
                      <span className="font-display font-semibold text-primary">{inr(order.total)}</span>
                    </p>
                    {!cancelled && stage !== "delivered" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        aria-label={t("orders.cancelAria", { id: order.id })}
                        onClick={() => cancelOrder(order.id)}
                      >
                        {t("orders.cancel")}
                      </Button>
                    ) : null}
                  </div>
                </GlassCard>
              </li>
            );
          })}
        </ul>
      )}

      <SupportBot />
    </div>
  );
}
