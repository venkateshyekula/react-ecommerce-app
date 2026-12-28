import { agentPayoutService } from "../../services/agentPayoutService";
import type { AgentPayoutSummary } from "../../types/agentPayout";
import "../../styles/adminPortal.css";

type AgentPayoutSummaryCardsProps = {
  summary: AgentPayoutSummary;
};

const AgentPayoutSummaryCards = ({ summary }: AgentPayoutSummaryCardsProps) => {
  const cards = [
    {
      label: "Agents",
      value: summary.totalAgents,
      iconClassName: "bi bi-people",
      tone: "is-charcoal",
    },
    {
      label: "Pickups",
      value: summary.totalCompletedPickups,
      iconClassName: "bi bi-arrow-return-left",
      tone: "is-charcoal",
    },
    {
      label: "Deliveries",
      value: summary.totalCompletedDeliveries,
      iconClassName: "bi bi-truck",
      tone: "is-pink",
    },
    {
      label: "Failed Attempts",
      value: summary.totalFailedAttempts,
      iconClassName: "bi bi-exclamation-circle",
      tone: "is-amber",
    },
    {
      label: "Verified Proofs",
      value: summary.totalVerifiedProofs,
      iconClassName: "bi bi-patch-check",
      tone: "is-teal",
    },
    {
      label: "Rejected Proofs",
      value: summary.totalRejectedProofs,
      iconClassName: "bi bi-shield-x",
      tone: "is-pink",
    },
    {
      label: "Gross Amount",
      value: agentPayoutService.formatCurrency(summary.totalGrossAmount),
      iconClassName: "bi bi-cash-stack",
      tone: "is-teal",
    },
    {
      label: "Deductions",
      value: agentPayoutService.formatCurrency(summary.totalDeductions),
      iconClassName: "bi bi-dash-circle",
      tone: "is-pink",
    },
    {
      label: "Net Payable",
      value: agentPayoutService.formatCurrency(summary.totalNetPayableAmount),
      iconClassName: "bi bi-wallet2",
      tone: "is-teal",
    },
    {
      label: "Ready for Approval",
      value: summary.readyForApprovalCount,
      iconClassName: "bi bi-check2-circle",
      tone: "is-charcoal",
    },
    {
      label: "High Risk",
      value: summary.highRiskCount,
      iconClassName: "bi bi-exclamation-triangle",
      tone: "is-pink",
    },
  ];

  return (
    <div className="myn-admin-kpi-5-grid">
      {cards.map((card) => (
        <div className="myn-admin-kpi-compact" key={card.label}>
          <div>
            <p className="myn-admin-kpi-label">{card.label}</p>
            <p className="myn-admin-kpi-value" style={{ fontSize: 16 }}>
              {card.value}
            </p>
          </div>

          <span className={`myn-admin-kpi-compact-icon ${card.tone}`}>
            <i className={card.iconClassName} aria-hidden="true" />
          </span>
        </div>
      ))}
    </div>
  );
};

export default AgentPayoutSummaryCards;