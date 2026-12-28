import { useState } from "react";
import type { ReturnRequest } from "../../types/returnRequest";

type CustomerCompensationPanelProps = {
  request: ReturnRequest;
};

const getStringValue = (
  request: ReturnRequest,
  keys: string[],
  fallback = ""
): string => {
  const source = request as unknown as Record<string, unknown>;

  for (const key of keys) {
    const value = source[key];

    if (typeof value === "string" && value.trim().length > 0) {
      return value;
    }

    if (typeof value === "number") {
      return String(value);
    }
  }

  return fallback;
};

const getNumberValue = (
  request: ReturnRequest,
  keys: string[],
  fallback = 0
): number => {
  const source = request as unknown as Record<string, unknown>;

  for (const key of keys) {
    const value = source[key];

    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }

    if (typeof value === "string" && value.trim().length > 0) {
      const parsed = Number(value);

      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }
  }

  return fallback;
};

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateStr: string): string => {
  if (!dateStr) return "";

  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
};

const CustomerCompensationPanel = ({
  request,
}: CustomerCompensationPanelProps) => {
  const [copied, setCopied] = useState(false);

  const walletCreditAmount = getNumberValue(request, [
    "walletCreditAmount",
    "compensationWalletAmount",
    "walletCompensationAmount",
  ]);

  const couponCode = getStringValue(request, [
    "couponCode",
    "compensationCouponCode",
  ]);

  const rawExpiryDate = getStringValue(request, [
    "couponExpiryDate",
    "compensationCouponExpiryDate",
  ]);

  const couponExpiryDate = formatDate(rawExpiryDate);

  const compensationReason = getStringValue(
    request,
    ["compensationReason", "walletCreditReason", "couponReason"],
    ""
  );

  const hasWalletCredit = walletCreditAmount > 0;
  const hasCoupon = couponCode.trim().length > 0;
  const hasCompensation = hasWalletCredit || hasCoupon;

  const handleCopyCoupon = () => {
    if (!couponCode) return;
    navigator.clipboard.writeText(couponCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mr-row-card">
      <div
        className="mr-row-card__icon mr-row-card__icon--comp"
        aria-hidden="true"
      >
        <i className="bi bi-gift" />
      </div>

      <div className="mr-row-card__content">
        <h5 className="mr-row-card__title">Compensation</h5>
        <p className="mr-row-card__desc">
          {hasCompensation
            ? compensationReason ||
              "Goodwill compensation has been applied to this return."
            : "No additional compensation is applicable for this return."}
        </p>

        <div className="mr-row-card__meta">
          <span className="mr-row-card__metaLabel">Compensation:</span>

          {!hasCompensation ? (
            <span className="mr-pill mr-pill--neutral">
              No compensation applied
            </span>
          ) : (
            <div className="mr-comp-inline">
              {hasWalletCredit && (
                <span className="mr-pill mr-pill--success">
                  <i className="bi bi-wallet2" aria-hidden="true" />
                  <span>{formatCurrency(walletCreditAmount)} Wallet Credit</span>
                </span>
              )}

              {hasCoupon && (
                <span className="mr-pill mr-pill--info">
                  <i className="bi bi-ticket-perforated" aria-hidden="true" />
                  <span>{couponCode}</span>
                  {couponExpiryDate && (
                    <span className="mr-comp-inline__exp">
                      (exp {couponExpiryDate})
                    </span>
                  )}
                  <button
                    type="button"
                    className={`mr-copy-btn ${copied ? "is-copied" : ""}`}
                    onClick={handleCopyCoupon}
                    title="Copy coupon code"
                    aria-label="Copy coupon code"
                  >
                    <i
                      className={`bi ${copied ? "bi-check-lg" : "bi-copy"}`}
                      aria-hidden="true"
                    />
                  </button>
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerCompensationPanel;