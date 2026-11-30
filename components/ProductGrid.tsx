"use client"

import { useEffect, useState } from "react";
import HomeTabBar from "./HomeTabBar";
import { productType } from "@/constants/data";
import {AnimatePresence, motion} from "motion/react";
import { Loader2 } from "lucide-react";
import NoProductAvailable from "./NoProductAvailable";
import ProductCard from "./ProductCard";
import { Product } from "@/sanity.types";

const ProductGrid = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [selectedTab, setSelectedTab] = useState(productType[0]?.title || "");

    useEffect(() => {
        const controller = new AbortController();
        const fetchData = async () =>{
            setLoading(true);
            setError(false);
            try{
                const selectedProductType = productType.find((item) => item.title === selectedTab);
                const variant = selectedProductType?.value ?? selectedTab.toLowerCase();
                const response = await fetch(`/api/products?variant=${encodeURIComponent(variant)}&sort=desc`, {
                    signal: controller.signal,
                });
                if (!response.ok) {
                    throw new Error("The product request failed.");
                }
                const data = await response.json() as Product[];
                setProducts(data);
            } catch (error) {
                if (controller.signal.aborted) return;
                console.error("Product Fetching Error:", error);
                setProducts([]);
                setError(true);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }  
        };
        void fetchData();
        return () => controller.abort();
    }, [selectedTab]);

  return ( <div>
              <HomeTabBar selectedTab={selectedTab} onTabSelect={setSelectedTab}/>
              {loading ? (<div className="flex flex-col items-center justify-center py-10
              min-h-80 gap-4 rounded-2xl border border-black/[0.05] bg-shop-light-bg w-full mt-8">
                <div className="flex items-center gap-2 text-shop-dark-red">
                    <Loader2 className="size-5 animate-spin"/>
                    <span>Loading products…</span>
                </div>
              </div>)
               :products?.length ? (
               <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
               {products?.map((product)=>(
                <AnimatePresence key={product?._id}>
                    <motion.div layout initial={{opacity:0.2}} animate={{opacity:1}} exit={{opacity: 0}}>
                        <ProductCard product={product}/>
                    </motion.div>
                </AnimatePresence>
               ))}
               </div>): error ? (
                <div role="alert" className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-800">
                    We couldn&apos;t load the products. Please try again in a moment.
                </div>
               ) : (<NoProductAvailable selectedTab={selectedTab}/>)}
        </div>
  );
};

export default ProductGrid;