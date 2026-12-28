import { useEffect, useMemo, useState } from "react";
import Pagination from "../common/Pagination";
import ResponsiveDropdown from "../common/ResponsiveDropdown";
import { agentEscalationReassignmentService } from "../../services/agentEscalationReassignmentService";
import type {
  AgentEscalationAction,
  AgentEscalationRiskLevel,
  AgentEscalationStatus,
  AgentEscalationWorkflowRow,
  AgentProfileLite,
} from "../../types/agentEscalationReassignment";
import "../../styles/adminPortal.css";

type AgentEscalationTableProps = {
  rows: AgentEscalationWorkflowRow[];
  agents: AgentProfileLite[];
  onAction: (
    row: AgentEscalationWorkflowRow,
    action: AgentEscalationAction,
    newAgentId?: string,
  ) => void;
};

const pageSizeOptions = [5, 10, 20, 50];

const getRiskPillClass = (risk: AgentEscalationRiskLevel): string => {
  switch (risk) {
    case "CRITICAL":
      return "is-danger";
    case "HIGH":
      return "is-warning";
    case "MEDIUM":
      return "is-info";
    case "LOW":
      return "is-success";
    default:
      return "is-muted";
  }
};

const getStatusPillClass = (status: AgentEscalationStatus): string => {
  switch (status) {
    case "OPEN":
      return "is-warning";
    case "ESCALATED":
      return "is-danger";
    case "REASSIGNED":
      return "is-info";
    case "RESOLVED":
      return "is-success";
    case "CANCELLED":
      return "is-muted";
    default:
      return "is-info";
  }
};

const AgentEscalationTable = ({
  rows,
  agents,
  onAction,
}: AgentEscalationTableProps) => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [selectedAgentByRow, setSelectedAgentByRow] = useState<
    Record<string, string>
  >({});

  const totalPages = Math.max(Math.ceil(rows.length / pageSize), 1);

  useEffect(() => {
    setCurrentPage(1);
  }, [rows.length, pageSize]);

  const availableAgents = useMemo(() => {
    return agents.filter((agent) => agent.availabilityStatus === "AVAILABLE");
  }, [agents]);

  const agentDropdownOptions = useMemo(() => {
    return [
      { value: "", label: "Select agent" },
      ...availableAgents.map((agent) => ({
        value: agent.agentId,
        label: `${agent.agentName} · ${agent.activeTaskCount} active`,
      })),
    ];
  }, [availableAgents]);

  const paginatedRows = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return rows.slice(startIndex, startIndex + pageSize);
  }, [rows, currentPage, pageSize]);

  const startItem = rows.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, rows.length);

  const handleActionClick = (
    row: AgentEscalationWorkflowRow,
    action: AgentEscalationAction,
    newAgentId?: string,
  ) => {
    onAction(row, action, newAgentId);

    if (action === "REASSIGN_AGENT") {
      setSelectedAgentByRow((prev) => {
        const updated = { ...prev };
        delete updated[row.id];
        return updated;
      });
    }
  };

  return (
    <div className="myn-admin-panel">
      <div style={{ marginBottom: 14 }}>
        <h2 className="myn-admin-panel-title" style={{ marginBottom: 4 }}>
          Advanced Agent Escalation + Reassignment Queue
        </h2>
        <p className="myn-admin-page-sub">
          Escalate delayed tasks, reassign unavailable agents, and resolve
          high-risk agent operation issues.
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="myn-admin-empty-box">
          No agent escalation rows match the selected filters.
        </div>
      ) : (
        <>
          <div className="myn-admin-table-wrap">
            <table className="myn-admin-table">
              <thead>
                <tr>
                  <th scope="col">Issue</th>
                  <th scope="col">Current Agent</th>
                  <th scope="col">Suggested Agent</th>
                  <th scope="col">Attempts / SLA</th>
                  <th scope="col">Reasons</th>
                  <th scope="col">Status</th>
                  <th scope="col">Risk</th>
                  <th scope="col" style={{ textAlign: "right" }}>
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {paginatedRows.map((row) => {
                  const targetAgentId =
                    selectedAgentByRow[row.id] || row.suggestedAgentId;

                  return (
                    <tr key={row.id}>
                      <td style={{ minWidth: 200 }}>
                        <div className="myn-admin-cell-main">
                          {row.issueTitle}
                        </div>
                        <div className="myn-admin-cell-sub">
                          {row.issueDetails}
                        </div>
                        <div className="myn-admin-cell-sub">
                          Return: {row.returnRequestId ?? "N/A"}
                        </div>
                        <div className="myn-admin-cell-sub">
                          Order: {row.orderId ?? "N/A"}
                        </div>
                      </td>

                      <td>
                        <div className="myn-admin-cell-main">
                          {row.currentAgentName ?? "Unassigned"}
                        </div>
                        <div className="myn-admin-cell-sub">
                          {row.currentAgentId ?? "N/A"}
                        </div>
                      </td>

                      <td style={{ minWidth: 200 }}>
                        <div className="myn-admin-cell-main">
                          {row.suggestedAgentName ?? "No suggestion"}
                        </div>
                        <div
                          className="myn-admin-cell-sub"
                          style={{ marginBottom: 8 }}
                        >
                          {row.suggestedAgentId ?? "N/A"}
                        </div>

                        <ResponsiveDropdown
                          id={`escalate-agent-${row.id}`}
                          value={selectedAgentByRow[row.id] ?? ""}
                          options={agentDropdownOptions}
                          placeholder="Select agent"
                          onChange={(value) =>
                            setSelectedAgentByRow((previous) => ({
                              ...previous,
                              [row.id]: value,
                            }))
                          }
                        />
                      </td>

                      <td>
                        <div className="myn-admin-cell-main">
                          Attempts: {row.attemptCount}
                        </div>
                        <div className="myn-admin-cell-sub">
                          Failed: {row.failedAttemptCount}
                        </div>
                        <div className="myn-admin-cell-sub">
                          Elapsed: {row.elapsedHours} hrs
                        </div>
                        {row.breachedHours > 0 ? (
                          <div className="myn-admin-overdue">
                            Breached: {row.breachedHours} hrs
                          </div>
                        ) : null}
                      </td>

                      <td style={{ minWidth: 240 }}>
                        <ul className="myn-admin-reason-list">
                          {row.reassignmentReasons
                            .slice(0, 3)
                            .map((reason, idx) => (
                              <li key={`${row.id}-reason-${idx}`}>{reason}</li>
                            ))}
                        </ul>
                        <div
                          className="myn-admin-cell-sub"
                          style={{ marginTop: 6 }}
                        >
                          Updated:{" "}
                          {agentEscalationReassignmentService.formatDateTime(
                            row.updatedAt,
                          )}
                        </div>
                      </td>

                      <td>
                        <span
                          className={`myn-admin-pill ${getStatusPillClass(
                            row.status,
                          )}`}
                        >
                          {row.status.replace(/_/g, " ")}
                        </span>
                        {row.escalationId ? (
                          <div
                            className="myn-admin-cell-sub"
                            style={{ marginTop: 4 }}
                          >
                            {row.escalationId}
                          </div>
                        ) : null}
                      </td>

                      <td>
                        <span
                          className={`myn-admin-pill ${getRiskPillClass(
                            row.riskLevel,
                          )}`}
                        >
                          {row.riskLevel}
                        </span>
                      </td>

                      <td style={{ minWidth: 210 }}>
                        <div className="myn-admin-action-stack">
                          <button
                            type="button"
                            className="myn-admin-action-btn is-pink"
                            onClick={() =>
                              handleActionClick(row, "ESCALATE_TO_MANAGER")
                            }
                          >
                            Escalate
                          </button>

                          <button
                            type="button"
                            className="myn-admin-action-btn is-charcoal"
                            onClick={() =>
                              handleActionClick(
                                row,
                                "REASSIGN_AGENT",
                                targetAgentId,
                              )
                            }
                            disabled={!targetAgentId}
                          >
                            Reassign
                          </button>

                          <button
                            type="button"
                            className="myn-admin-action-btn is-muted"
                            onClick={() =>
                              handleActionClick(row, "MARK_IN_PROGRESS")
                            }
                          >
                            Progress
                          </button>

                          <button
                            type="button"
                            className="myn-admin-action-btn is-teal"
                            onClick={() =>
                              handleActionClick(row, "MARK_RESOLVED")
                            }
                          >
                            Resolve
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="myn-admin-pagination-wrap">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={rows.length}
              pageSize={pageSize}
              itemsPerPage={pageSize}
              itemsPerPageOptions={pageSizeOptions}
              startItem={startItem}
              endItem={endItem}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={(nextPageSize: number) => {
                setPageSize(nextPageSize);
                setCurrentPage(1);
              }}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default AgentEscalationTable;