import { useEffect, useMemo, useRef, useState } from "react";

import type {
  PaymentGatewayStatus,
  PaymentTransaction,
} from "../../types/payment";
import { formatCurrency } from "../../utils/currencyFormatter";

import "./paymentGateway.css";

interface MockPaymentGatewayPanelProps {
  payment: PaymentTransaction;
  isProcessing?: boolean;
  onSubmitGatewayCallback: ({
    gatewayStatus,
    gatewayMessage,
    failureReason,
    forceOrderFailure,
  }: {
    gatewayStatus: PaymentGatewayStatus;
    gatewayMessage: string;
    failureReason?: string | null;
    forceOrderFailure?: boolean;
  }) => Promise<void>;
}

const gatewayStatusOptions: Array<{
  value: PaymentGatewayStatus;
  label: string;
  description: string;
}> = [
  {
    value: "CAPTURED",
    label: "Captured",
    description: "Payment successfully captured by gateway.",
  },
  {
    value: "PENDING_GATEWAY_CONFIRMATION",
    label: "Pending Gateway Confirmation",
    description: "Gateway has not confirmed final payment state yet.",
  },
  {
    value: "FAILED",
    label: "Failed",
    description: "Payment failed at gateway.",
  },
  {
    value: "TIMEOUT",
    label: "Timeout",
    description: "Gateway timed out before payment confirmation.",
  },
  {
    value: "REFUND_REQUESTED",
    label: "Refund Requested",
    description: "Refund has been requested at gateway.",
  },
  {
    value: "REFUND_PROCESSED",
    label: "Refund Processed",
    description: "Refund was completed by gateway.",
  },
];

