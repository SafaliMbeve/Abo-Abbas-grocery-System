"use client";

import{cn} from "@/lib/utils"
import{ motion} from "framer-motion"
import { ShoppingBasket } from "lucide-react"

const NoProductAvailable = ({
    selectedTab,
    className,
}: {
    selectedTab?: string;
    className?: string;
}) => {
    return (
        <div className={cn(
            "mt-8 flex min-h-80 w-full flex-col items-center justify-center space-y-4 rounded-2xl border border-black/[0.05] bg-shop-light-bg px-5 py-10 text-center", className
        )}
        >
            <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            >
                <h2 className="text-2xl font-bold tracking-tight text-dark">
                    No products here just yet
                </h2>
            </motion.div>

            <motion.p 
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            transition={{delay:0.2, duration:0.5}}
            className="text-shop_light_text"
            >
                {selectedTab
                    ? <>We don&apos;t have any products in <span className="font-semibold text-dark">{selectedTab}</span> right now.</>
                    : "There aren’t any products to show right now."}
            </motion.p>

            <div className="flex items-center gap-2 text-shop-dark-red">
                <ShoppingBasket className="size-5" aria-hidden="true" />
                <span>Try another category or check back later.</span>
            </div>
        </div>
    );
};

export default NoProductAvailable;