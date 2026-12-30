import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { Link } from "react-router-dom";

import Loader from "../common/Loader";
import { useAuth } from "../../context/useAuth";
import { useToast } from "../../context/useToast";
import { reviewService } from "../../services/reviewService";

import type { Product } from "../../types/product";
import type { ProductReview } from "../../types/review";

import "./pdpCommunityFlat.css";

interface ProductReviewsProps {
  product: Product;
}

interface ReviewFormValues {
  rating: string;
  title: string;
  comment: string;
}

interface RatingDistributionItem {
  rating: number;
  count: number;
  percentage: number;
}

interface DropdownOption {
  value: string;
  label: string;
}

const initialFormValues: ReviewFormValues = {
  rating: "5",
  title: "",
  comment: "",
};

const RATING_OPTIONS: DropdownOption[] = [
  { value: "5", label: "5 - Excellent" },
  { value: "4", label: "4 - Very Good" },
  { value: "3", label: "3 - Good" },
  { value: "2", label: "2 - Average" },
  { value: "1", label: "1 - Poor" },
];

const FILTER_OPTIONS: DropdownOption[] = [
  { value: "0", label: "All Ratings" },
  { value: "5", label: "5 Star" },
  { value: "4", label: "4 Star" },
  { value: "3", label: "3 Star" },
  { value: "2", label: "2 Star" },
  { value: "1", label: "1 Star" },
];

const REVIEW_TITLE_MAX_LENGTH = 100;
const REVIEW_COMMENT_MAX_LENGTH = 1000;

/* ==========================================================================
   Inline SVG Icons
   ========================================================================== */

const StarIcon = ({ filled = true, size = 14 }: { filled?: boolean; size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={filled ? "currentColor" : "none"}
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

const AlertCircleIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const CheckCircleIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const EditSquareIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const LockIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const InfoIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);

const PencilIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
  </svg>
);

const TrashIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
);

const UserCircleIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="10" r="3" />
    <path d="M6.168 18.849A4 4 0 0 1 10 16h4a4 4 0 0 1 3.834 2.855" />
  </svg>
);

const ChatTextIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    <line x1="8" y1="9" x2="16" y2="9" />
    <line x1="8" y1="13" x2="13" y2="13" />
  </svg>
);

const ChevronDownIcon = ({ rotated }: { rotated: boolean }) => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`pdp-dd-chevron${rotated ? " is-open" : ""}`}
    aria-hidden="true"
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

/* ==========================================================================
   Custom Accessible Flat Dropdown
   ========================================================================== */

interface FlatDropdownProps {
  id: string;
  label: string;
  value: string;
  options: DropdownOption[];
  disabled?: boolean;
  compact?: boolean;
  onChange: (value: string) => void;
}

