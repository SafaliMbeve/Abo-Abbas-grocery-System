"use client";

import { useEffect, useRef } from "react";
import useStore from "@/store";

export default function ClearCartOnPaid() {
  const resetCart = useStore((state) => state.resetCart);
  const hasHydrated = useStore((state) => state.hasHydrated);
  const hasClearedCart = useRef(false);

  useEffect(() => {
    if (!hasHydrated || hasClearedCart.current) return;

    hasClearedCart.current = true;
    resetCart();
  }, [hasHydrated, resetCart]);

  return null;
}
