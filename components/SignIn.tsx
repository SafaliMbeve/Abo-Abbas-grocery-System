import React from "react"
import { SignInButton } from "@clerk/nextjs";

const SignIn = () => {
  return (
    <details className="group relative">
      <summary className="list-none rounded-full px-1 py-1 text-xs font-semibold text-shop-light-red hover:cursor-pointer hover:text-dark hoverEffect focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-shop-dark-red sm:px-2 sm:text-sm">
      Sign in
      </summary>
      <div className="absolute right-0 top-full z-50 mt-3 w-64 rounded-2xl border border-black/10 bg-white p-3 shadow-xl">
        <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-shop_light_text">
          Sign in as
        </p>
        <SignInButton mode="modal" forceRedirectUrl="/?auth=complete">
          <button className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-dark transition-colors hover:bg-shop-light-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-shop-dark-red">
            Customer
          </button>
        </SignInButton>
        <SignInButton mode="modal" forceRedirectUrl="/admin?auth=complete">
          <button className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-shop-dark-red transition-colors hover:bg-shop-dark-red/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-shop-dark-red">
            Store admin
          </button>
        </SignInButton>
      </div>
    </details>
  );
};

export default SignIn;