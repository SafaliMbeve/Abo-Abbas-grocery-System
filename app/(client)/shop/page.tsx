import Shop from "@/components/Shop";
import { getAllBrands, getCategories, getStorefrontRevision } from "@/sanity/queries";
import React from "react";

const ShopPage = async () => {
  const [categories, brands, storefrontRevision] = await Promise.all([
    getCategories(),
    getAllBrands(),
    getStorefrontRevision(),
  ]);

  return (
    <div className="bg-white">
      <Shop key={storefrontRevision} categories={categories} brands={brands} />
    </div>
  );
};

export default ShopPage;