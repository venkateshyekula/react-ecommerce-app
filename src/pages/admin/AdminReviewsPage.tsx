import { useEffect, useMemo, useState } from "react";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { reviewService } from "../../services/reviewService";
import type { ProductReview, ReviewStatus } from "../../types/review";
import { useToast } from "../../context/useToast";
import "../../styles/adminPortal.css";

const statusFilterOptions = [
  { value: "", label: "All Statuses" },
  { value: "PUBLISHED", label: "Published" },
  { value: "HIDDEN", label: "Hidden" },
];

const rowStatusOptions = [
  { value: "PUBLISHED", label: "PUBLISHED" },
  { value: "HIDDEN", label: "HIDDEN" },
];

const AdminReviewsPage = () => {
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [searchText, setSearchText] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<ReviewStatus | "">("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [updatingReviewId, setUpdatingReviewId] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const { showToast } = useToast();

  const loadReviews = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const result = await reviewService.getReviews();

      setReviews(
        result.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
      );
    } catch {
      setErrorMessage(
        "Unable to load reviews. Please make sure JSON Server is running."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadReviews();
  }, []);

  const filteredReviews = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return reviews.filter((review) => {
      const matchesSearch =
        !query ||
        review.userName.toLowerCase().includes(query) ||
          (review.title ?? "").toLowerCase().includes(query) ||
        review.comment.toLowerCase().includes(query) ||
        review.productId.toLowerCase().includes(query);

      const matchesStatus = !statusFilter || review.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [reviews, searchText, statusFilter]);

  const handleStatusChange = async (
    review: ProductReview,
    status: ReviewStatus
  ): Promise<void> => {
    if (status === review.status) {
      return;
    }

    try {
      setUpdatingReviewId(review.id);

      const updatedReview = await reviewService.updateReviewStatus(
        review.id,
        status
      );

      setReviews((previousReviews) =>
        previousReviews.map((existingReview) =>
          existingReview.id === updatedReview.id ? updatedReview : existingReview
        )
      );
    } catch {
      setErrorMessage("Unable to update review status.");
    } finally {
      setUpdatingReviewId("");
    }
  };

  const handleDelete = async (reviewId: string): Promise<void> => {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!shouldDelete) {
      return;
    }

    try {
      await reviewService.deleteReview(reviewId);

      setReviews((previousReviews) =>
        previousReviews.filter((review) => review.id !== reviewId)
      );

      showToast(
        "Review deleted",
        "Review was deleted successfully.",
        "success"
      );
    } catch {
      showToast("Unable to delete review", "Please try again.", "danger");
    }
  };

  if (isLoading) {
    return <Loader message="Loading review dashboard..." />;
  }

  return (
    <div className="myn-seller-wrap">
      <header className="myn-seller-header">
        <div>
          <h1 className="myn-seller-title">Customer Feedback</h1>
          <p className="myn-seller-subtitle">
            Moderate customer reviews and product feedback.
          </p>
        </div>

        <button
          type="button"
          className="myn-seller-btn-outline"
          onClick={() => void loadReviews()}
        >
          <i className="bi bi-arrow-repeat" aria-hidden="true" />
          Refresh
        </button>
      </header>

      {errorMessage ? (
        <div className="myn-seller-alert" role="alert">
          {errorMessage}
        </div>
      ) : null}

      <section className="myn-admin-filter-bar">
        <div className="myn-admin-field">
          <label className="myn-admin-label">Search</label>
          <input
            className="myn-admin-input"
            placeholder="Search by customer, product ID, title, or comment..."
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
        </div>

        <div className="myn-admin-field">
          <label className="myn-admin-label">Status</label>
          <ResponsiveDropdown
            value={statusFilter}
            options={statusFilterOptions}
            onChange={(nextValue) =>
              setStatusFilter(nextValue as ReviewStatus | "")
            }
            ariaLabel="Filter review status"
          />
        </div>

        <button
          type="button"
          className="myn-seller-btn-outline"
          disabled={!searchText && !statusFilter}
          onClick={() => {
            setSearchText("");
            setStatusFilter("");
          }}
        >
          <i className="bi bi-x-circle" aria-hidden="true" />
          Clear
        </button>
      </section>

      <section className="myn-seller-panel">
        <div className="myn-seller-table-wrap">
          <table className="myn-seller-table">
            <thead>
              <tr>
                <th>Review</th>
                <th>Customer</th>
                <th>Product</th>
                <th>Rating</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredReviews.map((review) => (
                <tr key={review.id}>
                  <td style={{ maxWidth: 340 }}>
                    <p className="myn-seller-cell-title">
                      {review.title?.trim() ||
                        `${review.rating}-star product review`}
                    </p>
                    <p className="myn-seller-cell-meta">{review.comment}</p>
                  </td>

                  <td>{review.userName}</td>

                  <td className="myn-seller-cell-meta">{review.productId}</td>

                  <td>
                    <span className="myn-seller-pill is-warning">
                      <i
                        className="bi bi-star-fill"
                        style={{ marginRight: 4, fontSize: 10 }}
                        aria-hidden="true"
                      />
                      {review.rating}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`myn-seller-pill ${
                        review.status === "PUBLISHED" ? "is-success" : "is-info"
                      }`}
                    >
                      {review.status}
                    </span>
                  </td>

                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ minWidth: 132 }}>
                        <ResponsiveDropdown
                          value={review.status}
                          disabled={updatingReviewId === review.id}
                          options={rowStatusOptions}
                          onChange={(nextValue) =>
                            void handleStatusChange(
                              review,
                              nextValue as ReviewStatus
                            )
                          }
                          ariaLabel={`Update status for review by ${review.userName}`}
                        />
                      </div>

                      <button
                        type="button"
                        className="myn-admin-icon-btn is-delete"
                        onClick={() => void handleDelete(review.id)}
                        aria-label={`Delete review by ${review.userName}`}
                        title="Delete"
                      >
                        <i className="bi bi-trash3" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredReviews.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <p className="myn-seller-empty">No reviews found.</p>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminReviewsPage;