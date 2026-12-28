import type { FC } from "react";
import type { ReturnRequest } from "../../types/returnRequest";
import { formatReturnLabel } from "../../utils/sellerReturnWorkflowUtils";
import "../../styles/sellerPortal.css";

type SellerReturnQcSummaryProps = {
  request: ReturnRequest;
};

const getQcPillClass = (status?: string | null): string => {
  const normalizedStatus = status?.trim().toUpperCase() ?? "";

  if (["PASSED", "APPROVED", "COMPLETED"].includes(normalizedStatus)) {
    return "is-success";
  }

  if (
    [
      "FAILED",
      "REJECTED",
      "QC_REJECTED",
      "QUALITY_CHECK_FAILED",
      "MISMATCH",
      "DAMAGED",
      "MISSING_ACCESSORY",
    ].includes(normalizedStatus)
  ) {
    return "is-danger";
  }

  if (["IN_PROGRESS", "PENDING", "STARTED"].includes(normalizedStatus)) {
    return "is-warning";
  }

  return "";
};

const SellerReturnQcSummary: FC<SellerReturnQcSummaryProps> = ({ request }) => {
  return (
    <div className="myn-qc-box">
      <div className="myn-qc-top">
        <div>
          <h6 className="myn-qc-title">Warehouse QC Summary</h6>
          <p className="myn-qc-subtitle">Seller-visible quality check result.</p>
        </div>

        <span
          className={`myn-seller-pill ${getQcPillClass(
            request.qualityCheckStatus
          )}`}
        >
          {formatReturnLabel(request.qualityCheckStatus)}
        </span>
      </div>

      <div className="myn-qc-meta">
        <div>
          <strong>Return Status:</strong> {formatReturnLabel(request.status)}
        </div>
        <div>
          <strong>Pickup Status:</strong>{" "}
          {formatReturnLabel(request.pickupStatus)}
        </div>
        <div>
          <strong>Refund Status:</strong>{" "}
          {formatReturnLabel(request.refundStatus)}
        </div>
      </div>

      {request.qualityCheckRemarks ? (
        <div className="myn-qc-remarks">
          <strong>QC Remarks:</strong> {request.qualityCheckRemarks}
        </div>
      ) : null}
    </div>
  );
};

export default SellerReturnQcSummary;