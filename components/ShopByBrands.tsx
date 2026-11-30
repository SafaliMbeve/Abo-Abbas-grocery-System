import React from "react";
import Image from "next/image";
import { Title } from "./ui/text";
import Link from "next/link";
import { getAllBrands } from "@/sanity/queries";
import { urlFor } from "@/sanity/lib/image";
import { GitCompareArrows, Headset, ShieldCheck, Truck } from "lucide-react";

const extraData = [
    {
        title: "Delivery details",
        description: "Availability, fees, and timing confirmed by the store",
        icons: <Truck size={45}/>
    },

    {
        title: "Need help with an order?",
        description: "Get in touch with the shop and we’ll look into it",
        icons: <GitCompareArrows size={45}/>
    },

    {
        title: "Product or delivery question?",
        description: "The shop can help with the details",
        icons: <Headset size={45}/>
    },

    {
        title: "Payment updates",
        description: "We update your order after the provider confirms payment",
        icons: <ShieldCheck size={45}/>
    }
]

const ShopByBrands = async() => {
    const brands = await getAllBrands();
  return (
  <div className="rounded-3xl border border-black/5 bg-shop-light-bg p-5 sm:p-7 lg:p-8">
        <div className="mb-6 flex flex-col items-start gap-3 sm:mb-10 sm:flex-row sm:items-center sm:justify-between">
           <Title className="text-xl sm:text-2xl">Shop by brand</Title>
           <Link href={"/shop"}
           className="text-sm font-semibold tracking-wide text-shop-dark-red transition-colors hover:text-shop-light-red"> View All</Link>
         </div>
         <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {(Array.isArray(brands) ? brands : []).map((brand: { _id?: string; title?: string; slug?: { current?: string }; image?: Parameters<typeof urlFor>[0] }) => (
                <Link 
                 key={brand?._id}
                 href= {{pathname: '/shop', query: {brand: brand?.slug?.current}}}
                 aria-label={`Shop ${brand.title || "brand"}`}
                 className="flex h-24 items-center justify-center overflow-hidden rounded-xl border border-black/5 bg-white p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-shop-dark-red/20 hover:shadow-lg hover:shadow-shop-dark-red/6">
                    {brand?.image ? (
                        <Image
                        src={urlFor(brand?.image).url()}
                        alt={brand.title || "Brand"}
                        width={250}
                        height={250}
                        className="h-20 w-full object-contain"
                        />
                    ) : (
                        <span className="text-center text-sm font-semibold text-shop_light_text">
                          {brand.title || "Brand"}
                        </span>
                    )}
                </Link>
            ))}
         </div>
         <div className="mt-10 grid grid-cols-1 gap-4 border-t border-black/6 pt-7 sm:grid-cols-2 lg:grid-cols-4">
         {extraData?.map((item,index) =>(
            <div key={index} className="flex items-center gap-3 group
             rounded-xl p-2 text-light transition-colors hover:text-shop-dark-red">
                <span className="inline-flex scale-100 group-hover:scale-90 hoverEffect">
                    {item?.icons}
                </span>
                <div className="text-sm">
                    <p className="text-dark/80 font-bold capitalize">
                     {item?.title}
                    </p>
                    <p className="text-light">{item?.description}</p>
                </div>
            </div>
         ))}

         </div>
  </div>
  );
}

export default ShopByBrands