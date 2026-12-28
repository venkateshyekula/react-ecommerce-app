import type { ReturnRequest } from "../../types/returnRequest";

type CustomerReturnQcSummaryCardProps = {
  request: ReturnRequest;
};

const getStringValue = (
  request: ReturnRequest,
  keys: string[],
  fallback = "Pending"
): string => {
  const source = request as unknown as Record<string, unknown>;

  for (const key of keys) {
    const value = source[key];

    if (typeof value === "string" && value.trim().length > 0) {
      return value;
    }
  }

  return fallback;
};

const formatStatusDisplay = (status: string): string => {
  const normalized = status.toUpperCase();

  switch (normalized) {
    case "APPROVED":
    case "PASSED":
    case "COMPLETED":
      return "Passed";
    case "REJECTED":
    case "FAILED":
      return "Rejected";
    case "IN_PROGRESS":
    case "QC_IN_PROGRESS":
      return "In Progress";
    case "PENDING":
      return "Pending";
    default:
      return status
        .toLowerCase()
        .split("_")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
  }
};

const getPillModifier = (status: string): string => {
  const normalized = status.toUpperCase();

  if (["APPROVED", "PASSED", "COMPLETED"].includes(normalized)) {
    return "mr-pill--success";
  }

  if (["REJECTED", "FAILED"].includes(normalized)) {
    return "mr-pill--danger";
  }

  if (["IN_PROGRESS", "QC_IN_PROGRESS"].includes(normalized)) {
    return "mr-pill--info";
  }

  return "mr-pill--warning";
};

const getCustomerFriendlyMessage = (status: string): string => {
  const normalized = status.toUpperCase();

  if (["APPROVED", "PASSED", "COMPLETED"].includes(normalized)) {
    return "The returned item has been inspected at our warehouse.";
  }

  if (["REJECTED", "FAILED"].includes(normalized)) {
    return "Quality check did not pass. Please contact support if you need help.";
  }

  if (["IN_PROGRESS", "QC_IN_PROGRESS"].includes(normalized)) {
    return "Our warehouse team is currently inspecting the returned item.";
  }

  return "Quality check will begin once the item reaches our warehouse.";
};

const CustomerReturnQcSummaryCard = ({
  request,
}: CustomerReturnQcSummaryCardProps) => {
  const qcStatus = getStringValue(request, [
    "qcStatus",
    "qualityCheckStatus",
    "warehouseQcStatus",
  ]);

  const qcRemarks = getStringValue(
    request,
    ["qcCustomerRemarks", "qcRemarks", "qualityCheckRemarks", "returnRemarks"],
    ""
  );

  const description = getCustomerFriendlyMessage(qcStatus);

  return (
    <div className="mr-row-card">
      <div className="mr-row-card__icon mr-row-card__icon--qc" aria-hidden="true">
        <i className="bi bi-clipboard-check" />
      </div>

      <div className="mr-row-card__content">
        <h5 className="mr-row-card__title">Warehouse Quality Check</h5>
        <p className="mr-row-card__desc">{qcRemarks || description}</p>

        <div className="mr-row-card__meta">
          <span className="mr-row-card__metaLabel">Result:</span>
          <span className={`mr-pill ${getPillModifier(qcStatus)}`}>
            {formatStatusDisplay(qcStatus)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default CustomerReturnQcSummaryCard;
