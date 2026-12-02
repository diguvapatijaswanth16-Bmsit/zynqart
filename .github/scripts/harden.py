from pathlib import Path
import re

root = Path(".")
skip = {".git", ".github", "node_modules", ".next", ".vercel", "coverage"}
suffixes = {".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".json", ".jsonc", ".md", ".mdx", ".html", ".css", ".scss", ".sql", ".yml", ".yaml", ".txt", ".webmanifest", ".xml", ".svg"}
# Rename public asset paths containing the old product name without changing binary contents.
for f in sorted(root.rglob("*"), key=lambda item: len(item.parts), reverse=True):
    if "zynkart" in f.name.lower() and not any(part in skip for part in f.parts):
        renamed = f.with_name(re.sub("zynkart", "zynqart", f.name, flags=re.IGNORECASE))
        if renamed != f and not renamed.exists():
            f.rename(renamed)

for f in root.rglob("*"):
    if not f.is_file() or any(part in skip for part in f.parts):
        continue
    if f.suffix.lower() not in suffixes and f.name not in {".gitignore", "Dockerfile"}:
        continue
    try:
        old = f.read_text(encoding="utf-8")
    except (UnicodeDecodeError, OSError):
        continue
    new = re.sub("zynkart", "zynqart", old, flags=re.IGNORECASE)
    if new != old:
        f.write_text(new, encoding="utf-8")

# Safe customer DTO and customer-owned session revocation.
p = Path("src/actions/customer.ts")
s = p.read_text()
s = s.replace(
    '      with: {\n        customer: true,\n      },',
    '      columns: { id: true, customerId: true, expiresAt: true },\n      with: { customer: { columns: { id: true, name: true, email: true, phone: true, image: true, storeId: true } } },'
)
s = s.replace('      data: newCustomer[0],',
    '      data: { id: newCustomer[0].id, name: newCustomer[0].name, email: newCustomer[0].email, phone: newCustomer[0].phone, image: newCustomer[0].image, storeId: newCustomer[0].storeId },')
old = '''    const session = await db.query.customerSesssion.findFirst({
      where: eq(customerSesssion.id, sessionId),
    });

    if (!session) {
      return {
        error: "Session not found",
        success: "",
      };
    }

    await db.delete(customerSesssion).where(eq(customerSesssion.id, sessionId));'''
new = '''    const currentCustomer = await getCurrentCustomer();
    if (!currentCustomer) return { error: "Unauthorized", success: "" };
    const session = await db.query.customerSesssion.findFirst({
      where: and(eq(customerSesssion.id, sessionId), eq(customerSesssion.customerId, currentCustomer.id)),
      columns: { id: true },
    });
    if (!session) return { error: "Session not found", success: "" };
    await db.delete(customerSesssion).where(
      and(eq(customerSesssion.id, sessionId), eq(customerSesssion.customerId, currentCustomer.id))
    );'''
if old not in s:
    raise SystemExit("Session ownership patch anchor not found; stopping.")
s = s.replace(old, new)
p.write_text(s)

# Remove logs containing reset/verification URLs and tokens; remove debug logger passthrough.
p = Path("src/lib/auth.ts")
s = p.read_text()
s = s.replace('      console.log("sendResetPassword", user, url, token, request);\n', '')
s = s.replace('      console.log("sendVerificationEmail", user, url, token, request);\n', '')
s = re.sub(r'  logger: \{\n    level: "debug",\n    log\(level, message, \.\.\.args\) \{\n      console\.log\(level, message, \.\.\.args\);\n    \},\n  \},\n', '', s)
p.write_text(s)

# Bank account verification: strict validation, encoded query parameters, no-store responses.
Path("src/app/api/banks/verify/route.ts").write_text('''import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const accountNumber = req.nextUrl.searchParams.get("account_number") ?? "";
  const bankCode = req.nextUrl.searchParams.get("bank_code") ?? "";
  if (!/^\\\\d{10}$/.test(accountNumber) || !/^[A-Za-z0-9_-]{1,20}$/.test(bankCode)) {
    return NextResponse.json({ message: "A valid 10-digit account number and bank code are required" }, { status: 400 });
  }
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return NextResponse.json({ message: "Bank verification is not configured" }, { status: 503 });
  try {
    const url = new URL("https://api.paystack.co/bank/resolve");
    url.searchParams.set("account_number", accountNumber);
    url.searchParams.set("bank_code", bankCode);
    const res = await fetch(url, { headers: { Authorization: "Bearer " + secret }, cache: "no-store" });
    if (!res.ok) return NextResponse.json({ message: "Failed to verify account" }, { status: 502 });
    const data = await res.json();
    if (!data.status || !data.data) return NextResponse.json({ message: "Failed to verify account" }, { status: 422 });
    return NextResponse.json(data.data, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ message: "Failed to verify account" }, { status: 502 });
  }
}
''')

# Feature-usage functions may only inspect the signed-in account.
p = Path("src/actions/admin/feature-limits.ts")
s = p.read_text()
s = s.replace(
    '  try {\n    return await FeatureLimitService.canUseFeature(\n      userId,',
    '  try {\n    const session = await serverAuth();\n    if (!session || session.user.id !== userId) return { allowed: false, message: "Unauthorized" };\n    return await FeatureLimitService.canUseFeature(\n      session.user.id,'
)
s = s.replace(
    '  try {\n    return await FeatureLimitService.hasFeatureAccess(userId, featureKey);',
    '  try {\n    const session = await serverAuth();\n    if (!session || session.user.id !== userId) return false;\n    return await FeatureLimitService.hasFeatureAccess(session.user.id, featureKey);'
)
s = s.replace(
    '  try {\n    return await FeatureLimitService.getCurrentUsage(userId, featureKey);',
    '  try {\n    const session = await serverAuth();\n    if (!session || session.user.id !== userId) return 0;\n    return await FeatureLimitService.getCurrentUsage(session.user.id, featureKey);'
)
p.write_text(s)

# Paystack webhook: raw-body HMAC, constant-time comparison, amount check, idempotent state transition.
Path("src/app/api/webhook/paystack/route.ts").write_text('''import db from "@/db";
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
''')

# Confirmation: bind payment reference to order, verify amount, and redirect only to configured origin.
Path("src/app/api/store/order/confirmation/route.ts").write_text('''import db from "@/db";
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
''')

# Baseline security headers. CSP is deferred pending third-party script testing.
p = Path("next.config.ts")
s = p.read_text()
if "async headers()" not in s:
    s = s.replace("const nextConfig: NextConfig = {", '''const nextConfig: NextConfig = {
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ...(process.env.NODE_ENV === "production" ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : [])
      ]
    }];
  },''')
p.write_text(s)

# Canonical metadata origin comes from the deployment environment.
p = Path("src/app/layout.tsx")
s = p.read_text().replace('metadataBase: new URL("https://zynqart.store"),',
                          'metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),')
s = re.sub(r'  icons: \[.*?\n  \],\n  metadataBase:', '  icons: { icon: "/brand-icon.svg", apple: "/brand-icon.svg" },\n  metadataBase:', s, flags=re.S)
p.write_text(s)
p = Path("src/app/(public)/page.tsx")
s = p.read_text()
s = s.replace('url: "https://zynqart.store",', 'url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",')
s = s.replace('"https://zynqart.store/#organization"', '(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000") + "/#organization"')
s = s.replace('"https://zynqart.store/"', '(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000") + "/"')
p.write_text(s)

p = Path("package.json")
p.write_text(p.read_text().replace('"name": "template"', '"name": "zynqart"'))

Path("public/brand-icon.svg").write_text('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#F97316"/><path d="M18 22h28v5L28 43h18v-5H18v-5l18-16H18z" fill="#fff"/><circle cx="49" cy="47" r="5" fill="#fff"/></svg>''')
