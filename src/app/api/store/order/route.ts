import { NextResponse } from "next/server";
import db from "@/db";
import { order, orderItem, product, productVariant, shippingZone, store } from "@/db/schema";
import { and, eq, inArray, or } from "drizzle-orm";
import { orderInfoSchema } from "@/schemas";
import { serverCustomerAuth } from "@/lib/server-auth";

const normalise = (value: string | null | undefined) => (value ?? "").trim().toLowerCase();

export async function POST(req: Request) {
  try {
    const user = await serverCustomerAuth();
    if (!user) return new NextResponse("Unauthorized", { status: 401 });

    const parsed = orderInfoSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ errors: parsed.error.flatten() }, { status: 400 });
    }
    const info = parsed.data;
    if (user.id !== info.customerId) return new NextResponse("Unauthorized", { status: 401 });

    const storeInfo = await db.query.store.findFirst({
      where: and(eq(store.id, info.storeId), eq(store.slug, info.storeSlug)),
      columns: { id: true, slug: true },
      with: { bank: { columns: { subaccountCode: true } } },
    });
    if (!storeInfo) return new NextResponse("Store not found", { status: 404 });
    if (!storeInfo.bank?.subaccountCode) return new NextResponse("This store cannot accept payments yet", { status: 400 });

    const inputIds = [...new Set(info.items.map((item) => item.productId))];
    const products = await db.query.product.findMany({
      where: and(
        eq(product.storeId, storeInfo.id),
        eq(product.status, "ACTIVE"),
        or(inArray(product.id, inputIds), inArray(product.slug, inputIds))
      ),
      columns: { id: true, slug: true, name: true, price: true, inStock: true, trackQuantity: true },
    });
    const productMap = new Map<string, (typeof products)[number]>();
    for (const item of products) {
      productMap.set(item.id, item);
      productMap.set(item.slug, item);
    }
    if (info.items.some((item) => !productMap.has(item.productId))) {
      return new NextResponse("One or more products are unavailable", { status: 400 });
    }

    const variants = info.items.some((item) => item.variantId)
      ? await db.query.productVariant.findMany({
          where: inArray(productVariant.productId, products.map((item) => item.id)),
          columns: { id: true, productId: true, price: true, inStock: true },
        })
      : [];
    const variantMap = new Map(variants.map((item) => [item.id, item]));
    let subtotal = 0;
    const pricedItems = info.items.map((item) => {
      const selected = productMap.get(item.productId)!;
      const variant = item.variantId ? variantMap.get(item.variantId) : undefined;
      if (item.variantId && (!variant || variant.productId !== selected.id)) {
        throw new Error("Invalid product variant");
      }
      const price = variant?.price ?? selected.price;
      if (!Number.isSafeInteger(price) || price < 0) throw new Error("Invalid product price");
      if (selected.trackQuantity && item.quantity > (variant?.inStock ?? selected.inStock)) {
        throw new Error("Insufficient stock");
      }
      subtotal += price * item.quantity;
      return {
        productId: selected.id,
        productName: selected.name,
        quantity: item.quantity,
        price,
        variantId: variant?.id ?? null,
      };
    });
    if (!Number.isSafeInteger(subtotal) || subtotal <= 0) {
      return new NextResponse("Invalid order total", { status: 400 });
    }

    const zones = await db.query.shippingZone.findMany({
      where: and(eq(shippingZone.storeId, storeInfo.id), eq(shippingZone.isActive, true)),
      columns: { country: true, state: true, area: true, zoneType: true, shippingCost: true, minOrderAmount: true, maxOrderAmount: true },
    });
    const country = normalise(info.shippingInfo.country);
    const state = normalise(info.shippingInfo.state);
    const area = normalise(info.shippingInfo.area);
    const zone = zones.filter((item) => {
      if (normalise(item.country) !== country) return false;
      if (item.zoneType === "AREA" && (!area || normalise(item.state) !== state || normalise(item.area) !== area)) return false;
      if (item.zoneType === "STATE" && (!state || normalise(item.state) !== state)) return false;
      if (item.minOrderAmount !== null && subtotal < item.minOrderAmount) return false;
      if (item.maxOrderAmount !== null && subtotal > item.maxOrderAmount) return false;
      return true;
    }).sort((a, b) => {
      const rank = (value: string) => value === "AREA" ? 3 : value === "STATE" ? 2 : 1;
      return rank(b.zoneType) - rank(a.zoneType);
    })[0];
    if (!zone) return new NextResponse("Delivery is not available for this address", { status: 400 });

    const shippingCost = zone.shippingCost;
    const total = subtotal + shippingCost;
    if (!Number.isSafeInteger(total) || total <= 0) return new NextResponse("Invalid order total", { status: 400 });

    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) return new NextResponse("Payment service is not configured", { status: 503 });

    const orderId = crypto.randomUUID();
    const callback = new URL("https://" + storeInfo.slug + ".zynqart.store/api/store/order/confirmation");
    callback.searchParams.set("orderId", orderId);
    callback.searchParams.set("storeSlug", storeInfo.slug);

    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: "Bearer " + secret, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: user.email,
        amount: total * 100,
        subaccount: storeInfo.bank.subaccountCode,
        callback_url: callback.toString(),
        metadata: { storeId: storeInfo.id, customerId: user.id, orderId },
      }),
      cache: "no-store",
    });
    if (!response.ok) return new NextResponse("Failed to initialize payment", { status: 502 });
    const payment = await response.json();
    if (payment?.status !== true || typeof payment.data?.authorization_url !== "string" ||
        typeof payment.data?.reference !== "string" || typeof payment.data?.access_code !== "string") {
      return new NextResponse("Failed to initialize payment", { status: 502 });
    }

    await db.transaction(async (tx) => {
      const created = await tx.insert(order).values({
        id: orderId,
        customerId: user.id,
        storeId: storeInfo.id,
        paymentStatus: "PENDING",
        fulfillmentStatus: "PROCESSING",
        paymentReference: payment.data.reference,
        paymentAccessCode: payment.data.access_code,
        subtotal,
        total,
        shippingCost,
        shippingInfo: info.shippingInfo,
      }).returning({ id: order.id });
      if (!created[0]?.id) throw new Error("Failed to create order");
      await tx.insert(orderItem).values(pricedItems.map((item) => ({
        orderId,
        productId: item.productId,
        storeId: storeInfo.id,
        variantId: item.variantId,
        quantity: item.quantity,
        productName: item.productName,
        price: item.price,
      })));
    });

    return NextResponse.json({ authorization_url: payment.data.authorization_url });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "Invalid product variant" || message === "Insufficient stock" || message === "Invalid product price") {
      return new NextResponse(message, { status: 400 });
    }
    console.error("Order creation failed");
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}