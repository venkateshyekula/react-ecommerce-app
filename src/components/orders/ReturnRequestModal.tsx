import { useEffect, useRef, useState, type FormEvent } from "react";

import type { Order } from "../../types/order";

import "./ordersFlat.css";

interface ReturnRequestModalProps {
  order: Order;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (reason: string, comments: string) => void;
}

const returnReasons = [
  "Product damaged",
  "Wrong product delivered",
  "Size or fit issue",
  "Quality issue",
  "Item not as described",
  "Other",
];

const ReturnRequestModal = ({
  order,
  isSubmitting = false,
  onClose,
  onSubmit,
}: ReturnRequestModalProps) => {
  const [reason, setReason] = useState<string>("");
  const [comments, setComments] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isReasonOpen, setIsReasonOpen] = useState<boolean>(false);

  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent): void => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsReasonOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        if (isReasonOpen) {
          setIsReasonOpen(false);
        } else {
          onClose();
        }
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isReasonOpen, onClose]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    if (!reason) {
      setErrorMessage("Please select a return reason.");
      return;
    }

    onSubmit(reason, comments.trim());
  };

  return (
    <div
      className="myn-ret-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="returnRequestModalTitle"
    >
      <div className="myn-ret-modal">
        <div className="myn-ret-header">
          <div>
            <h5 id="returnRequestModalTitle" className="myn-ret-title">
              Request Return
            </h5>
            <p className="myn-ret-order-id">
              Order ID: <strong>{order.orderId}</strong>
            </p>
          </div>

          <button
            type="button"
            className="myn-ret-close"
            onClick={onClose}
            aria-label="Close return request modal"
          >
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="myn-ret-body">
            {errorMessage ? (
              <div
                className="myn-ord-notice myn-ord-notice-danger"
                role="alert"
                style={{ marginTop: 0 }}
              >
                {errorMessage}
              </div>
            ) : null}

            <div>
              <span id="returnReasonLabel" className="myn-ord-label">
                Reason
              </span>

              <div className="myn-ret-select" ref={dropdownRef}>
                <button
                  id="returnReasonTrigger"
                  type="button"
                  className={`myn-ret-select-trigger${
                    !reason ? " is-placeholder" : ""
                  }${isReasonOpen ? " is-open" : ""}`}
                  aria-labelledby="returnReasonLabel returnReasonTrigger"
                  aria-haspopup="listbox"
                  aria-expanded={isReasonOpen}
                  onClick={() => setIsReasonOpen((prev) => !prev)}
                >
                  <span>{reason || "Select reason"}</span>
                  <i
                    className={`bi ${
                      isReasonOpen ? "bi-chevron-up" : "bi-chevron-down"
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isReasonOpen ? (
                  <ul
                    className="myn-ret-select-menu"
                    role="listbox"
                    aria-labelledby="returnReasonLabel"
                  >
                    {returnReasons.map((item) => {
                      const isSelected = reason === item;

                      return (
                        <li
                          key={item}
                          role="option"
                          aria-selected={isSelected}
                        >
                          <button
                            type="button"
                            className={`myn-ret-select-option${
                              isSelected ? " is-selected" : ""
                            }`}
                            onClick={() => {
                              setReason(item);
                              setErrorMessage("");
                              setIsReasonOpen(false);
                            }}
                          >
                            {item}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </div>
            </div>

            <div>
              <label htmlFor="returnComments" className="myn-ord-label">
                Additional Comments
              </label>

              <textarea
                id="returnComments"
                className="myn-ord-textarea"
                rows={4}
                value={comments}
                onChange={(event) => setComments(event.target.value)}
                placeholder="Describe the issue..."
              />
            </div>

            <div className="myn-ret-items">
              <h6 className="myn-ord-section-title" style={{ marginBottom: 4 }}>
                Items in this return
              </h6>

              {order.items.map((item) => (
                <div className="myn-ret-item" key={item.productId}>
                  <img src={item.image} alt={item.name} />

                  <div>
                    <strong>{item.name}</strong>
                    <p>
                      {item.brand} • Qty: {item.quantity}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="myn-ret-footer">
            <button
              type="button"
              className="myn-ord-btn myn-ord-btn-outline"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="myn-ord-btn myn-ord-btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Submit Return Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReturnRequestModal;