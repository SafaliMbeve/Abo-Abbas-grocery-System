"use client"
import useStore from "@/store";
import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import React from "react"

const CartIcon = () => {
  const itemCount = useStore((state) => state.items.reduce((count, item) => count + item.quantity, 0));
  return ( 
        <Link
          href="/cart"
          aria-label={`Shopping cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
          className="group relative inline-flex size-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-shop-light-bg"
        >
          <ShoppingBag aria-hidden="true" className="size-5 text-light transition-colors group-hover:text-shop-light-red"/>
          <span aria-hidden="true" className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-shop-orange text-[10px] font-semibold text-white">{itemCount}</span>
        </Link>
  );
};

export default CartIcon;