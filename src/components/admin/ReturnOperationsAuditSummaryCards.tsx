import type { ReturnOperationsAuditSummary } from "../../types/returnOperationsAudit";

type ReturnOperationsAuditSummaryCardsProps = {
  summary: ReturnOperationsAuditSummary;
};

const ReturnOperationsAuditSummaryCards = ({
  summary
}: ReturnOperationsAuditSummaryCardsProps) => {
  const cards = [
    {
      id: "total-audit-records",
      label: "Audit Records",
      value: summary.totalAuditRecords,
      iconClassName: "bi bi-journal-text",
      toneClassName: "is-charcoal"
    },
    {
      id: "return-events",
      label: "Return Events",
      value: summary.returnRequestEvents,
      iconClassName: "bi bi-arrow-return-left",
      toneClassName: "is-charcoal"
    },
    {
      id: "refund-events",
      label: "Refund Events",
      value: summary.refundEvents,
      iconClassName: "bi bi-cash-stack",
      toneClassName: "is-teal"
    },
    {
      id: "proof-events",
      label: "Proof Events",
      value: summary.pickupProofEvents + summary.deliveryProofEvents,
      iconClassName: "bi bi-card-checklist",
      toneClassName: "is-amber"
    },
    {
      id: "seller-disputes",
      label: "Seller Disputes",
      value: summary.sellerDisputeEvents,
      iconClassName: "bi bi-shield-exclamation",
      toneClassName: "is-pink"
    },
    {
      id: "automation-events",
      label: "Automation Events",
      value: summary.automationRuleEvents,
      iconClassName: "bi bi-sliders",
      toneClassName: "is-charcoal"
    },
    {
      id: "high-severity",
      label: "High Severity",
      value: summary.highSeverityEvents + summary.criticalSeverityEvents,
      iconClassName: "bi bi-exclamation-triangle",
      toneClassName: "is-pink"
    },
    {
      id: "review-required",
      label: "Review Required",
      value: summary.reviewRequiredEvents,
      iconClassName: "bi bi-eye",
      toneClassName: "is-amber"
    },
    {
      id: "non-compliant",
      label: "Non-Compliant",
      value: summary.nonCompliantEvents,
      iconClassName: "bi bi-x-octagon",
      toneClassName: "is-pink"
    },
    {
      id: "exportable-records",
      label: "Exportable",
      value: summary.exportableRecords,
      iconClassName: "bi bi-download",
      toneClassName: "is-teal"
    }
  ];

  return (
    <section className="myn-admin-kpi-5-grid">
      {cards.map((card) => (
        <div className="myn-admin-kpi-compact" key={card.id}>
          <div style={{ minWidth: 0 }}>
            <span className="myn-admin-cell-sub">{card.label}</span>
            <strong
              className="myn-admin-cell-main"
              style={{ display: "block", marginTop: 4, fontSize: 16 }}
            >
              {card.value.toLocaleString()}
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

export default ReturnOperationsAuditSummaryCards;