const FlatDropdown = ({
  id,
  label,
  value,
  options,
  disabled = false,
  compact = false,
  onChange,
}: FlatDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const selectedOption =
    options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen]);

  const toggleMenu = () => {
    if (disabled) return;
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        setActiveIndex(options.findIndex((opt) => opt.value === value));
      }
      return next;
    });
  };

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (event.key === "Escape") {
      setIsOpen(false);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setActiveIndex(options.findIndex((opt) => opt.value === value));
      } else {
        setActiveIndex((prev) => (prev + 1) % options.length);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setActiveIndex(options.findIndex((opt) => opt.value === value));
      } else {
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      }
      return;
    }

    if ((event.key === "Enter" || event.key === " ") && isOpen) {
      event.preventDefault();
      if (activeIndex >= 0 && options[activeIndex]) {
        handleSelect(options[activeIndex].value);
      }
    }
  };

  return (
    <div
      ref={wrapperRef}
      className={`pdp-dd${compact ? " pdp-dd--compact" : ""}`}
    >
      <button
        id={id}
        type="button"
        className={`pdp-dd-trigger${isOpen ? " is-open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={label}
        disabled={disabled}
        onClick={toggleMenu}
        onKeyDown={handleKeyDown}
      >
        <span className="pdp-dd-value">{selectedOption?.label}</span>
        <ChevronDownIcon rotated={isOpen} />
      </button>

      {isOpen ? (
        <ul className="pdp-dd-menu" role="listbox" aria-label={label}>
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isActive = index === activeIndex;

            return (
              <li
                key={option.value}
                role="option"
                aria-selected={isSelected}
                className={`pdp-dd-option${isSelected ? " is-selected" : ""}${
                  isActive ? " is-active" : ""
                }`}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => handleSelect(option.value)}
              >
                {option.label}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
};

/* ==========================================================================
   Helpers
   ========================================================================== */

const sortReviewsByDate = (reviews: ProductReview[]): ProductReview[] => {
  return [...reviews].sort(
    (first, second) =>
      new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime()
  );
};

const formatReviewDate = (value: string): string => {
  const reviewDate = new Date(value);
  if (Number.isNaN(reviewDate.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
  }).format(reviewDate);
};

const getReviewTitle = (review: ProductReview): string => {
  const title = review.title?.trim();
  return title ? title : `${review.rating}-star product review`;
};

const getRatingLabel = (rating: number): string => {
  switch (rating) {
    case 5:
      return "Excellent";
    case 4:
      return "Very Good";
    case 3:
      return "Good";
    case 2:
      return "Average";
    case 1:
      return "Poor";
    default:
      return "Not Rated";
  }
};

const getRatingToneClass = (rating: number): string => {
  if (rating >= 4) return "is-high";
  if (rating === 3) return "is-mid";
  return "is-low";
};

const ReviewStars = ({ rating, label }: { rating: number; label?: string }) => {
  const normalizedRating = Math.max(0, Math.min(5, Math.round(rating)));

  return (
    <span
      className="pr-stars"
      aria-label={label ?? `${normalizedRating} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <span
          key={index}
          className={`pr-star${index < normalizedRating ? " is-filled" : ""}`}
        >
          <StarIcon filled={index < normalizedRating} size={13} />
        </span>
      ))}
    </span>
  );
};

/* ==========================================================================
   Main Component
   ========================================================================== */

