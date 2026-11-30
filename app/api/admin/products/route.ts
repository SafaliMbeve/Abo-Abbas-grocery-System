import { NextResponse } from "next/server";
import { requireStoreAdmin } from "@/lib/auth";
import { getSanityWriteClient } from "@/sanity/lib/writeClient";

export const dynamic = "force-dynamic";

const productVariants = [
  "freshproduce",
  "snacks",
  "skincare",
  "frozenfood",
  "toiletries",
  "Bakery",
  "other",
] as const;

type ProductInput = {
  name: string;
  description?: string;
  price: number;
  discount: number;
  stock: number;
  variant: (typeof productVariants)[number];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseProductInput(value: unknown): ProductInput | null {
  if (!isRecord(value)) return null;

  const name = typeof value.name === "string" ? value.name.trim() : "";
  const description =
    typeof value.description === "string" ? value.description.trim() : "";
  const price = Number(value.price);
  const discount = Number(value.discount);
  const stock = Number(value.stock);

  if (
    name.length < 1 ||
    name.length > 120 ||
    description.length > 2000 ||
    !Number.isFinite(price) ||
    price <= 0 ||
    !Number.isFinite(discount) ||
    discount < 0 ||
    discount > 100 ||
    !Number.isInteger(stock) ||
    stock < 0 ||
    stock > 100000 ||
    typeof value.variant !== "string" ||
    !productVariants.includes(value.variant as ProductInput["variant"])
  ) {
    return null;
  }

  return {
    name,
    description,
    price,
    discount,
    stock,
    variant: value.variant as ProductInput["variant"],
  };
}

function createSlug(name: string) {
  return (
    name
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 90) || "product"
  );
}

export async function GET() {
  const denied = await requireStoreAdmin();
  if (denied) return denied;

  try {
    const client = getSanityWriteClient();
    const products = await client.fetch(
      `*[_type == "product"] | order(name asc) {
        _id, name, "slug": slug.current, price, discount, stock, variant, status
      }`,
    );
    return NextResponse.json(products, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("Admin product list could not be loaded:", error);
    return NextResponse.json(
      { error: "Products could not be loaded. Check the Sanity write-token configuration." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const denied = await requireStoreAdmin();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "The product details were invalid." }, { status: 400 });
  }

  const product = parseProductInput(body);
  if (!product) {
    return NextResponse.json(
      { error: "Enter a name, positive price, valid discount and stock, and product type." },
      { status: 400 },
    );
  }

  try {
    const client = getSanityWriteClient();
    const baseSlug = createSlug(product.name);
    const existingSlugs = await client.fetch<string[]>(
      `*[_type == "product" && slug.current match $pattern].slug.current`,
      { pattern: `${baseSlug}*` },
    );
    const slugSet = new Set(existingSlugs);
    let slug = baseSlug;
    let suffix = 2;
    while (slugSet.has(slug)) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    const created = await client.create({
      _type: "product",
      name: product.name,
      slug: { _type: "slug", current: slug },
      description: product.description || undefined,
      price: product.price,
      discount: product.discount,
      stock: product.stock,
      variant: product.variant,
      status: "new",
      isFeatured: false,
    });
    return NextResponse.json({ id: created._id, slug }, { status: 201 });
  } catch (error) {
    console.error("Admin product could not be created:", error);
    return NextResponse.json(
      { error: "The product could not be saved to Sanity. Check the write-token permissions." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  const denied = await requireStoreAdmin();
  if (denied) return denied;

  const productId = new URL(request.url).searchParams.get("id");
  if (!productId || productId.length > 200) {
    return NextResponse.json({ error: "Select a valid product to delete." }, { status: 400 });
  }

  try {
    const client = getSanityWriteClient();
    const product = await client.fetch<{ _id: string } | null>(
      `*[_type == "product" && _id == $productId][0]{_id}`,
      { productId },
    );
    if (!product) {
      return NextResponse.json({ error: "That product could not be found." }, { status: 404 });
    }

    await client.delete(product._id);
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Admin product could not be deleted:", error);
    return NextResponse.json(
      { error: "The product could not be deleted from Sanity." },
      { status: 500 },
    );
  }
}
