import { currentUser } from "@clerk/nextjs/server";
import CartPage from "@/components/CartPage";

export default async function CartRoute() {
  const user = await currentUser();

  return <CartPage isSignedIn={Boolean(user)} />;
}
