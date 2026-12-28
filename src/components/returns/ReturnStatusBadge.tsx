import type {
  ReturnPickupStatus,
  ReturnQualityCheckStatus,
  ReturnRequestStatus,
} from "../../types/returnRequest";
import {
  formatReturnLabel,
  getPickupStatusCustomBadgeClass,
  getQualityCheckCustomBadgeClass,
  getReturnStatusCustomBadgeClass,
} from "../../utils/returnWorkflowUtils";

export type ReturnRefundStatus =
  | "NOT_STARTED"
  | "PENDING"
  | "PENDING_REVIEW"
  | "INITIATED"
  | "PROCESSING"
  | "QUEUED"
  | "COMPLETED"
  | "SETTLED"
  | "REFUNDED"
  | "FAILED"
  | "REJECTED"
  | "MANUAL_REVIEW"
  | "CANCELLED"
  | (string & {});

export type ReturnStatusBadgeProps =
  | {
      type: "RETURN";
      status: ReturnRequestStatus;
    }
  | {
      type: "PICKUP";
      status: ReturnPickupStatus;
    }
  | {
      type: "QC";
      status: ReturnQualityCheckStatus;
    }
  | {
      type: "REFUND";
      status?: ReturnRefundStatus | null;
    };

const getRefundStatusCustomBadgeClass = (
  status?: ReturnRefundStatus | null,
): string => {
  switch (status) {
    case "COMPLETED":
    case "SETTLED":
    case "REFUNDED":
      return "mr-badge--success";

    case "PROCESSING":
    case "INITIATED":
      return "mr-badge--info";

    case "PENDING":
    case "PENDING_REVIEW":
    case "QUEUED":
      return "mr-badge--primary";

    case "FAILED":
    case "REJECTED":
      return "mr-badge--danger";

    case "MANUAL_REVIEW":
      return "mr-badge--warning";

    case "CANCELLED":
      return "mr-badge--secondary";

    case "NOT_STARTED":
    default:
      return "mr-badge--neutral";
  }
};

const ReturnStatusBadge = (props: ReturnStatusBadgeProps) => {
  const getBadgeClass = (): string => {
    switch (props.type) {
      case "RETURN":
        return getReturnStatusCustomBadgeClass(props.status);

      case "PICKUP":
        return getPickupStatusCustomBadgeClass(props.status);

      case "QC":
        return getQualityCheckCustomBadgeClass(props.status);

      case "REFUND":
        return getRefundStatusCustomBadgeClass(props.status);
    }
  };

  return (
    <span className={`mr-badge ${getBadgeClass()}`}>
      {formatReturnLabel(props.status)}
    </span>
  );
};

export default ReturnStatusBadge;
