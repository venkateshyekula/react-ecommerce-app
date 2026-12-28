import type { PaymentReconciliationSeverity } from "../../utils/paymentReconciliationUtils";

interface PaymentReconciliationStatusBadgeProps {
  severity: PaymentReconciliationSeverity;
}

const getSeverityPillClass = (
  severity: PaymentReconciliationSeverity
): string => {
  switch (severity) {
    case "DANGER":
      return "myn-sup-pill myn-sup-pill--pink";
    case "WARNING":
      return "myn-sup-pill myn-sup-pill--amber";
    case "OK":
      return "myn-sup-pill myn-sup-pill--teal";
    case "INFO":
    default:
      return "myn-sup-pill";
  }
};

const PaymentReconciliationStatusBadge = ({
  severity,
}: PaymentReconciliationStatusBadgeProps) => {
  return <span className={getSeverityPillClass(severity)}>{severity}</span>;
};

export default PaymentReconciliationStatusBadge;