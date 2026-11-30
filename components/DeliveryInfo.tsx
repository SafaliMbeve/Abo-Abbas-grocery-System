import Link from "next/link";
import { ArrowRight, MapPin, ShoppingBasket, Store } from "lucide-react";

const steps = [
  {
    icon: ShoppingBasket,
    title: "Pick what you need",
    description: "Browse the shop and add your groceries to the basket.",
  },
  {
    icon: MapPin,
    title: "Choose where to deliver",
    description: "Use a saved address, enter a new one, or drop a pin on the map.",
  },
  {
    icon: Store,
    title: "Check delivery details",
    description:
      "The store will confirm availability, any delivery fee, and timing for your area.",
  },
];

export default function DeliveryInfo() {
  return (
    <section
      aria-labelledby="delivery-info-title"
      className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-7"
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-shop-dark-red">
            Ordering is simple
          </p>
          <h2
            id="delivery-info-title"
            className="mt-1 text-xl font-semibold text-dark sm:text-2xl"
          >
            From basket to doorstep
          </h2>
        </div>
        <Link
          href="/contact"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-shop-dark-red transition-colors hover:text-shop-light-red"
        >
          Ask us about delivery
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <ol className="grid gap-4 md:grid-cols-3">
        {steps.map(({ icon: Icon, title, description }, index) => (
          <li
            key={title}
            className="flex items-start gap-3 rounded-2xl bg-shop-light-bg p-4"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-shop-dark-green shadow-sm">
              <Icon aria-hidden="true" className="size-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-shop_light_text">
                Step {index + 1}
              </p>
              <h3 className="mt-1 font-semibold text-dark">{title}</h3>
              <p className="mt-1 text-sm leading-5 text-shop_light_text">
                {description}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-xs leading-5 text-shop_light_text">
        Delivery areas, fees, and timing depend on your location. Contact the
        store to confirm the details before paying.
      </p>
    </section>
  );
}
