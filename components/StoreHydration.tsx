"use client";

import { useEffect } from "react";
import useStore from "@/store";

export default function StoreHydration() {
  useEffect(() => {
    if (useStore.persist.hasHydrated()) {
      useStore.getState().setHasHydrated(true);
      return;
    }

    void Promise.resolve(useStore.persist.rehydrate())
      .then(() => useStore.getState().setHasHydrated(true))
      .catch((error: unknown) => {
        console.error("Saved cart could not be restored:", error);
        useStore.getState().setHasHydrated(true);
      });
  }, []);

  return null;
}
