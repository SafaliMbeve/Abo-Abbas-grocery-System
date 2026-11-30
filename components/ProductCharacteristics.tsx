import { Product } from "@/sanity.types";
import { getBrandById } from "@/sanity/queries";
import React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";

const variantLabels: Record<NonNullable<Product["variant"]>, string> = {
  freshproduce: "Fresh produce",
  snacks: "Snacks",
  skincare: "Skin care",
  frozenfood: "Frozen food",
  toiletries: "Toiletries",
  Bakery: "Bakery",
  other: "Other",
};

const ProductCharacteristics = async ({ product }: { product: Product | null | undefined }) => {
  const brand = product?.brand?._ref ? await getBrandById(product.brand._ref) : null;

  return (
    <Accordion>
      <AccordionItem value="item-1">
        <AccordionTrigger>{product?.name}: Details</AccordionTrigger>
        <AccordionContent>
          <p className="flex items-center justify-between">
            Brand:
            <span className="font-semibold tracking-wide">{brand?.title ?? "Not listed"}</span>
          </p>
          <p className="flex items-center justify-between">
            Type:{" "}
            <span className="font-semibold tracking-wide">
              {product?.variant ? variantLabels[product.variant] : "Not listed"}
            </span>
          </p>
          <p className="flex items-center justify-between">
            Stock:{" "}
            <span className="font-semibold tracking-wide">
              {product?.stock === undefined
                ? "Check with the shop"
                : product.stock > 0
                  ? "Available"
                  : "Out of stock"}
            </span>
          </p>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

export default ProductCharacteristics;