import { useEffect, useMemo, useState } from "react";
import Pagination from "../common/Pagination";
import { sellerPayoutSettlementService } from "../../services/sellerPayoutSettlementService";
import type {
  SellerPayoutRiskLevel,
  SellerPayoutSettlementAction,
  SellerPayoutSettlementRow,
  SellerPayoutSettlementStatus
} from "../../types/sellerPayoutSettlement";

type SellerPayoutSettlementTableProps = {
  rows: SellerPayoutSettlementRow[];
  onSettlementAction: (
    row: SellerPayoutSettlementRow,
    action: SellerPayoutSettlementAction
  ) => void;
};

const pageSizeOptions = [5, 10, 20, 50];

const getRiskPillClass = (riskLevel: SellerPayoutRiskLevel): string => {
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

const getStatusPillClass = (status: SellerPayoutSettlementStatus): string => {
  if (status === "ON_HOLD" || status === "REJECTED") {
    return "is-danger";
  }

  if (status === "PENDING") {
    return "is-warning";
  }

  if (status === "UNDER_REVIEW") {
    return "is-info";
  }

  if (status === "SETTLED") {
    return "is-success";
  }

  return "is-info";
};

const SellerPayoutSettlementTable = ({
  rows,
  onSettlementAction
}: SellerPayoutSettlementTableProps) => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const totalPages = Math.max(Math.ceil(rows.length / pageSize), 1);

  useEffect(() => {
    setCurrentPage(1);
  }, [rows.length, pageSize]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedRows = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return rows.slice(startIndex, startIndex + pageSize);
  }, [rows, currentPage, pageSize]);

  const startItem = rows.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, rows.length);

  return (
    <section className="myn-admin-panel">
      <div className="myn-admin-panel-head">
        <div>
          <h2 className="myn-admin-panel-title">
            Seller Payout Adjustment + Liability Settlement
          </h2>
          <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
            Manage seller liability deductions, payout holds, settlement approvals,
            and final payable amounts.
          </p>
        </div>
        <span className="myn-admin-pill is-muted">{rows.length} sellers</span>
      </div>

      {rows.length === 0 ? (
        <div className="myn-admin-empty-box">
          No seller payout settlement records match the selected filters.
        </div>
      ) : (
        <>
          <div className="myn-admin-table-wrap">
            <table className="myn-admin-table">
              <thead>
                <tr>
                  <th>Seller</th>
                  <th>Returns / Disputes</th>
                  <th>Liability</th>
                  <th>Payout Calculation</th>
                  <th>Reasons</th>
                  <th>Risk</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Settlement Actions</th>
                </tr>
              </thead>

              <tbody>
                {paginatedRows.map((row) => (
                  <tr key={row.sellerId}>
                    <td>
                      <div className="myn-admin-cell-main">{row.sellerName}</div>
                      <div className="myn-admin-cell-sub">{row.sellerId}</div>
                      {row.storeName && (
                        <div className="myn-admin-cell-sub">{row.storeName}</div>
                      )}
                      {row.sellerEmail && (
                        <div className="myn-admin-cell-sub">{row.sellerEmail}</div>
                      )}
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        Returns: {row.totalReturns}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Completed: {row.completedReturns} · Active:{" "}
                        {row.activeReturns}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Disputes: {row.disputesRaised} · Approved:{" "}
                        {row.disputesApproved}
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        Refund:{" "}
                        {sellerPayoutSettlementService.formatCurrency(
                          row.totalRefundAmount
                        )}
                      </div>
                      <div className="myn-admin-cell-sub myn-admin-money-neg">
                        Liability:{" "}
                        {sellerPayoutSettlementService.formatCurrency(
                          row.sellerLiabilityAmount
                        )}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Damage:{" "}
                        {sellerPayoutSettlementService.formatCurrency(
                          row.damagedInventoryValue
                        )}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Liability rate: {row.liabilityRate}%
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        Base:{" "}
                        {sellerPayoutSettlementService.formatCurrency(
                          row.payoutBaseAmount
                        )}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Hold:{" "}
                        {sellerPayoutSettlementService.formatCurrency(
                          row.payoutHoldAmount
                        )}
                      </div>
                      <div className="myn-admin-cell-sub myn-admin-money-neg">
                        Deduction:{" "}
                        {sellerPayoutSettlementService.formatCurrency(
                          row.payoutDeductionAmount
                        )}
                      </div>
                      <div className="myn-admin-cell-main myn-admin-money-pos" style={{ marginTop: 2 }}>
                        Final:{" "}
                        {sellerPayoutSettlementService.formatCurrency(
                          row.finalPayableAmount
                        )}
                      </div>
                    </td>

                    <td style={{ minWidth: 240 }}>
                      <ul className="myn-admin-reason-list">
                        {row.settlementReasons.slice(0, 3).map((reason, index) => (
                          <li key={`${reason}-${index}`}>{reason}</li>
                        ))}
                      </ul>
                      <div className="myn-admin-cell-sub" style={{ marginTop: 4 }}>
                        Last return:{" "}
                        {sellerPayoutSettlementService.formatDateTime(
                          row.lastReturnAt
                        )}
                      </div>
                    </td>

                    <td>
                      <span
                        className={`myn-admin-pill ${getRiskPillClass(row.riskLevel)}`}
                      >
                        {row.riskLevel}
                      </span>
                      <div className="myn-admin-cell-sub" style={{ marginTop: 4 }}>
                        Score {row.riskScore}/100
                      </div>
                    </td>

                    <td>
                      <span
                        className={`myn-admin-pill ${getStatusPillClass(
                          row.settlementStatus
                        )}`}
                      >
                        {row.settlementStatus.replace(/_/g, " ")}
                      </span>
                      <div className="myn-admin-cell-sub" style={{ marginTop: 4 }}>
                        {row.adjustmentType.replace(/_/g, " ")}
                      </div>
                    </td>

                    <td style={{ minWidth: 160 }}>
                      <div className="myn-admin-action-stack">
                        <button
                          type="button"
                          className="myn-admin-action-btn is-amber"
                          onClick={() =>
                            onSettlementAction(row, "HOLD_PAYOUT")
                          }
                        >
                          Hold
                        </button>

                        <button
                          type="button"
                          className="myn-admin-action-btn is-pink"
                          onClick={() =>
                            onSettlementAction(row, "APPROVE_SETTLEMENT")
                          }
                        >
                          Approve
                        </button>

                        <button
                          type="button"
                          className="myn-admin-action-btn is-teal"
                          onClick={() =>
                            onSettlementAction(row, "MARK_SETTLED")
                          }
                        >
                          Settle
                        </button>

                        <button
                          type="button"
                          className="myn-admin-action-btn is-muted"
                          onClick={() =>
                            onSettlementAction(row, "SEND_TO_REVIEW")
                          }
                        >
                          Review
                        </button>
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
    </section>
  );
};

export default SellerPayoutSettlementTable;