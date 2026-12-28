import { useEffect, useMemo, useState } from "react";
import Pagination from "../common/Pagination";
import { returnOperationsAuditService } from "../../services/returnOperationsAuditService";
import type {
  ReturnAuditComplianceStatus,
  ReturnAuditSeverity,
  ReturnOperationsAuditRecord
} from "../../types/returnOperationsAudit";

type ReturnOperationsAuditTableProps = {
  records: ReturnOperationsAuditRecord[];
};

const pageSizeOptions = [5, 10, 20, 50];

const getSeverityPillClass = (severity: ReturnAuditSeverity): string => {
  if (severity === "CRITICAL") {
    return "is-danger";
  }

  if (severity === "HIGH") {
    return "is-warning";
  }

  if (severity === "MEDIUM") {
    return "is-info";
  }

  return "is-success";
};

const getCompliancePillClass = (
  status: ReturnAuditComplianceStatus
): string => {
  if (status === "NON_COMPLIANT") {
    return "is-danger";
  }

  if (status === "REVIEW_REQUIRED") {
    return "is-warning";
  }

  return "is-success";
};

const ReturnOperationsAuditTable = ({
  records
}: ReturnOperationsAuditTableProps) => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const totalPages = Math.max(Math.ceil(records.length / pageSize), 1);
  const safePage = Math.min(currentPage, totalPages);

  useEffect(() => {
    setCurrentPage(1);
  }, [records.length, pageSize]);

  const paginatedRecords = useMemo(() => {
    const startIndex = (safePage - 1) * pageSize;
    return records.slice(startIndex, startIndex + pageSize);
  }, [records, safePage, pageSize]);

  const startItem = records.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, records.length);

  return (
    <section className="myn-admin-panel">
      <div className="myn-admin-panel-head">
        <div>
          <h2 className="myn-admin-panel-title">Return Operations Audit Log</h2>
          <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
            Centralized audit trail across returns, refunds, proof verification,
            seller disputes, damaged inventory, and automation rule changes.
          </p>
        </div>
        <span className="myn-admin-pill is-muted">{records.length} records</span>
      </div>

      {records.length === 0 ? (
        <div className="myn-admin-empty-box">
          No audit records match the selected filters.
        </div>
      ) : (
        <>
          <div className="myn-admin-table-wrap">
            <table className="myn-admin-table">
              <thead>
                <tr>
                  <th scope="col">Audit</th>
                  <th scope="col">Source</th>
                  <th scope="col">Entity</th>
                  <th scope="col">Actor</th>
                  <th scope="col">Summary & Details</th>
                  <th scope="col">Severity</th>
                  <th scope="col">Compliance</th>
                  <th scope="col">Created</th>
                </tr>
              </thead>

              <tbody>
                {paginatedRecords.map((record) => (
                  <tr key={record.id}>
                    <td>
                      <div className="myn-admin-cell-main">{record.auditId}</div>
                      <div className="myn-admin-cell-sub">{record.id}</div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        {record.source.replace(/_/g, " ")}
                      </div>
                      <div className="myn-admin-cell-sub">
                        {record.action.replace(/_/g, " ")}
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        {record.entityType}
                      </div>
                      <div className="myn-admin-cell-sub">{record.entityId}</div>
                      {record.returnRequestId && (
                        <div className="myn-admin-cell-sub">
                          Return: {record.returnRequestId}
                        </div>
                      )}
                      {record.orderId && (
                        <div className="myn-admin-cell-sub">
                          Order: {record.orderId}
                        </div>
                      )}
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        {record.actorName}
                      </div>
                      <div className="myn-admin-cell-sub">
                        {record.actorRole}
                      </div>
                    </td>

                    <td style={{ minWidth: 260, maxWidth: 380 }}>
                      <div className="myn-admin-cell-main">{record.summary}</div>
                      <div className="myn-admin-cell-sub" style={{ marginTop: 4 }}>
                        {record.details}
                      </div>
                    </td>

                    <td>
                      <span
                        className={`myn-admin-pill ${getSeverityPillClass(
                          record.severity
                        )}`}
                      >
                        {record.severity}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`myn-admin-pill ${getCompliancePillClass(
                          record.complianceStatus
                        )}`}
                      >
                        {record.complianceStatus.replace(/_/g, " ")}
                      </span>
                    </td>

                    <td className="myn-admin-cell-sub">
                      {returnOperationsAuditService.formatDateTime(
                        record.createdAt
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="myn-admin-pagination-wrap">
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={records.length}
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

export default ReturnOperationsAuditTable;