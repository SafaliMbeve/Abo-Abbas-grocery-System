"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Search, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

const SearchBar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const searchTerm = query.trim();
    if (!searchTerm) return;

    setIsOpen(false);
    router.push(`/shop?q=${encodeURIComponent(searchTerm)}`);
  };

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={isOpen ? "Close product search" : "Search products"}
        aria-expanded={isOpen}
        onClick={() => {
          setQuery(searchParams.get("q") ?? "");
          setIsOpen((open) => !open);
        }}
        className="inline-flex size-10 items-center justify-center rounded-full text-light transition-colors hover:bg-shop-light-bg hover:text-shop-dark-red focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-shop-dark-red"
      >
        {isOpen ? (
          <X aria-hidden="true" className="size-5" />
        ) : (
          <Search aria-hidden="true" className="size-5" />
        )}
      </button>
      {isOpen && (
        <form
          role="search"
          onSubmit={handleSubmit}
          className="absolute right-0 top-[calc(100%+0.75rem)] z-50 flex w-[min(20rem,calc(100vw-2rem))] items-center gap-2 rounded-2xl border border-black/10 bg-white p-3 shadow-xl"
        >
          <label htmlFor="header-product-search" className="sr-only">
            Search products
          </label>
          <input
            ref={inputRef}
            id="header-product-search"
            type="search"
            value={query}
            maxLength={100}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products…"
            className="h-10 min-w-0 flex-1 rounded-xl border border-input px-3 text-sm text-dark outline-none focus-visible:border-shop-dark-red focus-visible:ring-2 focus-visible:ring-shop-dark-red/20"
          />
          <button
            type="submit"
            disabled={!query.trim()}
            className="inline-flex h-10 items-center justify-center rounded-xl bg-shop-dark-red px-3 text-sm font-semibold text-white transition-colors hover:bg-shop-dark-red/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Search
          </button>
        </form>
      )}
    </div>
  );
};

export default SearchBar;