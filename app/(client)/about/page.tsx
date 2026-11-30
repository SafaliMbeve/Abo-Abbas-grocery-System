import type { Metadata } from "next";
import { InfoSection, StoreInfoPage } from "@/components/StoreInfoPage";
import { InfoLink } from "@/components/StoreInfoPage";

export const metadata: Metadata = {
  title: "About Us | Abo Abbas",
  description:
    "Learn about Abo Abbas, a Lusaka-based shop for everyday groceries and essentials.",
};

export default function AboutPage() {
  return (
    <StoreInfoPage
      title="About Us"
      intro="We’re a local shop in Makeni, Lusaka, with groceries and everyday essentials available to browse online."
    >
      <InfoSection title="What we offer">
        <p>
          Browse a range of everyday products, including fresh produce, meat,
          bakery items, skincare, toiletries, snacks, and other household
          essentials. Product availability and current prices are shown in the
          shop.
        </p>
        <p>
          Browse what’s available, check your basket, and place an order online
          when you’re ready.
        </p>
      </InfoSection>
      <InfoSection title="Shopping with us">
        <p>
          Add products to your cart and choose either a delivery address or a
          map pin at checkout. Mobile-money payments go through Flutterwave;
          card payments go through Stripe.
        </p>
        <p>
          Have a question about a product or order? Visit our{" "}
          <InfoLink href="/contact">Contact Us</InfoLink> or{" "}
          <InfoLink href="/help">Help</InfoLink> page.
        </p>
      </InfoSection>
    </StoreInfoPage>
  );
}
