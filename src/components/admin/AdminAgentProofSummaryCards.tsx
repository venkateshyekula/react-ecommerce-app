import type { AgentProofVerificationSummary } from "../../types/agentProofVerification";
import "../../styles/adminPortal.css";

type AdminAgentProofSummaryCardsProps = {
  summary: AgentProofVerificationSummary;
};

const AdminAgentProofSummaryCards = ({
  summary,
}: AdminAgentProofSummaryCardsProps) => {
  const cards = [
    {
      label: "Total Proofs",
      value: summary.totalProofs,
      iconClassName: "bi bi-card-checklist",
      tone: "is-charcoal",
    },
    {
      label: "Pickup Proofs",
      value: summary.pickupProofs,
      iconClassName: "bi bi-arrow-return-left",
      tone: "is-charcoal",
    },
    {
      label: "Delivery Proofs",
      value: summary.deliveryProofs,
      iconClassName: "bi bi-truck",
      tone: "is-pink",
    },
    {
      label: "Pending",
      value: summary.pendingProofs,
      iconClassName: "bi bi-hourglass-split",
      tone: "is-amber",
    },
    {
      label: "Verified",
      value: summary.verifiedProofs,
      iconClassName: "bi bi-check-circle",
      tone: "is-teal",
    },
    {
      label: "Rejected",
      value: summary.rejectedProofs,
      iconClassName: "bi bi-x-circle",
      tone: "is-pink",
    },
    {
      label: "Photo Proofs",
      value: summary.photoProofs,
      iconClassName: "bi bi-image",
      tone: "is-charcoal",
    },
    {
      label: "OTP Proofs",
      value: summary.otpProofs,
      iconClassName: "bi bi-key",
      tone: "is-charcoal",
    },
  ];

  return (
    <div className="myn-admin-kpi-grid">
      {cards.map((card) => (
        <div className="myn-admin-kpi-compact" key={card.label}>
          <div>
            <p className="myn-admin-kpi-label">{card.label}</p>
            <p className="myn-admin-kpi-value">{card.value ?? 0}</p>
          </div>

          <span className={`myn-admin-kpi-compact-icon ${card.tone}`}>
            <i className={card.iconClassName} aria-hidden="true" />
          </span>
        </div>
      ))}
    </div>
  );
};

export default AdminAgentProofSummaryCards;