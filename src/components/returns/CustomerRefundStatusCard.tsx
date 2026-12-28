import type { ReturnRequest } from "../../types/returnRequest";

type CustomerRefundStatusCardProps = {
  request: ReturnRequest;
};

const getStringValue = (
  request: ReturnRequest,
  keys: string[],
  fallback = "Not available"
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
  if (amount <= 0) return "Pending";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatStatusText = (status: string): string => {
  if (!status) return "Pending";
  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const getPillModifier = (status: string): string => {
  const normalized = status.toUpperCase();

  if (["COMPLETED", "SUCCESS", "SETTLED", "REFUNDED"].includes(normalized)) {
    return "mr-pill--success";
  }

  if (["FAILED", "REJECTED"].includes(normalized)) {
    return "mr-pill--danger";
  }

  if (["PROCESSING", "INITIATED", "REFUND_INITIATED"].includes(normalized)) {
    return "mr-pill--info";
  }

  if (["ON_HOLD", "HOLD"].includes(normalized)) {
    return "mr-pill--warning";
  }

  return "mr-pill--neutral";
};

const getDescription = (status: string, mode: string): string => {
  const normalized = status.toUpperCase();
  const modeLabel =
    mode && mode !== "Not available"
      ? `to your ${mode.toLowerCase().replace(/_/g, " ")}`
      : "to your original payment method";

  if (["COMPLETED", "SUCCESS", "SETTLED", "REFUNDED"].includes(normalized)) {
    return `Your refund has been credited ${modeLabel}.`;
  }

  if (["PROCESSING", "INITIATED", "REFUND_INITIATED"].includes(normalized)) {
    return `Your refund has been initiated ${modeLabel}.`;
  }

  if (["FAILED", "REJECTED"].includes(normalized)) {
    return "Your refund needs attention. Please contact support for quick help.";
  }

  return `Your refund will be processed ${modeLabel} after quality check.`;
};

const CustomerRefundStatusCard = ({ request }: CustomerRefundStatusCardProps) => {
  const refundAmount = getNumberValue(request, [
    "refundAmount",
    "settlementAmount",
    "returnRefundAmount",
    "amount",
  ]);

  const refundMode = getStringValue(request, [
    "refundMode",
    "settlementMode",
    "paymentMode",
  ]);

  const refundStatus = getStringValue(
    request,
    ["refundStatus", "settlementStatus", "returnRefundStatus"],
    "Pending"
  );

  const refundReferenceId = getStringValue(
    request,
    ["refundReferenceId", "settlementReferenceId", "transactionReferenceId"],
    ""
  );

  return (
    <div className="mr-row-card">
      <div
        className="mr-row-card__icon mr-row-card__icon--refund"
        aria-hidden="true"
      >
        <i className="bi bi-currency-rupee" />
      </div>

      <div className="mr-row-card__content">
        <h5 className="mr-row-card__title">Refund Status</h5>
        <p className="mr-row-card__desc">
          {getDescription(refundStatus, refundMode)}
        </p>

        <div className="mr-row-card__meta">
          <span className="mr-row-card__metaItem">
            <span className="mr-row-card__metaLabel">Refund amount:</span>{" "}
            <strong className="mr-row-card__metaValue">
              {formatCurrency(refundAmount)}
            </strong>
          </span>

          <span className="mr-row-card__divider" aria-hidden="true">
            |
          </span>

          <span className="mr-row-card__metaItem">
            <span className="mr-row-card__metaLabel">Status:</span>
            <span className={`mr-pill ${getPillModifier(refundStatus)}`}>
              {formatStatusText(refundStatus)}
            </span>
          </span>

          {refundReferenceId && (
            <>
              <span className="mr-row-card__divider" aria-hidden="true">
                |
              </span>
              <span className="mr-row-card__metaItem">
                <span className="mr-row-card__metaLabel">Ref:</span>{" "}
                <strong className="mr-row-card__metaValue">
                  {refundReferenceId}
                </strong>
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerRefundStatusCard;
