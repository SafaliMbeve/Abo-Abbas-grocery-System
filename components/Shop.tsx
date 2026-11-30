"use client"
import { Brand, Category, Product } from "@/sanity.types";
import React, { useEffect, useState } from "react";
import Container from "./Container";
import CategoryList from "./shop/CategoryList";
import BrandList from "./shop/BrandList";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import NoProductAvailable from "./NoProductAvailable";
import ProductCard from "./ProductCard";

interface Props {
  categories: Category[];
  brands: Brand[];
}

const Shop = ({ categories, brands }: Props) => {
    const searchParams = useSearchParams();
    const router = useRouter();
    const brandParams = searchParams?.get("brand");
    const categoryParams = searchParams?.get("category");
    const searchQuery = searchParams?.get("q")?.trim() ?? "";
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(categoryParams || null);
    const [selectedBrand, setSelectedBrand] = useState<string | null>(brandParams || null);
    useEffect(()=>{
      let cancelled = false;
      const fetchProducts = async () => {
        setLoading(true);
        setError(false);
        try {
          const params = new URLSearchParams();
          if (selectedCategory) params.set("category", selectedCategory);
          if (selectedBrand) params.set("brand", selectedBrand);
          if (searchQuery) params.set("q", searchQuery);
          const response = await fetch(`/api/products?${params.toString()}`);
          if (!response.ok) {
            throw new Error("The product request failed.");
          }
          const data = await response.json() as Product[];
          if (!cancelled) setProducts(data);
        } catch (error) {
          console.error("Shop product fetching error:", error);
          if (!cancelled) {
            setProducts([]);
            setError(true);
          }
        } finally {
          if (!cancelled) setLoading(false);
        }
      };

      void fetchProducts();
      return () => {
        cancelled = true;
      };
    }, [selectedCategory, selectedBrand, searchQuery]);

  return (
    <div className="border-t">
        <Container className="mt-5">
            <div className="sticky top-0 z-10 mb-5">
                <div className="flex items-center justify-between">
                    <div>
                      <h1 className="text-lg font-semibold uppercase tracking-wide">
                        Browse the shop
                      </h1>
                      {searchQuery && (
                        <p className="mt-1 text-sm normal-case text-shop_light_text">
                          Results for “{searchQuery}”
                        </p>
                      )}
                    </div>

                    {(selectedCategory !== null ||
                      selectedBrand !== null ||
                      searchQuery !== "") && (
                      <button type="button" onClick={() => {
                        setSelectedCategory(null);
                        setSelectedBrand(null);
                        router.push("/shop");
                      }} className="text-shop-dark-red underline text-sm
                     mt-2 font-medium hover:text-shop-orange hoverEffect">
                        Clear filters
                      </button>
                    )}
                </div>
            </div>
            <div className="flex flex-col md:flex-row gap-5 
            border-t border-t-shop-dark-red">
                <div className="md:sticky md:top-20 md:self-start
                    md:h-[calc(100vh-160px)] md:overflow-y-auto md:min-w-64
                     pb-5 md:border-r border-r-shop-dark-red/50">
                        <CategoryList
                        categories={categories}
                        selectedCategory={selectedCategory}
                        setSelectedCategory={setSelectedCategory}/>
                        <BrandList
                        brands={brands}
                        selectedBrand={selectedBrand}
                        setSelectedBrand={setSelectedBrand}/>
                 </div>
                <div className=" flex-1 pt-5">
                  <div className="h-[calc(100vh-160px)] overflow-y-auto pr-2">
                    {loading ? (<div className="p-20 flex flex-col gap-2 items-center
                    justify-center bg-white"><Loader2 className="w-10 h-10 text-shop-dark-red
                    animate-spin"/><p className="font-semibold tracking-wide text-base">
                      Loading products…</p>
                      </div> ) :
                        error ? (
                        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-6 text-center text-red-800">
                          We couldn&apos;t load the products. Please try again in a moment.
                        </div>
                        ) : products?.length > 0 ?
                        (<div className="grid grid-cols-2
                          md:grid-cols-3 lg:grid-cols-4 gap-2.5">{products?.map((product)=>(<ProductCard key={product?._id} 
                        product={product}/>))}
                        </div>): 
                        ( <NoProductAvailable className="bg-white mt-0"/>

                         )} 
                  </div>
                </div>
            </div>
        </Container>
    </div>
  );
};

export default Shop