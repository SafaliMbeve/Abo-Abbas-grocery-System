import { currentUser } from "@clerk/nextjs/server";
import CheckoutPage from "@/components/CheckoutPage";
import NoAccessToCart from "@/components/NoAccessToCart";

export default async function CheckoutRoute() {
  const user = await currentUser();

  if (!user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-shop-light-bg py-10 sm:py-14">
        <NoAccessToCart
          title="Sign in to checkout"
          details="Sign in or create an account to complete checkout. Your cart will be waiting when you return."
          redirectTo="/checkout"
        />
      </div>
    );
  }

  return <CheckoutPage />;
}
