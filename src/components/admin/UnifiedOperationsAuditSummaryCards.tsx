import type { UnifiedOperationsAuditSummary } from "../../types/unifiedOperationsAudit";

type UnifiedOperationsAuditSummaryCardsProps = {
  summary?: UnifiedOperationsAuditSummary;
};

const UnifiedOperationsAuditSummaryCards = ({
  summary
}: UnifiedOperationsAuditSummaryCardsProps) => {
  if (!summary) {
    return null;
  }

  const cards = [
    {
      label: "Audit Records",
      value: summary.totalRecords,
      iconClassName: "bi bi-journal-text",
      toneClassName: "is-charcoal"
    },
    {
      label: "Return Events",
      value: summary.returnEvents,
      iconClassName: "bi bi-arrow-return-left",
      toneClassName: "is-charcoal"
    },
    {
      label: "Refund Events",
      value: summary.refundEvents,
      iconClassName: "bi bi-cash-stack",
      toneClassName: "is-teal"
    },
    {
      label: "Proof Events",
      value: summary.proofEvents,
      iconClassName: "bi bi-card-checklist",
      toneClassName: "is-amber"
    },
    {
      label: "Automation",
      value: summary.automationEvents,
      iconClassName: "bi bi-sliders",
      toneClassName: "is-charcoal"
    },
    {
      label: "SLA Escalations",
      value: summary.slaEscalationEvents,
      iconClassName: "bi bi-clock-history",
      toneClassName: "is-pink"
    },
    {
      label: "Agent Escalations",
      value: summary.agentEscalationEvents,
      iconClassName: "bi bi-diagram-3",
      toneClassName: "is-pink"
    },
    {
      label: "Seller Payouts",
      value: summary.sellerPayoutEvents,
      iconClassName: "bi bi-wallet2",
      toneClassName: "is-amber"
    },
    {
      label: "Review Required",
      value: summary.reviewRequiredEvents,
      iconClassName: "bi bi-eye",
      toneClassName: "is-amber"
    },
    {
      label: "Exportable",
      value: summary.exportableRecords,
      iconClassName: "bi bi-download",
      toneClassName: "is-teal"
    }
  ];

  return (
    <section className="myn-admin-kpi-5-grid">
      {cards.map((card) => (
        <div className="myn-admin-kpi-compact" key={card.label}>
          <div>
            <span className="myn-admin-cell-sub">{card.label}</span>
            <strong
              className="myn-admin-cell-main"
              style={{ display: "block", marginTop: 4, fontSize: 16 }}
            >
              {(card.value ?? 0).toLocaleString()}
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

export default UnifiedOperationsAuditSummaryCards;