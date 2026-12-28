import type { RefundStatus } from "../../types/refund";
import { formatRefundStatusLabel } from "../../utils/refundWorkflowUtils";

interface RefundRequestStatusBadgeProps {
  status: RefundStatus;
}

const getRefundPillClass = (status: RefundStatus): string => {
  switch (status) {
    case "COMPLETED":
      return "myn-sup-pill myn-sup-pill--teal";
    case "PENDING_REVIEW":
    case "PENDING":
    case "PROCESSING":
      return "myn-sup-pill myn-sup-pill--amber";
    case "FAILED":
    case "CANCELLED":
      return "myn-sup-pill myn-sup-pill--pink";
    case "INITIATED":
    default:
      return "myn-sup-pill";
  }
};

const RefundRequestStatusBadge = ({
  status,
}: RefundRequestStatusBadgeProps) => {
  return (
    <span className={getRefundPillClass(status)}>
      {formatRefundStatusLabel(status)}
    </span>
  );
};

export default RefundRequestStatusBadge;