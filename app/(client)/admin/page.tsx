import { currentUser } from "@clerk/nextjs/server";
import { SignInButton, SignOutButton } from "@clerk/nextjs";
import Link from "next/link";
import Container from "@/components/Container";
import AdminDashboard from "@/components/AdminDashboard";
import { Button, buttonVariants } from "@/components/ui/button";
import { isStoreAdmin } from "@/lib/auth";

export default async function AdminPage() {
  const user = await currentUser();

  if (!user) {
    return (
      <div className="min-h-[60vh] bg-shop-light-bg py-10 sm:py-14">
        <Container>
          <section className="mx-auto max-w-xl rounded-2xl border border-black/6 bg-white p-6 text-center shadow-sm sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-wide text-shop-dark-red">
              Store administration
            </p>
            <h1 className="mt-2 text-2xl font-bold text-dark sm:text-3xl">
              Sign in to continue
            </h1>
            <p className="mt-3 text-sm leading-6 text-shop_light_text">
              Store management is only available to the verified admin
              account. Here to shop? Sign in or create a customer account below.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <SignInButton mode="modal" forceRedirectUrl="/admin?auth=complete">
                <Button className="w-full" size="lg">Sign in as store admin</Button>
              </SignInButton>
              <SignInButton mode="modal" forceRedirectUrl="/?auth=complete">
                <Button variant="outline" className="w-full" size="lg">Sign in to shop</Button>
              </SignInButton>
            </div>
          </section>
        </Container>
      </div>
    );
  }

  if (!isStoreAdmin(user)) {
    return (
      <div className="min-h-[60vh] bg-shop-light-bg py-10 sm:py-14">
        <Container>
          <section
            aria-labelledby="admin-access-denied-title"
            className="mx-auto max-w-xl rounded-2xl border border-black/6 bg-white p-6 text-center shadow-sm sm:p-8"
          >
            <p className="text-sm font-semibold uppercase tracking-wide text-shop-dark-red">
              Store administration
            </p>
            <h1 id="admin-access-denied-title" className="mt-2 text-2xl font-bold text-dark sm:text-3xl">
              This account can’t manage the shop
            </h1>
            <p className="mt-3 text-sm leading-6 text-shop_light_text">
              This account doesn’t have access to store management. Sign in with the verified admin account to continue.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <SignOutButton>
                <Button className="w-full sm:w-auto" size="lg">Sign out and use another account</Button>
              </SignOutButton>
              <Link
                href="/"
                className={buttonVariants({ variant: "outline", className: "w-full sm:w-auto", size: "lg" })}
              >
                Back to the shop
              </Link>
            </div>
          </section>
        </Container>
      </div>
    );
  }

  return (
    <div className="min-h-[60vh] bg-shop-light-bg py-10 sm:py-14">
      <Container>
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-shop-dark-red">
            Store administration
          </p>
            <h1 className="mt-2 text-2xl font-bold text-dark sm:text-3xl">Manage your store</h1>
            <p className="mt-2 text-sm text-shop_light_text">
              Signed in as {user.primaryEmailAddress?.emailAddress}
            </p>
          </div>
        </div>
        <AdminDashboard />
      </Container>
    </div>
  );
}
