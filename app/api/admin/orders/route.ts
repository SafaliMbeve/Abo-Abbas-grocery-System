import { NextResponse } from "next/server";
import { requireStoreAdmin } from "@/lib/auth";
import { getSanityWriteClient } from "@/sanity/lib/writeClient";

export const dynamic = "force-dynamic";

const deliveryStages = [
  "confirmed",
  "preparing",
  "dispatched",
  "out_for_delivery",
  "delivered",
] as const;

export async function GET() {
  const denied = await requireStoreAdmin();
  if (denied) return denied;

  try {
    const client = getSanityWriteClient();
    const orders = await client.fetch(
      `*[_type == "order"] | order(orderDate desc)[0...100] {
        _id, orderNumber, customerName, email, paymentStatus, deliveryStatus,
        inventoryIssue, totalPrice, currency, orderDate, deliveryMethod,
        address { address, city, state, zip, location }
      }`,
    );
    return NextResponse.json(orders, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("Admin delivery list could not be loaded:", error);
    return NextResponse.json(
      { error: "Delivery orders could not be loaded from Sanity." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  const denied = await requireStoreAdmin();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "The delivery update was invalid." }, { status: 400 });
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("orderId" in body) ||
    typeof body.orderId !== "string" ||
    body.orderId.length > 200 ||
    !("deliveryStatus" in body) ||
    typeof body.deliveryStatus !== "string" ||
    !deliveryStages.includes(body.deliveryStatus as (typeof deliveryStages)[number])
  ) {
    return NextResponse.json({ error: "Choose a valid order and delivery stage." }, { status: 400 });
  }

  try {
    const client = getSanityWriteClient();
    const order = await client.fetch<{
      _id: string;
      _rev: string;
      paymentStatus?: string;
    } | null>(
      `*[_type == "order" && _id == $orderId][0]{_id, _rev, paymentStatus}`,
      { orderId: body.orderId },
    );
    if (!order) {
      return NextResponse.json({ error: "That order could not be found." }, { status: 404 });
    }
    if (order.paymentStatus !== "paid") {
      return NextResponse.json(
        { error: "Delivery stages can only be updated after payment is confirmed." },
        { status: 409 },
      );
    }

    await client
      .patch(order._id)
      .ifRevisionId(order._rev)
      .set({ deliveryStatus: body.deliveryStatus })
      .commit();

    return NextResponse.json({ orderId: order._id, deliveryStatus: body.deliveryStatus });
  } catch (error) {
    console.error("Admin delivery stage could not be updated:", error);
    return NextResponse.json(
      { error: "The delivery stage could not be saved. Refresh and try again." },
      { status: 500 },
    );
  }
}
