"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, Send, X } from "lucide-react";

type ProductMatch = {
  id: string;
  name: string;
  slug?: string;
  price?: number;
  stock?: number;
  searchableText: string;
};

type ChatMessage = {
  id: number;
  role: "assistant" | "customer";
  content: string;
  link?: { href: string; label: string };
  products?: ProductMatch[];
};

const quickQuestions = [
  "How does delivery work?",
  "What can I pay with?",
  "Find fresh produce",
];

const initialMessage: ChatMessage = {
  id: 0,
  role: "assistant",
  content:
    "Hi! Looking for something in the shop, or have a question about payment or delivery? I can help with that.",
};

const contactLink = { href: "/contact", label: "Contact the store" };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readProducts(value: unknown): ProductMatch[] {
  if (!Array.isArray(value)) {
    throw new Error("The product catalog response was invalid.");
  }

  return value.flatMap((entry) => {
    if (!isRecord(entry) || typeof entry._id !== "string" || typeof entry.name !== "string") {
      return [];
    }

    const slug = isRecord(entry.slug) && typeof entry.slug.current === "string"
      ? entry.slug.current
      : undefined;
    const categories = Array.isArray(entry.categories)
      ? entry.categories.filter((category): category is string => typeof category === "string")
      : [];
    const variant = typeof entry.variant === "string"
      ? entry.variant.replace("freshproduce", "fresh produce").replace("frozenfood", "frozen food")
      : "";
    const price = typeof entry.price === "number" ? entry.price : undefined;
    const stock = typeof entry.stock === "number" ? entry.stock : undefined;

    return [{
      id: entry._id,
      name: entry.name,
      slug,
      price,
      stock,
      searchableText: `${entry.name} ${variant} ${categories.join(" ")}`.toLowerCase(),
    }];
  });
}

function productSearchTerms(message: string) {
  const ignoredWords = new Set([
    "a", "an", "and", "can", "do", "find", "for", "have", "help", "i", "me",
    "my", "of", "please", "product", "show", "some", "the", "to", "with",
  ]);
  return message
    .toLowerCase()
    .match(/[a-z0-9]+/g)
    ?.filter((word) => word.length > 1 && !ignoredWords.has(word)) ?? [];
}

function rankProducts(products: ProductMatch[], message: string) {
  const terms = productSearchTerms(message);
  if (terms.length === 0) return [];

  return products
    .map((product) => ({
      product,
      score: terms.reduce(
        (score, term) => score + (product.searchableText.includes(term) ? 1 : 0),
        0,
      ),
    }))
    .filter(({ score }) => score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, 4)
    .map(({ product }) => product);
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-ZM", {
    style: "currency",
    currency: "ZMW",
    maximumFractionDigits: 2,
  }).format(price);
}

function getStoreAnswer(message: string): Omit<ChatMessage, "id" | "role"> | null {
  const text = message.toLowerCase();

  if (/\b(are you an ai|are you artificial intelligence|who are you)\b/.test(text)) {
    return {
      content:
        "I’m an automated helper for the shop, not a person. I can search products and answer common questions, but I can’t look up private orders.",
    };
  }

  if (/^(hi|hello|hey|good morning|good afternoon)\b/.test(text)) {
    return {
      content:
        "Hello! What can I help you find? You can ask about a product, delivery, payment, or the shop’s hours.",
    };
  }

  if (/\b(order status|track|tracking|where is my order|order number)\b/.test(text)) {
    return {
      content:
        "I can’t check individual orders here. Get in touch with the shop and include your order number so the team can look it up.",
      link: contactLink,
    };
  }

  if (/\b(delivery|deliver|shipping|fee|fees|coverage|address)\b/.test(text)) {
    return {
      content:
        "At checkout, choose a saved address, enter a new one, or pin your location on the map. The shop will confirm whether it can deliver to you, along with any fee and the timing. Delivery isn’t included in the product total.",
      link: contactLink,
    };
  }

  if (/\b(payment|pay|paid|mobile money|stripe|flutterwave|airtel|mtn|zamtel|card)\b/.test(text)) {
    return {
      content:
        "You can pay with MTN, Airtel, or Zamtel mobile money through Flutterwave, or use a card through Stripe. Your order is marked paid after the provider confirms the payment.",
      link: { href: "/faqs", label: "Read the FAQs" },
    };
  }

  if (/\b(hours|open|closed|phone|email|contact|location|visit)\b/.test(text)) {
    return {
      content:
        "You’ll find the shop in Makeni, Lusaka. It’s open Monday to Saturday, 8:00 am to 10:00 pm, and closed on Sundays.",
      link: contactLink,
    };
  }

  if (/\b(cancel|cancellation|return|refund|damaged|incorrect|complaint)\b/.test(text)) {
    return {
      content:
        "Please contact the shop as soon as you can. Include your order number, and the team will review your request.",
      link: contactLink,
    };
  }

  if (/\b(how.*\border|place.*order|checkout|shopping cart|how to shop|browse the shop)\b/.test(text)) {
    return {
      content:
        "Browse the shop, add what you need to your cart, then head to checkout. You can choose an address or map pin and select a payment method there. You’ll need to sign in to place the order.",
      link: { href: "/shop", label: "Browse the shop" },
    };
  }

  return null;
}

