import { useMemo, useState } from "react";
import Pagination from "../common/Pagination";
import { unifiedOperationsAuditService } from "../../services/unifiedOperationsAuditService";
import type {
  UnifiedAuditComplianceStatus,
  UnifiedAuditSeverity,
  UnifiedOperationsAuditRecord
} from "../../types/unifiedOperationsAudit";

type UnifiedOperationsAuditTableProps = {
  records?: UnifiedOperationsAuditRecord[];
};

const pageSizeOptions = [5, 10, 20, 50];

const getSeverityPillClass = (severity: UnifiedAuditSeverity): string => {
  switch (severity) {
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

const getCompliancePillClass = (
  status: UnifiedAuditComplianceStatus
): string => {
  switch (status) {
    case "NON_COMPLIANT":
      return "is-danger";
    case "REVIEW_REQUIRED":
      return "is-warning";
    case "COMPLIANT":
    default:
      return "is-success";
  }
};

const formatEnumLabel = (str?: string): string => {
  if (!str) return "";
  return str
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const UnifiedOperationsAuditTable = ({
  records = []
}: UnifiedOperationsAuditTableProps) => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const totalPages = Math.max(Math.ceil(records.length / pageSize), 1);

  const safePage = Math.min(currentPage, totalPages);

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
          <h2 className="myn-admin-panel-title">Unified Operations Audit Log</h2>
          <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
            Centralized audit trail across return, logistics, SLA, agent,
            support, seller payout, automation, and export operations.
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
                  <th scope="col">Summary</th>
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
                        {formatEnumLabel(record.source)}
                      </div>
                      <div className="myn-admin-cell-sub">
                        {formatEnumLabel(record.action)}
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        {record.entityType}
                      </div>
                      <div className="myn-admin-cell-sub">{record.entityId}</div>

                      {record.returnRequestId ? (
                        <div className="myn-admin-cell-sub">
                          Return: {record.returnRequestId}
                        </div>
                      ) : null}

                      {record.orderId ? (
                        <div className="myn-admin-cell-sub">
                          Order: {record.orderId}
                        </div>
                      ) : null}
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        {record.actorName}
                      </div>
                      <div className="myn-admin-cell-sub">
                        {record.actorRole}
                      </div>
                    </td>

                    <td style={{ minWidth: 260 }}>
                      <div className="myn-admin-cell-main">{record.summary}</div>
                      {record.details ? (
                        <div className="myn-admin-cell-sub" style={{ marginTop: 4 }}>
                          {record.details}
                        </div>
                      ) : null}
                    </td>

                    <td>
                      <span
                        className={`myn-admin-pill ${getSeverityPillClass(
                          record.severity
                        )}`}
                      >
                        {formatEnumLabel(record.severity)}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`myn-admin-pill ${getCompliancePillClass(
                          record.complianceStatus
                        )}`}
                      >
                        {formatEnumLabel(record.complianceStatus)}
                      </span>
                    </td>

                    <td className="myn-admin-cell-sub">
                      {unifiedOperationsAuditService.formatDateTime(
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

export default UnifiedOperationsAuditTable;