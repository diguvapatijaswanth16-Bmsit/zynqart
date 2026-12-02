import { NextResponse } from "next/server";
import db from "@/db";
import {
  order,
  orderItem,
  product,
  productVariant,
  shippingZone,
  store,
} from "@/db/schema";
import { and, eq, inArray, or } from "drizzle-orm";
import { orderInfoSchema } from "@/schemas";
import { serverCustomerAuth } from "@/lib/server-auth";

const normalise = (value: string | undefined) => (value ?? "").trim().toLocaleLowerCase();

export async function POST(req: Request) {
  try {
    const customerSession = await serverCustomerAuth();
    if (!customerSession) return new NextResponse("Unauthorized", { status: 401 });

    const body = await req.json();
    const parsed = orderInfoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ errors: parsed.error.flatten() }, { status: 400 });
    }

    const orderInfo = parsed.data;
    if (customerSession.id !== orderInfo.customerId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const storeInfo = await db.query.store.findFirst({
      where: and(eq(store.id, orderInfo.storeId), eq(store.slug, orderInfo.storeSlug)),
      columns: { id: true, slug: true },
      with: { bank: { columns: { subaccountCode: true } } },
    });
    if (!storeInfo) return new NextResponse("Store not found", { status: 404 });
    if (!storeInfo.bank?.subaccountCode) {
      return new NextResponse("This store cannot accept payments yet", { status: 400 });
    }

    const requestedIds = [...new Set(orderInfo.items.map((item) => item.productId))];
    const products = await db.query.product.findMany({
      where: and(
        eq(product.storeId, storeInfo.id),
        eq(product.status, "ACTIVE"),
        or(inArray(product.id, requestedIds), inArray(product.slug, requestedIds))
      ),
      columns: { id: true, slug: true, name: true, price: true, inStock: true, trackQuantity: true },
    });

    const productByInput = new Map<string, (typeof products)[number]>();
    for (const item of products) {
      productByInput.set(item.id, item);
      productByInput.set(item.slug, item);
    }
    if (orderInfo.items.some((item) => !productByInput.has(item.productId))) {
      return new NextResponse("One or more products are unavailable", { status: 400 });
    }

    const productIds = [...new Set(products.map((item) => item.id))];
    const variants = orderInfo.items.some((item) => item.variantId)
      ? await db.query.productVariant.findMany({
          where: inArray(productVariant.productId, productIds),
          columns: { id: true, productId: true, price: true, inStock: true },
        })
      : [];
    const variantById = new Map(variants.map((variant) => [variant.id, variant]));

    let calculatedSubtotal = 0;
    const pricedItems = orderInfo.items.map((item) => {
      const selectedProduct = productByInput.get(item.productId)!;
      const selectedVariant = item.variantId ? variantById.get(item.variantId) : undefined;
      if (item.variantId && (!selectedVariant || selectedVariant.productId !== selectedProduct.id)) {
        throw new Error("Invalid product variant");
      }
      const unitPrice = selectedVariant?.price ?? selectedProduct.price;
      if (!Number.isSafeInteger(unitPrice) || unitPrice < 0) {
        throw new Error("Invalid product price");
      }
      if (selectedProduct.trackQuantity) {
        const available = selectedVariant?.inStock ?? selectedProduct.inStock;
        if (item.quantity > available) throw new Error("Insufficient stock");
      }
      calculatedSubtotal += unitPrice * item.quantity;
      return {
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        quantity: item.quantity,
        price: unitPrice,
        variantId: selectedVariant?.id ?? null,
      };
    });

    if (!Number.isSafeInteger(calculatedSubtotal) || calculatedSubtotal <= 0) {
      return new NextResponse("Invalid order total", { status: 400 });
    }

    const zones = await db.query.shippingZone.findMany({
      where: and(eq(shippingZone.storeId, storeInfo.id), eq(shippingZone.isActive, true)),
      columns: {
        country: true,
        state: true,
        area: true,
        zoneType: true,
        shippingCost: true,
        minOrderAmount: true,
        maxOrderAmount: true,
      },
    });
    const country = normalise(orderInfo.shippingInfo.country);
    const state = normalise(orderInfo.shippingInfo.state);
    const area = normalise(orderInfo.shippingInfo.area);
    const matchingZone = zones
      .filter((zone) => {
        if (normalise(zone.country) !== country) return false;
        if (zone.zoneType === "AREA" && (!area || normalise(zone.state) !== state || normalise(zone.area) !== area)) return false;
        if (zone.zoneType === "STATE" && (!state || normalise(zone.state) !== state)) return false;
        if (zone.minOrderAmount !== null && calculatedSubtotal < zone.minOrderAmount) return false;
        if (zone.maxOrderAmount !== null && calculatedSubtotal > zone.maxOrderAmount) return false;
        return true;
      })
      .sort((a, b) => {
        const rank = (type: string) => type === "AREA" ? 3 : type === "STATE" ? 2 : 1;
        return rank(b.zoneType) - rank(a.zoneType);
      })[0];

    if (!matchingZone) {
      return new NextResponse("Delivery is not available for this address", { status: 400 });
    }
    const calculatedShipping = matchingZone.shippingCost;
    const calculatedTotal = calculatedSubtotal + calculatedShipping;
    if (!Number.isSafeInteger(calculatedTotal) || calculatedTotal <= 0) {
      return new NextResponse("Invalid order total", { status: 400 });
    }

    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) return new NextResponse("Payment service is not configured", { status: 503 });

    const orderId = crypto.randomUUID();
    const callback = new URL(
      `https://${storeInfo.slug}.zynqart.store/api/store/order/confirmation`
    );
    callback.searchParams.set("orderId", orderId);
    callback.searchParams.set("storeSlug", storeInfo.slug);

    const paystackResponse = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: customerSession.email,
        amount: calculatedTotal * 100,
        subaccount: storeInfo.bank.subaccountCode,
        callback_url: callback.toString(),
        metadata: {
          storeId: storeInfo.id,
          customerId: customerSession.id,
          orderId,
        },
      }),
      cache: "no-store",
    });
    if (!paystackResponse.ok) return new NextResponse("Failed to initialize payment", { status: 502 });
    const payment = await paystackResponse.json();
    if (payment?.status !== true || !payment.data?.authorization_url ||
        typeof payment.data?.reference !== "string" || typeof payment.data?.access_code !== "string") {
      return new NextResponse("Failed to initialize payment", { status: 502 });
    }

    await db.transaction(async (tx) => {
      const created = await tx.insert(order).values({
        id: orderId,
        customerId: customerSession.id,
        storeId: storeInfo.id,
        paymentStatus: "PENDING",
        fulfillmentStatus: "PROCESSING",
        paymentReference: payment.data.reference,
        paymentAccessCode: payment.data.access_code,
        subtotal: calculatedSubtotal,
        total: calculatedTotal,
        shippingCost: calculatedShipping,
        shippingInfo: orderInfo.shippingInfo,
      }).returning({ id: order.id });

      if (!created[0]?.id) throw new Error("Failed to create order");

      await tx.insert(orderItem).values(pricedItems.map((item) => ({
        orderId,
        productId: item.productId,
        storeId: storeInfo.id,
        quantity: item.quantity,
        productName: item.productName,
        price: item.price,
        variantId: item.variantId,
      })));
    });

    return NextResponse.json({ authorization_url: payment.data.authorization_url });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    if (message === "Invalid product variant" || message === "Insufficient stock") {
      return new NextResponse(message, { status: 400 });
    }
    console.error("Order creation failed");
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
