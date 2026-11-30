import type { Metadata } from "next";
import { InfoLink, StoreInfoPage } from "@/components/StoreInfoPage";

export const metadata: Metadata = {
  title: "FAQs | Abo Abbas",
  description: "Answers to common questions about shopping with Abo Abbas.",
};

const questions = [
  {
    question: "How do I place an order?",
    answer:
      "Browse the shop and add what you need to your cart. At checkout, choose a saved or new address, or pin your location on the map, then select how you’d like to pay.",
  },
  {
    question: "Where do you deliver, and how much does delivery cost?",
    answer:
      "The shop confirms whether delivery is available for your area, along with any fee and the timing. These details aren’t included in the website’s product total, so please check with the shop before paying.",
  },
  {
    question: "Which payment methods are supported online?",
    answer:
      "You can use MTN, Airtel, or Zamtel mobile money through Flutterwave, or pay by card through Stripe. What’s available can depend on your provider and account.",
  },
  {
    question: "Why does checkout require a whole-kwacha total?",
    answer:
      "Mobile-money checkout currently accepts whole kwacha only. If your total includes ngwee, adjust the items or quantities in your cart until it’s a whole number.",
  },
  {
    question: "When is my order confirmed?",
    answer:
      "Your order is marked paid after Flutterwave or Stripe confirms the payment. If you’ve paid but don’t see confirmation, wait a moment and contact the shop with your order number. Please don’t pay again until the first payment has been checked.",
  },
  {
    question: "Can I change or cancel an order?",
    answer:
      "Get in touch with the shop as soon as you can and include your order number. Whether a change or cancellation is possible depends on how far along the order is.",
  },
  {
    question: "What if a product is unavailable or there is a problem with delivery?",
    answer:
      "Stock is checked when you place your order. If something is unavailable or you have a delivery concern, contact the shop and the team will look into it.",
  },
  {
    question: "How do I report an incorrect or damaged item?",
    answer:
      "Please contact the shop soon after delivery with your order number and a short description of the problem. Photos can help the team understand what happened.",
  },
];

export default function FAQsPage() {
  return (
    <StoreInfoPage
      title="Frequently Asked Questions"
      intro="Questions about ordering, delivery, or payment? Start here, or get in touch with the shop."
    >
      <div className="divide-y divide-black/[0.06]">
        {questions.map(({ question, answer }) => (
          <details key={question} className="group py-4 first:pt-0 last:pb-0">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-dark marker:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-shop-dark-red">
              {question}
              <span
                aria-hidden="true"
                className="text-xl font-normal text-shop-dark-red transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="mt-3 pr-8 text-sm leading-6 text-shop_light_text">
              {answer}
            </p>
          </details>
        ))}
      </div>
      <p className="mt-7 border-t border-black/[0.06] pt-5 text-sm leading-6 text-shop_light_text">
        Still need help?{" "}
        <InfoLink href="/contact">Contact our shop</InfoLink> and include your
        order number if you have one.
      </p>
    </StoreInfoPage>
  );
}