const ProductReviews = ({ product }: ProductReviewsProps) => {
  const reviewFormRef = useRef<HTMLDivElement | null>(null);

  const { currentUser, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [formValues, setFormValues] =
    useState<ReviewFormValues>(initialFormValues);
  const [editingReviewId, setEditingReviewId] = useState<string>("");
  const [ratingFilter, setRatingFilter] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [deletingReviewId, setDeletingReviewId] = useState<string>("");
  const [loadError, setLoadError] = useState<string>("");
  const [formError, setFormError] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const userRole = currentUser?.role;
  const canWriteReview = userRole === "CUSTOMER" || userRole === "ADMIN";

  useEffect(() => {
    let isMounted = true;

    const loadReviews = async (): Promise<void> => {
      try {
        setIsLoading(true);
        setLoadError("");

        const result = await reviewService.getReviewsByProductId(product.id);
        if (!isMounted) return;

        setReviews(sortReviewsByDate(result));
      } catch {
        if (!isMounted) return;
        setLoadError(
          "Unable to load reviews. Please make sure JSON Server is running."
        );
        setReviews([]);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    setReviews([]);
    setFormValues(initialFormValues);
    setEditingReviewId("");
    setRatingFilter(0);
    setFormError("");
    setSuccessMessage("");
    setDeletingReviewId("");

    void loadReviews();

    return () => {
      isMounted = false;
    };
  }, [product.id]);

  const publishedReviews = useMemo(
    () => reviews.filter((review) => review.status === "PUBLISHED"),
    [reviews]
  );

  const filteredReviews = useMemo(() => {
    if (ratingFilter === 0) return publishedReviews;
    return publishedReviews.filter((review) => review.rating === ratingFilter);
  }, [publishedReviews, ratingFilter]);

  const averageRating = useMemo(() => {
    if (publishedReviews.length === 0) return 0;
    const total = publishedReviews.reduce((sum, r) => sum + r.rating, 0);
    return Number((total / publishedReviews.length).toFixed(1));
  }, [publishedReviews]);

  const ratingDistribution = useMemo<RatingDistributionItem[]>(() => {
    return [5, 4, 3, 2, 1].map((rating) => {
      const count = publishedReviews.filter((r) => r.rating === rating).length;
      const percentage =
        publishedReviews.length > 0
          ? Math.round((count / publishedReviews.length) * 100)
          : 0;

      return { rating, count, percentage };
    });
  }, [publishedReviews]);

  const currentUserReview = useMemo(() => {
    if (!currentUser) return null;
    return reviews.find((review) => review.userId === currentUser.id) ?? null;
  }, [currentUser, reviews]);

  const reviewCountLabel =
    publishedReviews.length === 1
      ? "1 published review"
      : `${publishedReviews.length} published reviews`;

  const clearFormMessages = (): void => {
    setFormError("");
    setSuccessMessage("");
  };

  const handleFormChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ): void => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    clearFormMessages();
  };

  const handleRatingChange = (value: string): void => {
    setFormValues((prev) => ({ ...prev, rating: value }));
    clearFormMessages();
  };

  const validateForm = (): boolean => {
    const rating = Number(formValues.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setFormError("Select a rating between 1 and 5.");
      return false;
    }

    const reviewTitle = formValues.title.trim();
    if (!reviewTitle) {
      setFormError("Review title is required.");
      return false;
    }
    if (reviewTitle.length > REVIEW_TITLE_MAX_LENGTH) {
      setFormError(
        `Review title cannot exceed ${REVIEW_TITLE_MAX_LENGTH} characters.`
      );
      return false;
    }

    const reviewComment = formValues.comment.trim();
    if (!reviewComment) {
      setFormError("Review comment is required.");
      return false;
    }
    if (reviewComment.length > REVIEW_COMMENT_MAX_LENGTH) {
      setFormError(
        `Review comment cannot exceed ${REVIEW_COMMENT_MAX_LENGTH} characters.`
      );
      return false;
    }

    return true;
  };

  const resetReviewForm = (): void => {
    setFormValues(initialFormValues);
    setEditingReviewId("");
    setFormError("");
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();

    if (!currentUser || !canWriteReview) {
      setFormError("Only customer and admin accounts can write reviews.");
      return;
    }

    if (!validateForm()) return;

    try {
      setIsSaving(true);
      setFormError("");
      setSuccessMessage("");

      const normalizedRating = Number(formValues.rating);
      const normalizedTitle = formValues.title.trim();
      const normalizedComment = formValues.comment.trim();

      if (editingReviewId) {
        const updatedReview = await reviewService.updateReview(
          editingReviewId,
          {
            rating: normalizedRating,
            title: normalizedTitle,
            comment: normalizedComment,
            updatedAt: new Date().toISOString(),
          }
        );

        setReviews((prev) =>
          sortReviewsByDate(
            prev.map((review) =>
              review.id === editingReviewId
                ? { ...review, ...updatedReview }
                : review
            )
          )
        );

        setSuccessMessage("Review updated successfully.");
        showToast(
          "Review updated",
          "Your product review was updated successfully.",
          "success"
        );
      } else {
        if (currentUserReview) {
          setFormError(
            currentUserReview.status === "HIDDEN"
              ? "You already submitted a review for this product. The review is currently hidden."
              : "You have already reviewed this product."
          );
          return;
        }

        const createdReview = await reviewService.createReview({
          productId: product.id,
          userId: currentUser.id,
          userName: currentUser.name,
          rating: normalizedRating,
          title: normalizedTitle,
          comment: normalizedComment,
          status: "PUBLISHED",
        });

        setReviews((prev) => sortReviewsByDate([createdReview, ...prev]));
        setSuccessMessage("Review submitted successfully.");
        showToast(
          "Review submitted",
          "Your product review was published successfully.",
          "success"
        );
      }

      resetReviewForm();
    } catch {
      setFormError(
        editingReviewId
          ? "Unable to update the review. Please try again."
          : "Unable to submit the review. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (review: ProductReview): void => {
    setEditingReviewId(review.id);
    setFormValues({
      rating: String(review.rating),
      title: review.title ?? "",
      comment: review.comment,
    });
    clearFormMessages();

    window.requestAnimationFrame(() => {
      reviewFormRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });
  };

  const handleCancelEdit = (): void => {
    resetReviewForm();
    setSuccessMessage("");
  };

  const handleDelete = async (reviewId: string): Promise<void> => {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this review?"
    );
    if (!shouldDelete) return;

    try {
      setDeletingReviewId(reviewId);
      await reviewService.deleteReview(reviewId);

      setReviews((prev) => prev.filter((review) => review.id !== reviewId));
      if (editingReviewId === reviewId) {
        resetReviewForm();
      }

      showToast(
        "Review deleted",
        "The review was deleted successfully.",
        "success"
      );
    } catch {
      showToast("Unable to delete review", "Please try again.", "danger");
    } finally {
      setDeletingReviewId("");
    }
  };

  if (isLoading) {
    return <Loader message="Loading reviews..." />;
  }

  const safeProductId = product.id ?? "default";

  return (
    <section
      className="pr-module"
      aria-labelledby={`product-reviews-title-${safeProductId}`}
    >
      <div className="pr-heading">
        <div>
          <h3
            id={`product-reviews-title-${safeProductId}`}
            className="pr-title"
          >
            Ratings &amp; Reviews
          </h3>
          <p className="pr-subtitle">
            Ratings and experiences shared by ShopEase customers.
          </p>
        </div>

        {publishedReviews.length > 0 ? (
          <span className="pr-count-badge">{publishedReviews.length}</span>
        ) : null}
      </div>

      {loadError ? (
        <div className="pdp-alert pdp-alert--error" role="alert">
          <AlertCircleIcon />
          <span>{loadError}</span>
        </div>
      ) : null}

      <div className="pr-top-grid">
        <section
          className="pr-summary-card"
          aria-labelledby={`rating-summary-title-${safeProductId}`}
        >
          <h4
            id={`rating-summary-title-${safeProductId}`}
            className="pr-card-title"
          >
            Rating Summary
          </h4>

          <div className="pr-average-row">
            <div className="pr-average-value">{averageRating.toFixed(1)}</div>
            <div className="pr-average-meta">
              <span className="pr-average-scale">out of 5</span>
              <ReviewStars
                rating={averageRating}
                label={`${averageRating.toFixed(1)} out of 5 stars`}
              />
            </div>
          </div>

          <p className="pr-summary-count">Based on {reviewCountLabel}.</p>

          <div className="pr-distribution">
            {ratingDistribution.map((item) => (
              <div className="pr-distribution-row" key={item.rating}>
                <span className="pr-distribution-label">
                  {item.rating}
                  <StarIcon filled size={11} />
                </span>

                <div
                  className="pr-distribution-track"
                  role="progressbar"
                  aria-label={`${item.rating}-star reviews`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={item.percentage}
                >
                  <span
                    className={`pr-distribution-fill ${getRatingToneClass(
                      item.rating
                    )}`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>

                <span className="pr-distribution-count">{item.count}</span>
              </div>
            ))}
          </div>
        </section>

        <section
          ref={reviewFormRef}
          className="pr-form-card"
          aria-labelledby={`review-form-title-${safeProductId}`}
        >
          <div className="pr-form-header">
            <div>
              <h4
                id={`review-form-title-${safeProductId}`}
                className="pr-card-title"
              >
                {editingReviewId ? "Edit Your Review" : "Write a Review"}
              </h4>
              <p className="pr-form-desc">
                Share a clear and useful experience with other customers.
              </p>
            </div>

            <span className="pr-form-icon" aria-hidden="true">
              <EditSquareIcon />
            </span>
          </div>

          {formError ? (
            <div className="pdp-alert pdp-alert--error" role="alert">
              <AlertCircleIcon />
              <span>{formError}</span>
            </div>
          ) : null}

          {successMessage ? (
            <div className="pdp-alert pdp-alert--success" role="status">
              <CheckCircleIcon />
              <span>{successMessage}</span>
            </div>
          ) : null}

          {!isAuthenticated ? (
            <div className="pr-notice">
              <LockIcon />
              <p>
                Please{" "}
                <Link to="/login" className="pr-notice-link">
                  sign in
                </Link>{" "}
                to write a product review.
              </p>
            </div>
          ) : !canWriteReview ? (
            <div className="pr-notice">
              <InfoIcon />
              <p>
                Reviews can be written only by customer and administrator
                accounts.
              </p>
            </div>
          ) : currentUserReview && !editingReviewId ? (
            <div className="pr-existing">
              <span className="pr-existing-icon" aria-hidden="true">
                <CheckCircleIcon />
              </span>

              <div className="pr-existing-body">
                <strong>You already reviewed this product</strong>
                <p>
                  {currentUserReview.status === "HIDDEN"
                    ? "The review is currently hidden and cannot be displayed publicly."
                    : "You can update the existing review if your experience has changed."}
                </p>

                <button
                  type="button"
                  className="pdp-btn pdp-btn--outline"
                  onClick={() => handleEdit(currentUserReview)}
                >
                  <PencilIcon />
                  <span>Edit My Review</span>
                </button>
              </div>
            </div>
          ) : (
            <form
              className="pr-form"
              noValidate
              onSubmit={(event) => {
                void handleSubmit(event);
              }}
            >
              <div className="pdp-field">
                <label
                  className="pdp-label"
                  htmlFor={`review-rating-${safeProductId}`}
                >
                  Rating
                </label>

                <FlatDropdown
                  id={`review-rating-${safeProductId}`}
                  label="Rating"
                  value={formValues.rating}
                  options={RATING_OPTIONS}
                  disabled={isSaving}
                  onChange={handleRatingChange}
                />
              </div>

              <div className="pdp-field">
                <div className="pdp-label-row">
                  <label
                    className="pdp-label"
                    htmlFor={`review-title-${safeProductId}`}
                  >
                    Title
                  </label>
                  <span className="pr-char-count">
                    {formValues.title.length}/{REVIEW_TITLE_MAX_LENGTH}
                  </span>
                </div>

                <input
                  id={`review-title-${safeProductId}`}
                  name="title"
                  type="text"
                  className="pdp-input"
                  value={formValues.title}
                  maxLength={REVIEW_TITLE_MAX_LENGTH}
                  disabled={isSaving}
                  placeholder="Summarise your experience"
                  onChange={handleFormChange}
                />
              </div>

              <div className="pdp-field">
                <div className="pdp-label-row">
                  <label
                    className="pdp-label"
                    htmlFor={`review-comment-${safeProductId}`}
                  >
                    Review
                  </label>
                  <span className="pr-char-count">
                    {formValues.comment.length}/{REVIEW_COMMENT_MAX_LENGTH}
                  </span>
                </div>

                <textarea
                  id={`review-comment-${safeProductId}`}
                  name="comment"
                  className="pdp-textarea"
                  rows={4}
                  value={formValues.comment}
                  maxLength={REVIEW_COMMENT_MAX_LENGTH}
                  disabled={isSaving}
                  placeholder="Share details about quality, fit, performance, or overall experience"
                  onChange={handleFormChange}
                />
              </div>

              <div className="pr-form-actions">
                <button
                  type="submit"
                  className="pdp-btn pdp-btn--primary"
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <span className="pdp-spinner" aria-hidden="true" />
                  ) : null}
                  <span>
                    {editingReviewId ? "Update Review" : "Submit Review"}
                  </span>
                </button>

                {editingReviewId ? (
                  <button
                    type="button"
                    className="pdp-btn pdp-btn--neutral"
                    disabled={isSaving}
                    onClick={handleCancelEdit}
                  >
                    Cancel
                  </button>
                ) : null}
              </div>
            </form>
          )}
        </section>
      </div>

      <section
        className="pr-list-section"
        aria-labelledby={`customer-reviews-title-${safeProductId}`}
      >
        <div className="pr-list-header">
          <div>
            <h4
              id={`customer-reviews-title-${safeProductId}`}
              className="pr-card-title"
            >
              Customer Reviews
            </h4>
            <p className="pr-list-subtitle">
              {ratingFilter === 0
                ? reviewCountLabel
                : `${filteredReviews.length} ${
                    filteredReviews.length === 1 ? "review" : "reviews"
                  } with ${ratingFilter} stars`}
            </p>
          </div>

          <div className="pr-filter-wrap">
            <FlatDropdown
              id={`review-filter-${safeProductId}`}
              label="Filter customer reviews by rating"
              value={String(ratingFilter)}
              options={FILTER_OPTIONS}
              compact
              onChange={(val) => setRatingFilter(Number(val))}
            />
          </div>
        </div>

        {filteredReviews.length === 0 ? (
          <div className="pr-empty">
            <span className="pr-empty-icon" aria-hidden="true">
              <ChatTextIcon />
            </span>

            <div>
              <strong>
                {ratingFilter === 0
                  ? "No customer reviews yet"
                  : `No ${ratingFilter}-star reviews found`}
              </strong>
              <p>
                {ratingFilter === 0
                  ? "Be the first customer to share an experience with this product."
                  : "Choose another rating filter to view available reviews."}
              </p>
            </div>
          </div>
        ) : (
          <div className="pr-list">
            {filteredReviews.map((review) => {
              const isReviewOwner = currentUser?.id === review.userId;
              const canDeleteReview =
                isReviewOwner || currentUser?.role === "ADMIN";
              const isDeleting = deletingReviewId === review.id;

              return (
                <article key={review.id} className="pr-card">
                  <div className="pr-card-header">
                    <div className="pr-card-heading">
                      <span
                        className={`pr-rating-badge ${getRatingToneClass(
                          review.rating
                        )}`}
                        aria-label={`${
                          review.rating
                        } out of 5 stars, ${getRatingLabel(review.rating)}`}
                      >
                        {review.rating}
                        <StarIcon filled size={10} />
                      </span>

                      <h5 className="pr-review-title">
                        {getReviewTitle(review)}
                      </h5>
                    </div>

                    {canDeleteReview ? (
                      <div className="pr-card-actions">
                        {isReviewOwner ? (
                          <button
                            type="button"
                            className="pdp-btn pdp-btn--outline pdp-btn--sm"
                            disabled={isDeleting}
                            onClick={() => handleEdit(review)}
                          >
                            <PencilIcon />
                            <span>Edit</span>
                          </button>
                        ) : null}

                        <button
                          type="button"
                          className="pdp-btn pdp-btn--danger pdp-btn--sm"
                          disabled={isDeleting}
                          onClick={() => {
                            void handleDelete(review.id);
                          }}
                        >
                          {isDeleting ? (
                            <span className="pdp-spinner" aria-hidden="true" />
                          ) : (
                            <TrashIcon />
                          )}
                          <span>Delete</span>
                        </button>
                      </div>
                    ) : null}
                  </div>

                  <ReviewStars rating={review.rating} />

                  <p className="pr-comment">{review.comment}</p>

                  <footer className="pr-meta">
                    <span className="pr-author">
                      <UserCircleIcon />
                      <span>{review.userName}</span>
                    </span>

                    <span className="pr-meta-sep" aria-hidden="true">
                      •
                    </span>

                    <time dateTime={review.createdAt}>
                      {formatReviewDate(review.createdAt)}
                    </time>

                    {review.updatedAt !== review.createdAt ? (
                      <>
                        <span className="pr-meta-sep" aria-hidden="true">
                          •
                        </span>
                        <span>Edited</span>
                      </>
                    ) : null}
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </section>
  );
};

export default ProductReviews;