export default function StoreAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([initialMessage]);
  const [isResponding, setIsResponding] = useState(false);
  const [catalog, setCatalog] = useState<ProductMatch[] | null>(null);
  const nextId = useRef(1);
  const endOfMessages = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfMessages.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isResponding]);

  const loadCatalog = async () => {
    if (catalog) return catalog;
    const response = await fetch("/api/products?sort=asc", { cache: "no-store" });
    if (!response.ok) {
      throw new Error("The product catalog could not be loaded.");
    }
    const products = readProducts(await response.json());
    setCatalog(products);
    return products;
  };

  const sendMessage = async (question: string) => {
    const trimmedQuestion = question.trim().slice(0, 300);
    if (!trimmedQuestion || isResponding) return;

    const customerMessage: ChatMessage = {
      id: nextId.current++,
      role: "customer",
      content: trimmedQuestion,
    };
    setMessages((current) => [...current, customerMessage]);
    setInput("");
    setIsResponding(true);

    try {
      const storeAnswer = getStoreAnswer(trimmedQuestion);
      if (storeAnswer) {
        const reply: ChatMessage = {
          id: nextId.current++,
          role: "assistant",
          ...storeAnswer,
        };
        setMessages((current) => [
          ...current,
          reply,
        ]);
        return;
      }

      if (productSearchTerms(trimmedQuestion).length === 0) {
        const reply: ChatMessage = {
          id: nextId.current++,
          role: "assistant",
          content: "Tell me the product or category you’re looking for and I’ll search the shop.",
          link: { href: "/shop", label: "Browse the shop" },
        };
        setMessages((current) => [...current, reply]);
        return;
      }

      const products = await loadCatalog();
      const matches = rankProducts(products, trimmedQuestion);
      const reply: ChatMessage = matches.length > 0
        ? {
            id: nextId.current++,
            role: "assistant",
            content: "Here’s what I found:",
            products: matches,
          }
        : {
            id: nextId.current++,
            role: "assistant",
            content:
              "I couldn’t find that in the shop. Try another name, or browse all products.",
            link: { href: "/shop", label: "Browse the shop" },
          };
      setMessages((current) => [
        ...current,
        reply,
      ]);
    } catch (error) {
      console.error("Store assistant could not answer the product question:", error);
      const reply: ChatMessage = {
        id: nextId.current++,
        role: "assistant",
        content:
          "I couldn’t load the product list just now. Try again in a moment, or browse the shop.",
        link: { href: "/shop", label: "Browse the shop" },
      };
      setMessages((current) => [
        ...current,
        reply,
      ]);
    } finally {
      setIsResponding(false);
    }
  };

  return (
    <div className="fixed bottom-24 right-4 z-[60]">
      {isOpen && (
        <section
          id="store-assistant-panel"
          aria-label="Abo Abbas store assistant"
          className="mb-3 flex h-[min(34rem,calc(100dvh-8rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-2xl"
        >
          <header className="flex items-start justify-between gap-3 bg-shop-dark-green px-4 py-4 text-white">
            <div>
              <h2 className="font-semibold">Ask the shop</h2>
              <p className="mt-1 text-xs leading-5 text-white/80">
                Product and store questions · no order tracking
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close shopping assistant"
              className="rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-white"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </header>

          <div
            role="log"
            aria-live="polite"
            aria-relevant="additions text"
            className="flex-1 space-y-3 overflow-y-auto bg-shop-light-bg p-4"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={`max-w-[90%] rounded-2xl px-3.5 py-3 text-sm leading-5 ${
                  message.role === "customer"
                    ? "ml-auto rounded-br-sm bg-shop-dark-green text-white"
                    : "mr-auto rounded-bl-sm border border-black/[0.06] bg-white text-dark shadow-sm"
                }`}
              >
                <p>{message.content}</p>
                {message.products && (
                  <ul className="mt-2 space-y-2">
                    {message.products.map((product) => (
                      <li
                        key={product.id}
                        className="rounded-xl border border-black/[0.06] bg-shop-light-bg px-3 py-2"
                      >
                        {product.slug ? (
                          <Link
                            href={`/product/${encodeURIComponent(product.slug)}`}
                            className="font-semibold text-shop-dark-red underline-offset-2 hover:underline"
                          >
                            {product.name}
                          </Link>
                        ) : (
                          <span className="font-semibold text-dark">{product.name}</span>
                        )}
                        {typeof product.price === "number" && (
                          <span className="mt-0.5 block text-xs text-shop_light_text">
                            {formatPrice(product.price)}
                          </span>
                        )}
                        {product.stock === 0 && (
                          <span className="mt-0.5 block text-xs text-shop_light_text">
                            Listed as out of stock
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                {message.link && (
                  <Link
                    href={message.link.href}
                    className="mt-2 inline-flex font-semibold text-shop-dark-red underline-offset-2 hover:underline"
                  >
                    {message.link.label}
                  </Link>
                )}
              </div>
            ))}
            {isResponding && (
              <p className="mr-auto rounded-2xl border border-black/[0.06] bg-white px-3.5 py-3 text-sm text-shop_light_text">
                One moment, I’m checking…
              </p>
            )}
            <div ref={endOfMessages} />
          </div>

          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2 border-t border-black/[0.06] bg-white px-3 pt-3">
              {quickQuestions.map((question) => (
                <button
                  key={question}
                  type="button"
                  disabled={isResponding}
                  onClick={() => void sendMessage(question)}
                  className="rounded-full border border-black/10 px-3 py-1.5 text-xs font-medium text-shop_light_text transition-colors hover:border-shop-dark-green/30 hover:bg-shop-dark-green/[0.04] hover:text-shop-dark-green disabled:opacity-50"
                >
                  {question}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(event) => {
              event.preventDefault();
              void sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-black/[0.06] bg-white p-3"
          >
            <label htmlFor="store-assistant-message" className="sr-only">
              Ask about products or the store
            </label>
            <input
              id="store-assistant-message"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              maxLength={300}
              placeholder="Ask about products or the store…"
              className="h-10 min-w-0 flex-1 rounded-full border border-black/10 bg-shop-light-bg px-4 text-sm outline-none transition focus:border-shop-dark-green/40 focus:ring-2 focus:ring-shop-dark-green/15"
            />
            <button
              type="submit"
              disabled={!input.trim() || isResponding}
              aria-label="Send message"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-shop-dark-green text-white transition-colors hover:bg-shop-dark-green/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send aria-hidden="true" className="size-4" />
            </button>
          </form>
          <p className="bg-white px-4 pb-3 text-[11px] leading-4 text-shop_light_text">
            This assistant uses store FAQs and catalog search; it does not generate
            AI responses or access personal order details.
          </p>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls={isOpen ? "store-assistant-panel" : undefined}
        aria-label={isOpen ? "Close shopping assistant" : "Open shopping assistant"}
        className="ml-auto flex h-14 items-center gap-2 rounded-full bg-shop-dark-green px-5 text-sm font-semibold text-white shadow-lg shadow-black/15 transition hover:-translate-y-0.5 hover:bg-shop-dark-green/90 focus-visible:outline-white"
      >
        {isOpen ? (
          <X aria-hidden="true" className="size-5" />
        ) : (
          <MessageCircle aria-hidden="true" className="size-5" />
        )}
        <span>{isOpen ? "Close" : "Need help?"}</span>
      </button>
    </div>
  );
}
