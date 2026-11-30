import { currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getSanityWriteClient } from "@/sanity/lib/writeClient";

export const dynamic = "force-dynamic";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in before submitting a product review." },
      { status: 401, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "The review request was invalid." },
      { status: 400, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const productId =
    isRecord(body) && typeof body.productId === "string"
      ? body.productId.trim()
      : "";
  const rating = isRecord(body) ? body.rating : undefined;
  const comment =
    isRecord(body) && typeof body.comment === "string"
      ? body.comment.trim()
      : "";

  if (!productId || productId.length > 128) {
    return NextResponse.json(
      { error: "A valid product is required for this review." },
      { status: 400, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  if (
    typeof rating !== "number" ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return NextResponse.json(
      { error: "Choose a star rating from 1 to 5." },
      { status: 400, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  if (comment.length < 5 || comment.length > 2000) {
    return NextResponse.json(
      { error: "Your review must be between 5 and 2,000 characters." },
      { status: 400, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const email = user.primaryEmailAddress?.emailAddress?.trim();
  const customerName = (
    user.fullName?.trim() ||
    [user.firstName, user.lastName].filter(Boolean).join(" ").trim() ||
    user.username?.trim() ||
    email?.split("@")[0] ||
    "Customer"
  ).slice(0, 80);

  try {
    const client = getSanityWriteClient();
    const product = await client.fetch<{ _id: string } | null>(
      '*[_type == "product" && _id == $productId][0]{_id}',
      { productId },
    );

    if (!product) {
      return NextResponse.json(
        { error: "That product could not be found." },
        { status: 404, headers: { "Cache-Control": "private, no-store" } },
      );
    }

    await client.create({
      _type: "review",
      product: { _type: "reference", _ref: product._id },
      customerName,
      clerkUserId: user.id,
      rating,
      comment,
      status: "approved",
      isSample: false,
      submittedAt: new Date().toISOString(),
    });

    return NextResponse.json(
      { submitted: true },
      { status: 201, headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("Product review could not be saved to Sanity:", error);
    return NextResponse.json(
      { error: "Your review could not be submitted right now. Please try again." },
      { status: 503, headers: { "Cache-Control": "private, no-store" } },
    );
  }
}
