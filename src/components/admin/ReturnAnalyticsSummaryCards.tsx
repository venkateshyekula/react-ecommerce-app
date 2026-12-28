import { returnAnalyticsService } from "../../services/returnAnalyticsRiskService";
import type { ReturnAnalyticsSummary } from "../../types/returnAnalyticsRisk";

type ReturnAnalyticsSummaryCardsProps = {
  summary: ReturnAnalyticsSummary;
};

const ReturnAnalyticsSummaryCards = ({
  summary
}: ReturnAnalyticsSummaryCardsProps) => {
  const cards = [
    {
      label: "Total Returns",
      value: summary.totalReturns,
      iconClassName: "bi bi-arrow-return-left",
      toneClassName: "is-charcoal"
    },
    {
      label: "Active Returns",
      value: summary.activeReturns,
      iconClassName: "bi bi-hourglass-split",
      toneClassName: "is-charcoal"
    },
    {
      label: "Completed",
      value: summary.completedReturns,
      iconClassName: "bi bi-check-circle",
      toneClassName: "is-teal"
    },
    {
      label: "Rejected",
      value: summary.rejectedReturns,
      iconClassName: "bi bi-x-circle",
      toneClassName: "is-pink"
    },
    {
      label: "Refund Value",
      value: returnAnalyticsService.formatCurrency(summary.totalRefundValue),
      iconClassName: "bi bi-cash-stack",
      toneClassName: "is-teal"
    },
    {
      label: "Pending Refund",
      value: returnAnalyticsService.formatCurrency(summary.pendingRefundValue),
      iconClassName: "bi bi-wallet2",
      toneClassName: "is-amber"
    },
    {
      label: "QC Failed",
      value: summary.qcFailedCount,
      iconClassName: "bi bi-shield-x",
      toneClassName: "is-pink"
    },
    {
      label: "QC Passed",
      value: summary.qcPassedCount,
      iconClassName: "bi bi-shield-check",
      toneClassName: "is-teal"
    },
    {
      label: "Pickup Pending",
      value: summary.pickupPendingCount,
      iconClassName: "bi bi-truck",
      toneClassName: "is-charcoal"
    },
    {
      label: "Pickup Failed",
      value: summary.pickupFailedCount,
      iconClassName: "bi bi-exclamation-triangle",
      toneClassName: "is-pink"
    },
    {
      label: "Seller Disputes",
      value: summary.sellerDisputesCount,
      iconClassName: "bi bi-shield-exclamation",
      toneClassName: "is-amber"
    },
    {
      label: "High Risk",
      value:
        summary.highRiskCustomers +
        summary.highRiskProducts +
        summary.highRiskSellers,
      iconClassName: "bi bi-graph-up-arrow",
      toneClassName: "is-pink"
    }
  ];

  return (
    <section className="myn-admin-kpi-6-grid">
      {cards.map((card) => (
        <div className="myn-admin-kpi-compact" key={card.label}>
          <div style={{ minWidth: 0 }}>
            <span className="myn-admin-cell-sub" title={card.label}>
              {card.label}
            </span>
            <strong
              className="myn-admin-cell-main"
              title={String(card.value)}
              style={{
                display: "block",
                marginTop: 4,
                fontSize: 15,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap"
              }}
            >
              {card.value}
            </strong>
          </div>

          <span
            className={`myn-admin-kpi-compact-icon myn-admin-kpi-icon ${card.toneClassName}`}
            aria-hidden="true"
          >
            <i className={card.iconClassName} />
          </span>
        </div>
      ))}
    </section>
  );
};

export default ReturnAnalyticsSummaryCards;