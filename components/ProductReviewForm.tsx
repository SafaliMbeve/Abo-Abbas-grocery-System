"use client";

import { SignInButton, useUser } from "@clerk/nextjs";
import { Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type ProductReviewFormProps = {
  productId: string;
};

export default function ProductReviewForm({
  productId,
}: ProductReviewFormProps) {
  const { isLoaded, isSignedIn } = useUser();
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitted(false);

    if (!rating) {
      setError("Choose a star rating from 1 to 5.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, comment }),
      });
      const result: { error?: string } = await response.json();

      if (!response.ok) {
        setError(result.error ?? "Your review could not be submitted.");
        return;
      }

      setRating(0);
      setComment("");
      setSubmitted(true);
      router.refresh();
    } catch {
      setError("Your review could not be submitted. Check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!isLoaded) {
    return <p className="mt-5 text-sm text-gray-600">Loading review form…</p>;
  }

  if (!isSignedIn) {
    return (
      <div className="mt-5 rounded-xl border border-gray-200 p-4">
        <p className="text-sm text-gray-600">
          Sign in to share a rating and review for this product.
        </p>
        <SignInButton mode="modal">
          <button
            type="button"
            className="mt-3 rounded-lg bg-shop-dark-red px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Sign in to review
          </button>
        </SignInButton>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-5 space-y-4 rounded-xl border border-gray-200 p-4"
    >
      <fieldset>
        <legend className="text-sm font-medium text-dark">
          Your rating <span className="text-red-600">*</span>
        </legend>
        <div className="mt-2 flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
              aria-pressed={rating === value}
              className="rounded p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-shop-dark-red"
            >
              <Star
                aria-hidden="true"
                size={24}
                className={
                  value <= rating ? "text-shop-orange" : "text-gray-300"
                }
                fill={value <= rating ? "#fb6c08" : "none"}
              />
            </button>
          ))}
          <span className="ml-2 text-sm text-gray-600">
            {rating ? `${rating} out of 5` : "Select 1 to 5 stars"}
          </span>
        </div>
      </fieldset>

      <div>
        <label
          htmlFor="product-review-comment"
          className="text-sm font-medium text-dark"
        >
          Your review
        </label>
        <textarea
          id="product-review-comment"
          required
          minLength={5}
          maxLength={2000}
          rows={4}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-dark outline-none focus:border-shop-dark-red focus:ring-2 focus:ring-shop-dark-red/20"
          placeholder="What did you think of this product?"
        />
        <p className="mt-1 text-xs text-gray-500">
          5–2,000 characters. Your review will be visible to everyone after you submit it.
        </p>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      {submitted && (
        <p role="status" className="text-sm text-green-700">
          Thanks! Your review is now published on this product page.
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting || rating === 0}
        className="rounded-lg bg-shop-dark-red px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? "Submitting…" : "Submit review"}
      </button>
    </form>
  );
}
