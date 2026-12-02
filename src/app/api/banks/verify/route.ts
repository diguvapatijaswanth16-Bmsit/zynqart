import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const accountNumber = req.nextUrl.searchParams.get("account_number") ?? "";
  const bankCode = req.nextUrl.searchParams.get("bank_code") ?? "";
  if (!/^\\d{10}$/.test(accountNumber) || !/^[A-Za-z0-9_-]{1,20}$/.test(bankCode)) {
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
