import { customerReturnAbuseService } from "../../services/customerReturnAbuseService";
import type { CustomerReturnAbuseSummary } from "../../types/customerReturnAbuse";

type CustomerReturnAbuseSummaryCardsProps = {
  summary: CustomerReturnAbuseSummary;
};

const CustomerReturnAbuseSummaryCards = ({
  summary,
}: CustomerReturnAbuseSummaryCardsProps) => {
  const cards = [
    {
      label: "Customers",
      value: summary.totalCustomers,
      iconClassName: "bi bi-people",
      bg: "#f5f5f6",
      color: "#282c3f",
    },
    {
      label: "Returns",
      value: summary.totalReturns,
      iconClassName: "bi bi-arrow-return-left",
      bg: "#f0f4ff",
      color: "#282c3f",
    },
    {
      label: "Refund Value",
      value: customerReturnAbuseService.formatCurrency(
        summary.totalRefundAmount
      ),
      iconClassName: "bi bi-cash-stack",
      bg: "#e6f7f4",
      color: "#03a685",
    },
    {
      label: "High Risk",
      value: summary.highRiskCustomers + summary.criticalRiskCustomers,
      iconClassName: "bi bi-shield-exclamation",
      bg: "#fff0f3",
      color: "#ff3f6c",
    },
    {
      label: "Repeated Reasons",
      value: summary.customersWithRepeatedReasons,
      iconClassName: "bi bi-repeat",
      bg: "#fff9eb",
      color: "#b77900",
    },
    {
      label: "High Refund Value",
      value: summary.customersWithHighRefundValue,
      iconClassName: "bi bi-wallet2",
      bg: "#fff0f3",
      color: "#ff3f6c",
    },
    {
      label: "Failed Pickup Pattern",
      value: summary.customersWithFailedPickupPattern,
      iconClassName: "bi bi-truck",
      bg: "#fff9eb",
      color: "#b77900",
    },
    {
      label: "Rejected Proofs",
      value: summary.customersWithRejectedProofs,
      iconClassName: "bi bi-card-checklist",
      bg: "#fff0f3",
      color: "#ff3f6c",
    },
    {
      label: "QC Failures",
      value: summary.customersWithQcFailures,
      iconClassName: "bi bi-clipboard-x",
      bg: "#fff0f3",
      color: "#ff3f6c",
    },
    {
      label: "Critical",
      value: summary.criticalRiskCustomers,
      iconClassName: "bi bi-exclamation-octagon",
      bg: "#fff0f3",
      color: "#ff3f6c",
    },
  ];

  return (
    <div className="myn-admin-kpi-5-grid" style={{ marginBottom: 16 }}>
      {cards.map((card) => (
        <div className="myn-admin-kpi-compact" key={card.label}>
          <span
            className="myn-admin-kpi-compact-icon"
            style={{ background: card.bg, color: card.color }}
          >
            <i className={card.iconClassName} aria-hidden="true" />
          </span>

          <div style={{ minWidth: 0 }}>
            <div
              className="myn-admin-cell-sub"
              style={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {card.label}
            </div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: "#282c3f",
                lineHeight: 1.25,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {card.value}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CustomerReturnAbuseSummaryCards;