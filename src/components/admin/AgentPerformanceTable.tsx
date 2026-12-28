import { useEffect, useMemo, useState } from "react";
import Pagination from "../common/Pagination";
import type {
  AgentPerformanceRiskLevel,
  AgentPerformanceRow,
} from "../../types/agentPerformance";
import "../../styles/adminPortal.css";

type AgentPerformanceTableProps = {
  rows: AgentPerformanceRow[];
  onExportCsv?: () => void;
};

const pageSizeOptions = [5, 10, 20, 50];

const formatLabel = (value?: string): string => {
  if (!value) {
    return "Not Available";
  }

  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const getRiskPillClass = (riskLevel: AgentPerformanceRiskLevel): string => {
  switch (riskLevel) {
    case "CRITICAL":
      return "is-danger";
    case "POOR":
      return "is-warning";
    case "AVERAGE":
      return "is-info";
    case "GOOD":
      return "is-info";
    case "EXCELLENT":
      return "is-success";
    default:
      return "is-muted";
  }
};

const getScoreBarTone = (score: number): string => {
  if (score < 40) {
    return "is-danger";
  }

  if (score < 60) {
    return "is-amber";
  }

  if (score < 75) {
    return "is-charcoal";
  }

  return "is-teal";
};

const AgentPerformanceTable = ({
  rows,
  onExportCsv,
}: AgentPerformanceTableProps) => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const totalPages = Math.max(Math.ceil(rows.length / pageSize), 1);

  useEffect(() => {
    setCurrentPage(1);
  }, [rows.length, pageSize]);

  const paginatedRows = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return rows.slice(startIndex, startIndex + pageSize);
  }, [rows, currentPage, pageSize]);

  const startRecord = rows.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endRecord = Math.min(currentPage * pageSize, rows.length);

  return (
    <div className="myn-admin-panel">
      <div className="myn-admin-panel-head">
        <div>
          <h2 className="myn-admin-panel-title" style={{ marginBottom: 4 }}>
            Agent Performance Details
          </h2>
          <p className="myn-admin-page-sub">
            Agent-wise task completion, attempts, proof verification,
            turn-around times, and performance scores.
          </p>
        </div>

        {onExportCsv ? (
          <button
            type="button"
            className="myn-admin-btn myn-admin-btn-teal"
            onClick={onExportCsv}
            disabled={rows.length === 0}
          >
            <i
              className="bi bi-file-earmark-spreadsheet"
              aria-hidden="true"
            />
            Export CSV
          </button>
        ) : null}
      </div>

      {rows.length === 0 ? (
        <div className="myn-admin-empty-box">
          No agent performance records match the selected filters.
        </div>
      ) : (
        <>
          <div className="myn-admin-table-wrap">
            <table className="myn-admin-table">
              <thead>
                <tr>
                  <th>Agent</th>
                  <th>Tasks</th>
                  <th>Completed</th>
                  <th>Attempts / Failed</th>
                  <th>Avg Speed</th>
                  <th>Proofs</th>
                  <th>Rates</th>
                  <th>Score</th>
                  <th>Risk</th>
                </tr>
              </thead>

              <tbody>
                {paginatedRows.map((row) => (
                  <tr key={row.agentId}>
                    <td>
                      <div className="myn-admin-cell-main">{row.agentName}</div>
                      <div className="myn-admin-cell-sub">{row.agentId}</div>
                      <div className="myn-admin-cell-sub">
                        {formatLabel(row.agentType)}
                        {row.agentPhone ? ` · ${row.agentPhone}` : ""}
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        Total: {row.totalTasks}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Pickup: {row.pickupTasks} · Delivery:{" "}
                        {row.deliveryTasks}
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        {row.completedTasks}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Pickups: {row.pickupCompleted} · Deliveries:{" "}
                        {row.deliveriesCompleted}
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        Attempted: {row.attemptedTasks}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Failed: {row.failedTasks} · Cancelled:{" "}
                        {row.cancelledTasks}
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        {row.averageCompletionHours > 0
                          ? `${row.averageCompletionHours} hrs`
                          : "N/A"}
                      </div>
                      <div className="myn-admin-cell-sub">
                        In Progress: {row.inProgressTasks}
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        Total: {row.totalProofs}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Verified: {row.verifiedProofs} · Pending:{" "}
                        {row.pendingProofs} · Rejected: {row.rejectedProofs}
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        Completion: {row.completionRate}%
                      </div>
                      <div className="myn-admin-cell-sub">
                        Proof Verified: {row.proofVerificationRate}% · Failure:{" "}
                        {row.failureRate}%
                      </div>
                    </td>

                    <td style={{ minWidth: 120 }}>
                      <div
                        className="myn-admin-cell-main"
                        style={{ fontSize: 12, marginBottom: 5 }}
                      >
                        {row.performanceScore}/100
                      </div>
                      <div
                        className="myn-admin-bar-track"
                        role="progressbar"
                        aria-valuenow={row.performanceScore}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <span
                          className={`myn-admin-bar-fill ${getScoreBarTone(
                            row.performanceScore,
                          )}`}
                          style={{
                            width: `${Math.min(Math.max(row.performanceScore, 0), 100)}%`,
                          }}
                        />
                      </div>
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
                  </tr>
                ))}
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
              startItem={startRecord}
              endItem={endRecord}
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

export default AgentPerformanceTable;