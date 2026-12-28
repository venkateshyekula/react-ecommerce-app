import { agentPayoutService } from "../../services/agentPayoutService";
import type { AgentPayoutRow } from "../../types/agentPayout";
import "../../styles/adminPortal.css";

type AgentPayoutTableProps = {
  rows: AgentPayoutRow[];
  isSavingAgentId?: string | null;
  onGeneratePayout: (row: AgentPayoutRow) => Promise<void>;
};

const formatLabel = (value?: string): string => {
  if (!value) {
    return "Not Available";
  }

  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const getRiskPillClass = (riskLevel: string): string => {
  if (riskLevel === "HIGH") {
    return "is-danger";
  }

  if (riskLevel === "MEDIUM") {
    return "is-warning";
  }

  return "is-success";
};

const getStatusPillClass = (status: string): string => {
  if (status === "READY_FOR_APPROVAL") {
    return "is-info";
  }

  if (status === "ON_HOLD") {
    return "is-warning";
  }

  if (status === "APPROVED" || status === "PAID") {
    return "is-success";
  }

  return "is-muted";
};

const AgentPayoutTable = ({
  rows,
  isSavingAgentId,
  onGeneratePayout,
}: AgentPayoutTableProps) => {
  return (
    <div className="myn-admin-panel">
      <div style={{ marginBottom: 14 }}>
        <h2 className="myn-admin-panel-title" style={{ marginBottom: 4 }}>
          Agent Payout Details
        </h2>
        <p className="myn-admin-page-sub">
          Agent-wise payout calculation from completed tasks, attempts, SLA
          bonus, proof bonus, and proof rejection penalty.
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="myn-admin-empty-box">
          No payout rows match the selected filters.
        </div>
      ) : (
        <div className="myn-admin-table-wrap">
          <table className="myn-admin-table">
            <thead>
              <tr>
                <th>Agent</th>
                <th>Tasks</th>
                <th>Proofs</th>
                <th>Earnings</th>
                <th>Bonus / Allowance</th>
                <th>Deductions</th>
                <th>Net Payable</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Action</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row) => {
                const isSaving = isSavingAgentId === row.agentId;

                return (
                  <tr key={row.agentId}>
                    <td>
                      <div className="myn-admin-cell-main">{row.agentName}</div>
                      <div className="myn-admin-cell-sub">{row.agentId}</div>
                      <div
                        className="myn-admin-cell-sub"
                        style={{ marginBottom: 5 }}
                      >
                        {formatLabel(row.agentType)}
                        {row.agentPhone ? ` · ${row.agentPhone}` : ""}
                      </div>
                      <span
                        className={`myn-admin-pill ${getRiskPillClass(
                          row.riskLevel,
                        )}`}
                      >
                        {row.riskLevel}
                      </span>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        Pickups: {row.completedPickups}
                      </div>
                      <div className="myn-admin-cell-main">
                        Deliveries: {row.completedDeliveries}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Failed attempts: {row.failedAttempts}
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        Verified: {row.verifiedProofs}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Rejected: {row.rejectedProofs}
                      </div>
                    </td>

                    <td style={{ whiteSpace: "nowrap" }}>
                      <div className="myn-admin-cell-main">
                        Pickup:{" "}
                        {agentPayoutService.formatCurrency(row.pickupEarnings)}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Delivery:{" "}
                        {agentPayoutService.formatCurrency(
                          row.deliveryEarnings,
                        )}
                      </div>
                    </td>

                    <td style={{ whiteSpace: "nowrap" }}>
                      <div className="myn-admin-cell-sub">
                        Attempts:{" "}
                        {agentPayoutService.formatCurrency(
                          row.failedAttemptAllowance,
                        )}
                      </div>
                      <div className="myn-admin-cell-sub">
                        SLA: {agentPayoutService.formatCurrency(row.slaBonus)}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Proof:{" "}
                        {agentPayoutService.formatCurrency(
                          row.proofVerifiedBonus,
                        )}
                      </div>
                    </td>

                    <td>
                      <span className="myn-admin-money-neg">
                        {agentPayoutService.formatCurrency(row.deductions)}
                      </span>
                    </td>

                    <td style={{ whiteSpace: "nowrap" }}>
                      <div className="myn-admin-money-pos">
                        {agentPayoutService.formatCurrency(
                          row.netPayableAmount,
                        )}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Gross:{" "}
                        {agentPayoutService.formatCurrency(row.grossAmount)}
                      </div>
                    </td>

                    <td>
                      <span
                        className={`myn-admin-pill ${getStatusPillClass(
                          row.payoutStatus,
                        )}`}
                      >
                        {formatLabel(row.payoutStatus)}
                      </span>
                    </td>

                    <td style={{ textAlign: "right" }}>
                      <button
                        type="button"
                        className="myn-admin-btn myn-admin-btn-primary"
                        style={{ height: 32, padding: "0 12px", fontSize: 12 }}
                        disabled={isSaving || row.netPayableAmount <= 0}
                        onClick={() => void onGeneratePayout(row)}
                      >
                        {isSaving ? (
                          <>
                            <span className="myn-admin-spin" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <i
                              className="bi bi-file-earmark-plus"
                              aria-hidden="true"
                            />
                            Generate
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AgentPayoutTable;