import db from "@/db";
import { order } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  const signature = req.headers.get("x-paystack-signature");
  if (!secret || !signature || !/^[a-f0-9]{128}$/i.test(signature)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const rawBody = await req.text();
  const expected = crypto.createHmac("sha512", secret).update(rawBody).digest();
  const supplied = Buffer.from(signature, "hex");
  if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }
  let event: any;
  try { event = JSON.parse(rawBody); }
  catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }

  const reference = event?.data?.reference;
  if (typeof reference !== "string" || !reference) return NextResponse.json({ received: true });
  if (!["charge.success", "charge.failed"].includes(event?.event)) return NextResponse.json({ received: true });

  const existing = await db.query.order.findFirst({
    where: eq(order.paymentReference, reference),
    columns: { id: true, total: true, paymentStatus: true },
  });
  if (!existing) return NextResponse.json({ error: "Unknown payment reference" }, { status: 404 });

  if (event.event === "charge.success") {
    const amount = Number(event?.data?.amount);
    if (!Number.isSafeInteger(amount) || amount !== existing.total * 100) {
      return NextResponse.json({ error: "Payment amount mismatch" }, { status: 400 });
    }
    if (existing.paymentStatus === "PENDING") {
      await db.update(order).set({ paymentStatus: "PAID" })
        .where(and(eq(order.id, existing.id), eq(order.paymentStatus, "PENDING")));
    }
  } else if (existing.paymentStatus === "PENDING") {
    await db.update(order).set({ paymentStatus: "FAILED" })
      .where(and(eq(order.id, existing.id), eq(order.paymentStatus, "PENDING")));
  }
  return NextResponse.json({ received: true });
}