const MockPaymentGatewayPanel = ({
  payment,
  isProcessing = false,
  onSubmitGatewayCallback,
}: MockPaymentGatewayPanelProps) => {
  const [gatewayStatus, setGatewayStatus] =
    useState<PaymentGatewayStatus>("CAPTURED");
  const [gatewayMessage, setGatewayMessage] = useState<string>(
    "Payment captured successfully by mock gateway."
  );
  const [failureReason, setFailureReason] = useState<string>("");
  const [forceOrderFailure, setForceOrderFailure] = useState<boolean>(false);
  const [isStatusMenuOpen, setIsStatusMenuOpen] = useState<boolean>(false);

  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent): void => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsStatusMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsStatusMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const selectedOption = useMemo(() => {
    return (
      gatewayStatusOptions.find((option) => option.value === gatewayStatus) ??
      gatewayStatusOptions[0]
    );
  }, [gatewayStatus]);

  const handleGatewayStatusSelect = (
    nextStatus: PaymentGatewayStatus
  ): void => {
    setGatewayStatus(nextStatus);
    setIsStatusMenuOpen(false);

    if (nextStatus === "CAPTURED") {
      setGatewayMessage("Payment captured successfully by mock gateway.");
      setFailureReason("");
      setForceOrderFailure(false);
      return;
    }

    if (nextStatus === "PENDING_GATEWAY_CONFIRMATION") {
      setGatewayMessage("Payment is pending gateway confirmation.");
      setFailureReason("");
      setForceOrderFailure(false);
      return;
    }

    if (nextStatus === "FAILED") {
      setGatewayMessage("Payment failed at mock gateway.");
      setFailureReason("Mock gateway declined the transaction.");
      setForceOrderFailure(false);
      return;
    }

    if (nextStatus === "TIMEOUT") {
      setGatewayMessage("Payment gateway timeout received.");
      setFailureReason("Mock gateway timeout.");
      setForceOrderFailure(false);
      return;
    }

    if (nextStatus === "REFUND_REQUESTED") {
      setGatewayMessage("Refund request accepted by mock gateway.");
      setFailureReason("");
      setForceOrderFailure(false);
      return;
    }

    if (nextStatus === "REFUND_PROCESSED") {
      setGatewayMessage("Refund processed successfully by mock gateway.");
      setFailureReason("");
      setForceOrderFailure(false);
    }
  };

  const isFailureStatus =
    gatewayStatus === "FAILED" || gatewayStatus === "TIMEOUT";

  return (
    <section className="myn-pg-card" aria-label="Mock payment gateway callback">
      <div className="myn-pg-header">
        <div>
          <h4 className="myn-pg-title">Mock Payment Gateway Callback</h4>
          <p className="myn-pg-subtitle">
            Select a gateway status and submit a callback event. The callback
            will be stored in JSON Server before payment lifecycle processing.
          </p>
        </div>

        <span className="myn-pg-pill">{payment.paymentMethod}</span>
      </div>

      <div className="myn-pg-meta">
        <div className="myn-pg-meta-item">
          <span className="myn-pg-meta-label">Payment ID</span>
          <span className="myn-pg-meta-value">{payment.paymentId}</span>
        </div>

        <div className="myn-pg-meta-item">
          <span className="myn-pg-meta-label">Amount</span>
          <span className="myn-pg-meta-value">
            {formatCurrency(payment.amount)}
          </span>
        </div>

        <div className="myn-pg-meta-item">
          <span className="myn-pg-meta-label">Gateway Ref</span>
          <span className="myn-pg-meta-value">
            {payment.gatewayReferenceId}
          </span>
        </div>
      </div>

      <div className="myn-pg-grid">
        <div>
          <span id="gatewayStatusLabel" className="myn-pg-label">
            Gateway Callback Status
          </span>

          <div className="myn-pg-select" ref={dropdownRef}>
            <button
              id="gatewayStatus"
              type="button"
              className={`myn-pg-select-trigger${
                isStatusMenuOpen ? " is-open" : ""
              }`}
              disabled={isProcessing}
              aria-labelledby="gatewayStatusLabel gatewayStatus"
              aria-haspopup="listbox"
              aria-expanded={isStatusMenuOpen}
              onClick={() => setIsStatusMenuOpen((prev) => !prev)}
            >
              <span>{selectedOption.label}</span>
              <i
                className={`bi ${
                  isStatusMenuOpen ? "bi-chevron-up" : "bi-chevron-down"
                }`}
                aria-hidden="true"
              />
            </button>

            {isStatusMenuOpen ? (
              <ul
                className="myn-pg-select-menu"
                role="listbox"
                aria-labelledby="gatewayStatusLabel"
              >
                {gatewayStatusOptions.map((option) => {
                  const isSelected = option.value === gatewayStatus;

                  return (
                    <li
                      key={option.value}
                      role="option"
                      aria-selected={isSelected}
                    >
                      <button
                        type="button"
                        className={`myn-pg-select-option${
                          isSelected ? " is-selected" : ""
                        }`}
                        onClick={() => handleGatewayStatusSelect(option.value)}
                      >
                        <span>{option.label}</span>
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

          <div className="myn-pg-help">{selectedOption.description}</div>
        </div>

        <div>
          <label htmlFor="gatewayMessage" className="myn-pg-label">
            Gateway Message
          </label>

          <input
            id="gatewayMessage"
            type="text"
            className="myn-pg-input"
            value={gatewayMessage}
            disabled={isProcessing}
            onChange={(event) => setGatewayMessage(event.target.value)}
          />
        </div>

        {isFailureStatus ? (
          <div className="myn-pg-col-full">
            <label htmlFor="failureReason" className="myn-pg-label">
              Failure Reason
            </label>

            <textarea
              id="failureReason"
              className="myn-pg-textarea"
              rows={3}
              value={failureReason}
              disabled={isProcessing}
              onChange={(event) => setFailureReason(event.target.value)}
            />
          </div>
        ) : null}

        {gatewayStatus === "CAPTURED" ? (
          <div className="myn-pg-col-full">
            <label htmlFor="forceOrderFailure" className="myn-pg-check-box">
              <input
                id="forceOrderFailure"
                className="myn-pg-checkbox"
                type="checkbox"
                checked={forceOrderFailure}
                disabled={isProcessing}
                onChange={(event) => setForceOrderFailure(event.target.checked)}
              />
              <span>
                <span className="myn-pg-check-title">
                  Simulate successful payment but order creation failure
                </span>
                <span className="myn-pg-help">
                  Use this to test auto refund queue creation when payment is
                  captured but order creation fails.
                </span>
              </span>
            </label>
          </div>
        ) : null}
      </div>

      <div className="myn-pg-actions">
        <button
          type="button"
          className="myn-pg-btn-primary"
          disabled={isProcessing}
          onClick={() =>
            void onSubmitGatewayCallback({
              gatewayStatus,
              gatewayMessage,
              failureReason: isFailureStatus
                ? failureReason.trim() || null
                : null,
              forceOrderFailure:
                gatewayStatus === "CAPTURED" ? forceOrderFailure : false,
            })
          }
        >
          {isProcessing ? (
            <>
              <span className="myn-pg-spinner" aria-hidden="true" />
              Processing Callback...
            </>
          ) : (
            <>
              <i className="bi bi-send-check" aria-hidden="true" />
              Submit Gateway Callback
            </>
          )}
        </button>
      </div>
    </section>
  );
};

export default MockPaymentGatewayPanel;