import { motion } from "framer-motion";
import { Check, Clock, MapPin, Truck } from "lucide-react";
import { useEffect, useState } from "react";
import type { Order } from "@shared/types";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { STAGES, cityLabel, etaDays, routeProgress, stageIndex, stageKey, stageLabel } from "@/lib/orders";

export function OrderTracker({ order }: { order: Order }) {
  const { t, language } = useT();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const index = stageIndex(order, now);
  const progress = routeProgress(order, now);
  const pct = Math.round(progress * 100);
  const current = stageKey(index);
  const cancelled = Boolean(order.cancelledAt);
  const days = etaDays(order.totalHours);
  const cityName = cityLabel(order.city, language);

  return (
    <div role="group" aria-label={t("orders.trackingAria", { id: order.id })} className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden />
          {t("orders.route", { city: cityName, km: order.distanceKm })}
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
          <Clock className="h-3.5 w-3.5 text-secondary" aria-hidden />
          {t("orders.progress", { pct })}
        </span>
      </div>

      <div className="relative h-9">
        <div className="absolute inset-x-0 top-3.5 h-1 rounded-full bg-white/10" aria-hidden />
        <motion.div
          className={cn(
            "absolute left-0 top-3.5 h-1 rounded-full",
            cancelled ? "bg-rose-400/70" : "bg-gradient-to-r from-primary to-secondary",
          )}
          animate={{ width: `${pct}%` }}
          transition={{ type: "tween", ease: "linear", duration: 0.9 }}
          aria-hidden
        />
        {STAGES.map((stage, i) => {
          const at = (i / (STAGES.length - 1)) * 100;
          const done = i < index || index === STAGES.length - 1;
          const isCurrent = i === index && !cancelled && index < STAGES.length - 1;
          return (
            <span
              key={stage}
              className={cn(
                "absolute top-2 grid h-4 w-4 -translate-x-1/2 place-items-center rounded-full border-2",
                done
                  ? "border-secondary bg-secondary text-secondary-foreground"
                  : isCurrent
                    ? "border-primary bg-background"
                    : "border-white/20 bg-background",
              )}
              style={{ left: `${at}%` }}
            >
              {isCurrent ? <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-primary/35" /> : null}
              {done ? <Check className="relative h-2.5 w-2.5" aria-hidden /> : null}
            </span>
          );
        })}
        <motion.div
          className="absolute top-0 -translate-x-1/2"
          animate={{ left: `${pct}%` }}
          transition={{ type: "tween", ease: "linear", duration: 0.9 }}
        >
          <span
            className={cn(
              "grid h-7 w-7 place-items-center rounded-full shadow-lg",
              cancelled ? "bg-rose-500 text-white" : "bg-primary text-primary-foreground",
            )}
          >
            <Truck className="h-3.5 w-3.5" aria-hidden />
          </span>
          <span className="sr-only">{t("orders.truck")}</span>
        </motion.div>
      </div>

      <ol className="grid grid-cols-5 gap-1 text-center text-[10px] leading-tight">
        {STAGES.map((stage, i) => (
          <li key={stage} className={cn(i <= index ? "text-foreground" : "text-muted-foreground/70", i === index && "font-semibold text-primary")}>
            {stageLabel(stage, language)}
          </li>
        ))}
      </ol>

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        {cancelled
          ? t("orders.cancelled")
          : current === "delivered"
            ? t("orders.delivered")
            : t("orders.arriving", { days: t(days === 1 ? "cart.day" : "cart.days", { n: days }) })}{" "}
        · {t("orders.etaNote", { km: order.distanceKm, city: cityName })}
      </p>
      <p className="text-[10.5px] leading-relaxed text-muted-foreground/70">{t("orders.note")}</p>
    </div>
  );
}
