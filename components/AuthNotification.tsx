"use client";

import { useEffect, useRef } from "react";
import toast from "react-hot-toast";

export default function AuthNotification() {
  const hasSynced = useRef(false);

  useEffect(() => {
    const url = new URL(window.location.href);
    const result = url.searchParams.get("auth");

    if (result !== "complete" || hasSynced.current) return;
    hasSynced.current = true;

    void fetch("/api/account/profile", { method: "POST" })
      .then(async (response) => {
        const result: unknown = await response.json().catch(() => null);
        if (!response.ok) {
          const message =
            typeof result === "object" &&
            result !== null &&
            "error" in result &&
            typeof result.error === "string"
              ? result.error
              : "Your account profile could not be saved.";
          throw new Error(message);
        }

        toast.success("You’re signed in and your account is saved.", {
          duration: 3500,
          ariaProps: { role: "status", "aria-live": "polite" },
        });

        url.searchParams.delete("auth");
        window.history.replaceState(
          window.history.state,
          "",
          `${url.pathname}${url.search}${url.hash}`,
        );
      })
      .catch((error: unknown) => {
        console.error("Account profile sync failed:", error);
        toast.error(
          error instanceof Error
            ? `${error.message} Refresh this page to retry.`
            : "Your account could not be saved. Refresh this page to retry.",
          {
            duration: 6000,
            ariaProps: { role: "alert", "aria-live": "assertive" },
          },
        );
        hasSynced.current = false;
      });
  }, []);

  return null;
}
