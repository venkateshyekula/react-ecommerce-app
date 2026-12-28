import { useEffect, useMemo, useState } from "react";
import Pagination from "../common/Pagination";
import { agentGeoTrackingService } from "../../services/agentGeoTrackingService";
import type {
  AgentGeoRiskLevel,
  AgentGeoTrackingRow,
  AgentGeoTrackingStatus,
} from "../../types/agentGeoTracking";
import "../../styles/adminPortal.css";

type AgentGeoTrackingTableProps = {
  rows: AgentGeoTrackingRow[];
};

const pageSizeOptions = [5, 10, 20, 50];

const getRiskPillClass = (riskLevel: AgentGeoRiskLevel): string => {
  if (riskLevel === "CRITICAL") {
    return "is-danger";
  }

  if (riskLevel === "HIGH") {
    return "is-warning";
  }

  if (riskLevel === "MEDIUM") {
    return "is-info";
  }

  return "is-success";
};

const getTrackingPillClass = (status: AgentGeoTrackingStatus): string => {
  if (status === "LIVE") {
    return "is-success";
  }

  if (status === "STALE") {
    return "is-warning";
  }

  if (status === "NO_LOCATION" || status === "FAILED") {
    return "is-danger";
  }

  return "is-muted";
};

const formatLabel = (value: string): string => {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const AgentGeoTrackingTable = ({ rows }: AgentGeoTrackingTableProps) => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const totalPages = Math.max(Math.ceil(rows.length / pageSize), 1);

  useEffect(() => {
    setCurrentPage(1);
  }, [rows, pageSize]);

  const paginatedRows = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return rows.slice(startIndex, startIndex + pageSize);
  }, [rows, currentPage, pageSize]);

  const startItem = rows.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, rows.length);

  return (
    <div className="myn-admin-panel">
      <div style={{ marginBottom: 14 }}>
        <h2 className="myn-admin-panel-title" style={{ marginBottom: 4 }}>
          Agent Geo Tracking + Live Task Monitoring
        </h2>
        <p className="myn-admin-page-sub">
          Monitor live agent location, task progress, stale GPS updates, SLA
          risk, and customer distance.
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="myn-admin-empty-box">
          No tracking rows match the selected filters.
        </div>
      ) : (
        <>
          <div className="myn-admin-table-wrap">
            <table className="myn-admin-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Agent</th>
                  <th>Customer / Address</th>
                  <th>Tracking</th>
                  <th>SLA</th>
                  <th>Flags</th>
                  <th>Risk</th>
                  <th style={{ textAlign: "right" }}>Map</th>
                </tr>
              </thead>

              <tbody>
                {paginatedRows.map((row) => (
                  <tr key={row.id}>
                    <td style={{ minWidth: 160 }}>
                      <div className="myn-admin-cell-main">
                        {row.taskId || "N/A"}
                      </div>
                      <div className="myn-admin-cell-sub">
                        {formatLabel(row.taskType)}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Status: {formatLabel(row.taskStatus)}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Return: {row.returnRequestId ?? "N/A"}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Order: {row.orderId ?? "N/A"}
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">{row.agentName}</div>
                      <div className="myn-admin-cell-sub">{row.agentId}</div>
                      <div className="myn-admin-cell-sub">
                        {row.agentPhone ?? "Phone N/A"}
                      </div>
                    </td>

                    <td style={{ minWidth: 220 }}>
                      <div className="myn-admin-cell-main">
                        {row.customerName ?? "Customer N/A"}
                      </div>
                      <div className="myn-admin-cell-sub">
                        {row.customerPhone ?? "Phone N/A"}
                      </div>
                      <div className="myn-admin-cell-sub">
                        {[row.addressLine, row.city, row.state, row.pincode]
                          .filter(Boolean)
                          .join(", ") || "Address N/A"}
                      </div>
                    </td>

                    <td style={{ minWidth: 170 }}>
                      <span
                        className={`myn-admin-pill ${getTrackingPillClass(
                          row.trackingStatus,
                        )}`}
                      >
                        {formatLabel(row.trackingStatus)}
                      </span>

                      <div
                        className="myn-admin-cell-sub"
                        style={{ marginTop: 6 }}
                      >
                        Age: {row.lastLocationAgeMinutes} min
                      </div>

                      <div className="myn-admin-cell-sub">
                        Distance:{" "}
                        {row.distanceKm !== undefined
                          ? `${row.distanceKm} km`
                          : "N/A"}
                      </div>

                      <div className="myn-admin-cell-sub">
                        Last GPS:{" "}
                        {agentGeoTrackingService.formatDateTime(
                          row.agentLocation.capturedAt,
                        )}
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        Elapsed: {row.elapsedHours} hrs
                      </div>
                      {row.breachedHours > 0 ? (
                        <div className="myn-admin-overdue">
                          Breached: {row.breachedHours} hrs
                        </div>
                      ) : (
                        <div className="myn-admin-cell-sub">Within SLA</div>
                      )}
                    </td>

                    <td style={{ minWidth: 220 }}>
                      <ul className="myn-admin-reason-list">
                        {row.issueFlags.slice(0, 3).map((flag, index) => (
                          <li key={`${row.id}-flag-${index}`}>{flag}</li>
                        ))}
                      </ul>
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

                    <td>
                      <div className="myn-admin-map-links">
                        <a
                          href={agentGeoTrackingService.buildMapUrl(
                            row.agentLocation,
                          )}
                          className="myn-admin-action-btn is-charcoal"
                          target="_blank"
                          rel="noreferrer"
                        >
                          Agent
                        </a>

                        <a
                          href={agentGeoTrackingService.buildMapUrl(
                            row.customerLocation,
                          )}
                          className="myn-admin-action-btn is-muted"
                          target="_blank"
                          rel="noreferrer"
                        >
                          Customer
                        </a>
                      </div>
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

export default AgentGeoTrackingTable;