import { NextResponse } from "next/server";
import type { Product } from "@/sanity.types";
import { productType } from "@/constants/data";
import { client } from "@/sanity/lib/client";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const variant = searchParams.get("variant");
  const categorySlug = searchParams.get("category");
  const brandSlug = searchParams.get("brand");
  const search = searchParams.get("q")?.trim() ?? "";
  const sort = searchParams.get("sort") ?? "asc";

  if (variant && !productType.some((type) => type.value === variant)) {
    return NextResponse.json({ error: "The selected product type is invalid." }, { status: 400 });
  }

  if (sort !== "asc" && sort !== "desc") {
    return NextResponse.json({ error: "The requested product sort is invalid." }, { status: 400 });
  }

  if ([categorySlug, brandSlug].some((value) => value !== null && value.length > 200)) {
    return NextResponse.json({ error: "The selected filter is too long." }, { status: 400 });
  }

  if (search.length > 100) {
    return NextResponse.json({ error: "The product search is too long." }, { status: 400 });
  }

  try {
    const filters = ['_type == "product"'];
    const params: Record<string, string> = {};
    const searchTerm = search.toLowerCase().replace(/[*?]/g, "").trim();

    if (variant) {
      filters.push("lower(variant) == lower($variant)");
      params.variant = variant;
    }
    if (categorySlug) {
      filters.push(
        'references(*[_type == "category" && slug.current == $categorySlug]._id)',
      );
      params.categorySlug = categorySlug;
    }
    if (brandSlug) {
      filters.push("brand->slug.current == $brandSlug");
      params.brandSlug = brandSlug;
    }
    if (search && !searchTerm) {
      return NextResponse.json([], {
        headers: { "Cache-Control": "no-store" },
      });
    }
    if (searchTerm) {
      filters.push(
        '(lower(name) match $search || lower(description) match $search)',
      );
      params.search = `*${searchTerm}*`;
    }

    const productQuery = `*[${filters.join(" && ")}] | order(name ${sort}) { ..., "categories": categories[]->title }`;
    const products = await client
      .withConfig({ useCdn: false })
      .fetch<Product[]>(productQuery, params);

    return NextResponse.json(products, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Product listing could not be loaded from Sanity:", error);
    return NextResponse.json(
      { error: "We couldn’t load the products. Please try again in a moment." },
      { status: 500 },
    );
  }
}
