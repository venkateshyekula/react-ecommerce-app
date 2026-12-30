import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
} from "react";
import type { Order } from "../../types/order";
import "./ReturnRequestModal.css";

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
  const titleId = useId();
  const reasonLabelId = useId();
  const commentsId = useId();
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const [reason, setReason] = useState<string>("");
  const [comments, setComments] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);

  useEffect(() => {
    const handleClickOutside = (event: globalThis.MouseEvent): void => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    const handleEscape = (event: globalThis.KeyboardEvent): void => {
      if (event.key === "Escape") {
        if (isDropdownOpen) {
          setIsDropdownOpen(false);
        } else {
          onClose();
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isDropdownOpen, onClose]);

  const handleBackdropMouseDown = (event: MouseEvent<HTMLDivElement>): void => {
    if (event.target === event.currentTarget && !isSubmitting) {
      onClose();
    }
  };

  const handleSelectReason = (value: string): void => {
    setReason(value);
    setErrorMessage("");
    setIsDropdownOpen(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    if (!reason) {
      setErrorMessage("Please select a return reason.");
      return;
    }

    onSubmit(reason, comments.trim());
  };

  return (
    <div className="myn-ret-overlay" onMouseDown={handleBackdropMouseDown}>
      <div
        className="myn-ret-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="myn-ret-header">
          <div>
            <h5 id={titleId} className="myn-ret-title">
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
            disabled={isSubmitting}
            aria-label="Close return request modal"
          >
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>

        <form className="myn-ret-form" onSubmit={handleSubmit}>
          <div className="myn-ret-body">
            {errorMessage ? (
              <div className="myn-ret-alert" role="alert">
                <i className="bi bi-exclamation-circle" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            ) : null}

            <div className="myn-ret-field">
              <label id={reasonLabelId} className="myn-ret-label">
                Reason
              </label>

              <div className="myn-ret-dd" ref={dropdownRef}>
                <button
                  type="button"
                  className={`myn-ret-dd-trigger${
                    !reason ? " is-placeholder" : ""
                  }${errorMessage && !reason ? " is-invalid" : ""}`}
                  aria-haspopup="listbox"
                  aria-expanded={isDropdownOpen}
                  aria-labelledby={reasonLabelId}
                  onClick={() => setIsDropdownOpen((prev) => !prev)}
                >
                  <span>{reason || "Select reason"}</span>
                  <i
                    className="bi bi-chevron-down myn-ret-dd-chevron"
                    aria-hidden="true"
                  />
                </button>

                {isDropdownOpen ? (
                  <ul
                    className="myn-ret-dd-menu"
                    role="listbox"
                    aria-labelledby={reasonLabelId}
                  >
                    {returnReasons.map((item) => {
                      const isSelected = reason === item;
                      return (
                        <li key={item} role="option" aria-selected={isSelected}>
                          <button
                            type="button"
                            className={`myn-ret-dd-option${
                              isSelected ? " is-selected" : ""
                            }`}
                            onClick={() => handleSelectReason(item)}
                          >
                            <span>{item}</span>
                            {isSelected ? (
                              <i className="bi bi-check2" aria-hidden="true" />
                            ) : null}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </div>
            </div>

            <div className="myn-ret-field">
              <label htmlFor={commentsId} className="myn-ret-label">
                Additional Comments
              </label>

              <textarea
                id={commentsId}
                className="myn-ret-textarea"
                rows={4}
                value={comments}
                onChange={(event) => setComments(event.target.value)}
                placeholder="Describe the issue..."
              />
            </div>

            <div className="myn-ret-items">
              <h6 className="myn-ret-items-title">Items in this return</h6>

              {order.items.map((item) => (
                <div className="myn-ret-item" key={item.productId}>
                  <img
                    src={item.image}
                    alt={item.name}
                    className="myn-ret-item-img"
                    loading="lazy"
                  />

                  <div className="myn-ret-item-info">
                    <span className="myn-ret-item-name" title={item.name}>
                      {item.name}
                    </span>
                    <p className="myn-ret-item-meta">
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
              className="myn-ret-btn myn-ret-btn-outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="myn-ret-btn myn-ret-btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="myn-ret-spinner" aria-hidden="true" />
                  <span>Submitting...</span>
                </>
              ) : (
                "Submit Return Request"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReturnRequestModal;