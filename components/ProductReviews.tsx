import dayjs from "dayjs";
import { Star } from "lucide-react";
import type { ProductReview } from "@/sanity/queries";
import ProductReviewForm from "@/components/ProductReviewForm";

type ProductReviewsProps = {
  productId: string;
  reviews: ProductReview[];
};

export default function ProductReviews({
  productId,
  reviews,
}: ProductReviewsProps) {
  const reviewCount = reviews.length;
  const averageRating = reviewCount
    ? reviews.reduce((total, review) => total + review.rating, 0) / reviewCount
    : 0;
  const ratingCounts = [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: reviews.filter((review) => review.rating === rating).length,
  }));

  return (
    <section
      aria-labelledby="product-reviews-title"
      className="border-t border-gray-200 py-10"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-shop-dark-red">
          Customer feedback
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="product-reviews-title"
              className="text-2xl font-semibold tracking-tight text-dark"
            >
              Customer reviews
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              See what other shoppers thought.
            </p>
          </div>
          <p className="text-sm text-gray-600">
            {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:grid-cols-[minmax(180px,0.8fr)_minmax(240px,1.2fr)] sm:p-6">
        <div className="flex flex-col justify-center border-b border-gray-100 pb-5 text-center sm:border-b-0 sm:border-r sm:pb-0 sm:pr-6">
          <p className="text-5xl font-semibold tracking-tight text-dark">
            {reviewCount ? averageRating.toFixed(1) : "—"}
          </p>
          <div
            className="mt-2 flex justify-center gap-1"
            aria-label={
              reviewCount
                ? `${averageRating.toFixed(1)} out of 5 stars`
                : "No ratings yet"
            }
          >
            {[1, 2, 3, 4, 5].map((rating) => (
              <Star
                key={rating}
                aria-hidden="true"
                size={18}
                className={
                  rating <= Math.round(averageRating)
                    ? "text-shop-orange"
                    : "text-gray-300"
                }
                fill={rating <= Math.round(averageRating) ? "#fb6c08" : "none"}
              />
            ))}
          </div>
          <p className="mt-2 text-sm text-gray-600">
            {reviewCount
              ? `Based on ${reviewCount} ${reviewCount === 1 ? "review" : "reviews"}`
              : "No customer ratings yet"}
          </p>
        </div>

        <div className="flex flex-col justify-center gap-2.5">
          {ratingCounts.map(({ rating, count }) => {
            const percentage = reviewCount
              ? Math.round((count / reviewCount) * 100)
              : 0;

            return (
              <div
                key={rating}
                className="grid grid-cols-[32px_minmax(0,1fr)_36px] items-center gap-3 text-sm"
              >
                <span className="text-gray-600">{rating} star</span>
                <div
                  role="progressbar"
                  aria-label={`${rating} star reviews`}
                  aria-valuemin={0}
                  aria-valuemax={reviewCount}
                  aria-valuenow={count}
                  className="h-2 overflow-hidden rounded-full bg-gray-100"
                >
                  <div
                    className="h-full rounded-full bg-shop-orange transition-[width]"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="text-right text-gray-500">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.72fr)] lg:items-start">
        <div>
          <h3 className="text-lg font-semibold text-dark">
            {reviewCount ? "What shoppers are saying" : "Be the first to leave a review"}
          </h3>
          {reviewCount ? (
            <ul className="mt-4 divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-white">
              {reviews.map((review) => (
                <li key={review._id} className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-dark">
                        {review.customerName}
                      </p>
                      <div
                        className="mt-1 flex items-center gap-0.5"
                        aria-label={`${review.rating} out of 5 stars`}
                      >
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <Star
                            key={rating}
                            aria-hidden="true"
                            size={15}
                            className={
                              rating <= review.rating
                                ? "text-shop-orange"
                                : "text-gray-300"
                            }
                            fill={
                              rating <= review.rating ? "#fb6c08" : "none"
                            }
                          />
                        ))}
                      </div>
                    </div>
                    {review.submittedAt && (
                      <time
                        dateTime={review.submittedAt}
                        className="text-xs text-gray-500"
                      >
                        {dayjs(review.submittedAt).format("MMMM D, YYYY")}
                      </time>
                    )}
                  </div>
                  <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-gray-700">
                    {review.comment}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm leading-6 text-gray-600">
              Tried this product? Be the first to leave a review.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="text-lg font-semibold text-dark">Write a review</h3>
          <p className="mt-1 text-sm leading-6 text-gray-600">
            Your rating and review will be visible to all shoppers.
          </p>
          <ProductReviewForm productId={productId} />
        </div>
      </div>
    </section>
  );
}
