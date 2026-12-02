import db from "@/db";
import { order, store } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const reference = params.get("reference") ?? "";
  const orderId = params.get("orderId") ?? "";
  const storeSlug = params.get("storeSlug") ?? "";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(reference) || !orderId || !/^[a-zA-Z0-9-]{1,100}$/.test(storeSlug)) {
    return new NextResponse("Invalid payment confirmation", { status: 400 });
  }
  if (!appUrl) return new NextResponse("Application URL is not configured", { status: 503 });
  try {
    const existing = await db.query.order.findFirst({
      where: and(eq(order.id, orderId), eq(order.paymentReference, reference)),
      columns: { id: true, total: true, storeId: true, paymentStatus: true },
    });
    if (!existing) return new NextResponse("Order not found", { status: 404 });
    const storeInfo = await db.query.store.findFirst({
      where: and(eq(store.id, existing.storeId), eq(store.slug, storeSlug)),
      columns: { slug: true },
    });
    if (!storeInfo) return new NextResponse("Store not found", { status: 404 });
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) return new NextResponse("Payment verification is not configured", { status: 503 });
    const verifyUrl = "https://api.paystack.co/transaction/verify/" + encodeURIComponent(reference);
    const response = await fetch(verifyUrl, { headers: { Authorization: "Bearer " + secret }, cache: "no-store" });
    if (!response.ok) return new NextResponse("Payment verification failed", { status: 502 });
    const result = await response.json();
    if (result?.status !== true || result?.data?.status !== "success" ||
        result?.data?.reference !== reference || Number(result?.data?.amount) !== existing.total * 100) {
      return new NextResponse("Payment verification failed", { status: 400 });
    }
    if (existing.paymentStatus === "PENDING") {
      await db.update(order).set({ paymentStatus: "PAID" })
        .where(and(eq(order.id, existing.id), eq(order.paymentStatus, "PENDING")));
    }
    const base = new URL(appUrl);
    if (base.protocol !== "https:" && base.hostname !== "localhost") {
      return new NextResponse("Invalid application URL configuration", { status: 503 });
    }
    const destination = "/store/" + encodeURIComponent(storeSlug) +
      "/checkout/confirmed?orderId=" + encodeURIComponent(orderId);
    return NextResponse.redirect(new URL(destination, base));
  } catch {
    return new NextResponse("Payment verification failed", { status: 502 });
  }
}
