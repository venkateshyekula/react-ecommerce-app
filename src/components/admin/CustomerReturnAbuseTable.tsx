import { useEffect, useMemo, useState } from "react";
import Pagination from "../common/Pagination";
import { customerReturnAbuseService } from "../../services/customerReturnAbuseService";
import type {
  CustomerAbuseRiskLevel,
  CustomerReturnAbuseRow,
} from "../../types/customerReturnAbuse";

type CustomerReturnAbuseTableProps = {
  rows: CustomerReturnAbuseRow[];
};

const pageSizeOptions = [5, 10, 20, 50];

const getRiskPillClass = (riskLevel: CustomerAbuseRiskLevel): string => {
  switch (riskLevel) {
    case "CRITICAL":
      return "myn-admin-pill is-danger";
    case "HIGH":
      return "myn-admin-pill is-warning";
    case "MEDIUM":
      return "myn-admin-pill is-info";
    case "LOW":
    default:
      return "myn-admin-pill is-success";
  }
};

const getScoreFillClass = (score: number): string => {
  if (score >= 85) return "is-danger";
  if (score >= 65) return "is-amber";
  if (score >= 40) return "is-charcoal";
  return "is-teal";
};

const CustomerReturnAbuseTable = ({ rows }: CustomerReturnAbuseTableProps) => {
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

  const startItem = rows.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, rows.length);

  return (
    <div className="myn-admin-panel">
      <div className="myn-admin-panel-head">
        <div>
          <h3 className="myn-admin-panel-title">
            Customer Return Abuse Detection
          </h3>
          <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
            Customers ranked by return frequency, refund exposure, failed
            pickups, QC failures, repeated reasons, and rejected proof records.
          </p>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="myn-admin-empty-box" style={{ margin: 16 }}>
          No customer return abuse records match the selected filters.
        </div>
      ) : (
        <>
          <div className="myn-admin-table-wrap">
            <table className="myn-admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Returns</th>
                  <th>Refund Exposure</th>
                  <th>Operational Signals</th>
                  <th>Repeated Reasons</th>
                  <th>Risk Signals</th>
                  <th>Score</th>
                  <th>Risk</th>
                </tr>
              </thead>

              <tbody>
                {paginatedRows.map((row) => (
                  <tr key={row.customerId}>
                    <td>
                      <div className="myn-admin-cell-main">
                        {row.customerName}
                      </div>
                      <div className="myn-admin-cell-sub">
                        {row.customerEmail ?? row.customerId}
                      </div>
                      {row.customerPhone ? (
                        <div className="myn-admin-cell-sub">
                          {row.customerPhone}
                        </div>
                      ) : null}
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        Total: {row.totalReturns}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Active: {row.activeReturns} · Completed:{" "}
                        {row.completedReturns}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Rejected: {row.rejectedReturns} · Cancelled:{" "}
                        {row.cancelledReturns}
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        {customerReturnAbuseService.formatCurrency(
                          row.totalRefundAmount
                        )}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Avg:{" "}
                        {customerReturnAbuseService.formatCurrency(
                          row.averageRefundAmount
                        )}
                      </div>
                      <div className="myn-admin-cell-sub">
                        High-value: {row.highValueReturnCount}
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        Failed pickup: {row.failedPickupAttempts}
                      </div>
                      <div className="myn-admin-cell-sub">
                        QC failed: {row.qcFailedCount}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Rejected proofs: {row.rejectedProofCount}
                      </div>
                    </td>

                    <td style={{ minWidth: 180 }}>
                      {row.repeatedReasons.length > 0 ? (
                        <ul className="myn-admin-reason-list">
                          {row.repeatedReasons
                            .slice(0, 3)
                            .map((reason, index) => (
                              <li key={`${row.customerId}-reason-${index}`}>
                                {reason}
                              </li>
                            ))}
                        </ul>
                      ) : (
                        <span className="myn-admin-cell-sub">None</span>
                      )}

                      {row.topReturnReason ? (
                        <div className="myn-admin-cell-sub" style={{ marginTop: 4 }}>
                          Top: {row.topReturnReason}
                        </div>
                      ) : null}
                    </td>

                    <td style={{ minWidth: 260 }}>
                      <ul className="myn-admin-reason-list">
                        {row.riskSignals.slice(0, 3).map((signal, index) => (
                          <li key={`${row.customerId}-signal-${index}`}>
                            {signal}
                          </li>
                        ))}
                      </ul>

                      {row.riskSignals.length > 3 ? (
                        <div className="myn-admin-cell-sub" style={{ marginTop: 4 }}>
                          +{row.riskSignals.length - 3} more signal(s)
                        </div>
                      ) : null}

                      <div className="myn-admin-cell-sub" style={{ marginTop: 4 }}>
                        Last return:{" "}
                        {customerReturnAbuseService.formatDateTime(
                          row.lastReturnAt
                        )}
                      </div>
                    </td>

                    <td style={{ minWidth: 120 }}>
                      <div className="myn-admin-cell-main">
                        {row.riskScore}/100
                      </div>
                      <div
                        className="myn-admin-score-track"
                        role="progressbar"
                        aria-label={`Risk score ${row.riskScore}`}
                        aria-valuenow={row.riskScore}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        style={{ marginTop: 6 }}
                      >
                        <div
                          className={`myn-admin-bar-fill ${getScoreFillClass(
                            row.riskScore
                          )}`}
                          style={{ width: `${row.riskScore}%` }}
                        />
                      </div>
                    </td>

                    <td>
                      <span className={getRiskPillClass(row.riskLevel)}>
                        {row.riskLevel}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="myn-admin-panel-foot">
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

export default CustomerReturnAbuseTable;