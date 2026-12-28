import { useEffect, useMemo, useState } from "react";
import Pagination from "../common/Pagination";
import { returnSlaMonitoringService } from "../../services/returnSlaMonitoringService";
import type {
  ReturnSlaEscalationAction,
  ReturnSlaMonitoringRow,
  ReturnSlaRiskLevel,
  ReturnSlaStatus
} from "../../types/returnSlaMonitoring";

type ReturnSlaMonitoringTableProps = {
  rows: ReturnSlaMonitoringRow[];
  onEscalate: (
    row: ReturnSlaMonitoringRow,
    action: ReturnSlaEscalationAction
  ) => void;
};

const pageSizeOptions = [5, 10, 20, 50];

const getRiskPillClass = (riskLevel: ReturnSlaRiskLevel): string => {
  switch (riskLevel) {
    case "CRITICAL":
      return "is-danger";
    case "HIGH":
      return "is-warning";
    case "MEDIUM":
      return "is-info";
    case "LOW":
    default:
      return "is-success";
  }
};

const getStatusPillClass = (status: ReturnSlaStatus): string => {
  switch (status) {
    case "BREACHED":
    case "ESCALATED":
      return "is-danger";
    case "WARNING":
      return "is-warning";
    case "COMPLETED":
      return "is-muted";
    case "WITHIN_SLA":
    default:
      return "is-success";
  }
};

const ReturnSlaMonitoringTable = ({
  rows,
  onEscalate
}: ReturnSlaMonitoringTableProps) => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const totalPages = Math.max(Math.ceil(rows.length / pageSize), 1);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [rows.length, pageSize, totalPages, currentPage]);

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedRows = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * pageSize;
    return rows.slice(startIndex, startIndex + pageSize);
  }, [rows, safeCurrentPage, pageSize]);

  const startItem = rows.length === 0 ? 0 : (safeCurrentPage - 1) * pageSize + 1;
  const endItem = Math.min(safeCurrentPage * pageSize, rows.length);

  return (
    <section className="myn-admin-panel">
      <div className="myn-admin-panel-head">
        <div>
          <h2 className="myn-admin-panel-title">Return SLA Monitoring</h2>
          <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
            Monitor SLA deadlines, breach risk, escalation status, and
            operational ownership across return stages.
          </p>
        </div>
        <span className="myn-admin-pill is-muted">{rows.length} records</span>
      </div>

      {rows.length === 0 ? (
        <div className="myn-admin-empty-box">
          No SLA records match the selected filters.
        </div>
      ) : (
        <>
          <div className="myn-admin-table-wrap">
            <table className="myn-admin-table">
              <thead>
                <tr>
                  <th>Return</th>
                  <th>Stage</th>
                  <th>SLA Timing</th>
                  <th>Status</th>
                  <th>Owner / Escalation</th>
                  <th>Reasons</th>
                  <th>Risk</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {paginatedRows.map((row) => {
                  const isCompleted = row.status === "COMPLETED";

                  return (
                    <tr key={row.id}>
                      <td>
                        <div className="myn-admin-cell-main">
                          {row.returnRequestId}
                        </div>
                        <div className="myn-admin-cell-sub">
                          Order: {row.orderId ?? "N/A"}
                        </div>
                        <div className="myn-admin-cell-sub">
                          Customer: {row.customerName ?? row.customerId ?? "N/A"}
                        </div>
                      </td>

                      <td>
                        <div className="myn-admin-cell-main">
                          {row.stageLabel}
                        </div>
                        <div className="myn-admin-cell-sub">
                          {row.stage.replace(/_/g, " ")}
                        </div>
                      </td>

                      <td>
                        <div className="myn-admin-cell-main">
                          Elapsed: {row.elapsedHours} hrs
                        </div>
                        <div className="myn-admin-cell-sub">
                          Allowed: {row.allowedHours} hrs
                        </div>
                        <div className="myn-admin-cell-sub">
                          Remaining: {row.remainingHours} hrs
                        </div>
                        {row.breachedHours > 0 ? (
                          <div className="myn-admin-overdue">
                            Breached by {row.breachedHours} hrs
                          </div>
                        ) : null}
                      </td>

                      <td>
                        <span
                          className={`myn-admin-pill ${getStatusPillClass(
                            row.status
                          )}`}
                        >
                          {row.status.replace(/_/g, " ")}
                        </span>
                        <div className="myn-admin-cell-sub" style={{ marginTop: 4 }}>
                          Due:{" "}
                          {returnSlaMonitoringService.formatDateTime(row.dueAt)}
                        </div>
                      </td>

                      <td>
                        <div className="myn-admin-cell-main">
                          {row.assignedTeam ?? "Not Assigned"}
                        </div>
                        <div className="myn-admin-cell-sub">
                          Escalation: {row.escalationStatus ?? "None"}
                        </div>
                        {row.escalationId ? (
                          <div
                            className="myn-admin-cell-sub"
                            style={{
                              fontFamily:
                                "ui-monospace, SFMono-Regular, Menlo, monospace"
                            }}
                          >
                            {row.escalationId}
                          </div>
                        ) : null}
                      </td>

                      <td style={{ minWidth: 240 }}>
                        <ul className="myn-admin-reason-list">
                          {row.slaReasons.slice(0, 3).map((reason, idx) => (
                            <li key={`${row.id}-reason-${idx}`}>{reason}</li>
                          ))}
                        </ul>
                        <div className="myn-admin-cell-sub" style={{ marginTop: 4 }}>
                          Last activity:{" "}
                          {returnSlaMonitoringService.formatDateTime(
                            row.lastActivityAt
                          )}
                        </div>
                      </td>

                      <td>
                        <span
                          className={`myn-admin-pill ${getRiskPillClass(
                            row.riskLevel
                          )}`}
                        >
                          {row.riskLevel}
                        </span>
                      </td>

                      <td style={{ minWidth: 160 }}>
                        {!isCompleted ? (
                          <div className="myn-admin-action-stack">
                            {row.stage === "PICKUP" ? (
                              <button
                                type="button"
                                className="myn-admin-action-btn is-amber"
                                onClick={() =>
                                  onEscalate(row, "ESCALATE_TO_PICKUP_MANAGER")
                                }
                              >
                                Pickup
                              </button>
                            ) : null}

                            {row.stage === "QC" ? (
                              <button
                                type="button"
                                className="myn-admin-action-btn is-amber"
                                onClick={() =>
                                  onEscalate(row, "ESCALATE_TO_QC_MANAGER")
                                }
                              >
                                QC
                              </button>
                            ) : null}

                            {row.stage === "REFUND" ? (
                              <button
                                type="button"
                                className="myn-admin-action-btn is-pink"
                                onClick={() =>
                                  onEscalate(row, "ESCALATE_TO_REFUND_TEAM")
                                }
                              >
                                Refund
                              </button>
                            ) : null}

                            <button
                              type="button"
                              className="myn-admin-action-btn is-charcoal"
                              onClick={() =>
                                onEscalate(row, "ESCALATE_TO_ADMIN")
                              }
                            >
                              Admin
                            </button>

                            <button
                              type="button"
                              className="myn-admin-action-btn is-teal"
                              onClick={() =>
                                onEscalate(row, "MARK_RESOLVED")
                              }
                            >
                              Resolve
                            </button>
                          </div>
                        ) : (
                          <span className="myn-admin-cell-sub">
                            No Actions Needed
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="myn-admin-pagination-wrap">
            <Pagination
              currentPage={safeCurrentPage}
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
    </section>
  );
};

export default ReturnSlaMonitoringTable;