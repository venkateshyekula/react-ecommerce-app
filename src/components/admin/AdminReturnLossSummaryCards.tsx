import type { ReturnLossDashboardSummary } from "../../types/returnLossDashboard";
import { returnLossDashboardService } from "../../services/returnLossDashboardService";

type AdminReturnLossSummaryCardsProps = {
  summary: ReturnLossDashboardSummary;
};

const getSeverityIconTone = (severity: string): { bg: string; color: string } => {
  switch (severity) {
    case "CRITICAL":
      return { bg: "#fff0f3", color: "#ff3f6c" };
    case "HIGH":
      return { bg: "#fff9eb", color: "#b77900" };
    case "MEDIUM":
      return { bg: "#f0f4ff", color: "#282c3f" };
    case "LOW":
    default:
      return { bg: "#e6f7f4", color: "#03a685" };
  }
};

const AdminReturnLossSummaryCards = ({
  summary,
}: AdminReturnLossSummaryCardsProps) => {
  const severityTone = getSeverityIconTone(summary.lossSeverity);

  const cards = [
    {
      label: "Total Returns",
      value: String(summary.totalReturns ?? 0),
      iconClassName: "bi bi-arrow-return-left",
      bg: "#f5f5f6",
      color: "#282c3f",
    },
    {
      label: "Returned Value",
      value: returnLossDashboardService.formatCurrency(
        summary.totalReturnedValue ?? 0
      ),
      iconClassName: "bi bi-cash-stack",
      bg: "#f0f4ff",
      color: "#282c3f",
    },
    {
      label: "Refunded Amount",
      value: returnLossDashboardService.formatCurrency(
        summary.totalRefundedAmount ?? 0
      ),
      iconClassName: "bi bi-credit-card",
      bg: "#fff9eb",
      color: "#b77900",
    },
    {
      label: "Recovered Value",
      value: returnLossDashboardService.formatCurrency(
        summary.recoveryValue ?? 0
      ),
      iconClassName: "bi bi-box-arrow-in-down",
      bg: "#e6f7f4",
      color: "#03a685",
    },
    {
      label: "Damaged Loss",
      value: returnLossDashboardService.formatCurrency(
        summary.totalDamagedLoss ?? 0
      ),
      iconClassName: "bi bi-exclamation-triangle",
      bg: "#fff0f3",
      color: "#ff3f6c",
    },
    {
      label: "Disputed Value",
      value: returnLossDashboardService.formatCurrency(
        summary.totalDisputedValue ?? 0
      ),
      iconClassName: "bi bi-shield-exclamation",
      bg: "#f5f5f6",
      color: "#535766",
    },
    {
      label: "Estimated Net Loss",
      value: returnLossDashboardService.formatCurrency(
        summary.estimatedNetLoss ?? 0
      ),
      iconClassName: "bi bi-graph-down-arrow",
      bg: severityTone.bg,
      color: severityTone.color,
    },
    {
      label: "Loss Severity",
      value: summary.lossSeverity ?? "LOW",
      iconClassName: "bi bi-speedometer2",
      bg: severityTone.bg,
      color: severityTone.color,
    },
  ];

  return (
    <div className="myn-admin-kpi-grid" style={{ marginBottom: 16 }}>
      {cards.map((card) => (
        <div className="myn-admin-kpi" key={card.label}>
          <div style={{ minWidth: 0 }}>
            <div className="myn-admin-cell-sub">{card.label}</div>
            <div
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: "#282c3f",
                marginTop: 4,
                wordBreak: "break-word",
              }}
            >
              {card.value}
            </div>
          </div>

          <span
            className="myn-admin-kpi-icon"
            style={{ background: card.bg, color: card.color }}
          >
            <i className={card.iconClassName} aria-hidden="true" />
          </span>
        </div>
      ))}
    </div>
  );
};

export default AdminReturnLossSummaryCards;