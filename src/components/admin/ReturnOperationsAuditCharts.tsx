import type {
  ReturnAuditComplianceStatus,
  ReturnAuditSeverity,
  ReturnOperationsAuditSummary
} from "../../types/returnOperationsAudit";

type ReturnOperationsAuditChartsProps = {
  summary: ReturnOperationsAuditSummary;
};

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

const formatTimestamp = (dateString?: string): string => {
  if (!dateString) return "Not Available";
  const date = new Date(dateString);
  return Number.isNaN(date.getTime()) ? "Not Available" : date.toLocaleString();
};

const ReturnOperationsAuditCharts = ({
  summary
}: ReturnOperationsAuditChartsProps) => {
  const totalRecords = summary.totalAuditRecords || 1;

  const severityRows: Array<{
    label: ReturnAuditSeverity;
    count: number;
    fillClass: string;
  }> = [
    { label: "LOW", count: summary.lowSeverityEvents, fillClass: "is-teal" },
    {
      label: "MEDIUM",
      count: summary.mediumSeverityEvents,
      fillClass: "is-charcoal"
    },
    { label: "HIGH", count: summary.highSeverityEvents, fillClass: "is-amber" },
    {
      label: "CRITICAL",
      count: summary.criticalSeverityEvents,
      fillClass: "is-danger"
    }
  ];

  const complianceRows: Array<{
    label: ReturnAuditComplianceStatus;
    count: number;
    fillClass: string;
  }> = [
    {
      label: "COMPLIANT",
      count: summary.compliantEvents,
      fillClass: "is-teal"
    },
    {
      label: "REVIEW_REQUIRED",
      count: summary.reviewRequiredEvents,
      fillClass: "is-amber"
    },
    {
      label: "NON_COMPLIANT",
      count: summary.nonCompliantEvents,
      fillClass: "is-danger"
    }
  ];

  return (
    <section className="myn-admin-charts-split myn-return-audit-charts">
      <div className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <div>
            <h2 className="myn-admin-panel-title">Severity Distribution</h2>
            <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
              Operational audit events grouped by severity level.
            </p>
          </div>
        </div>

        <div className="myn-admin-risk-grid">
          {severityRows.map((row) => {
            const percentage = Math.round((row.count / totalRecords) * 100);

            return (
              <div className="myn-admin-risk-card" key={row.label}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 6
                  }}
                >
                  <span className={`myn-admin-pill ${getSeverityPillClass(row.label)}`}>
                    {row.label}
                  </span>
                  <span className="myn-admin-cell-sub">{percentage}%</span>
                </div>
                <strong className="myn-admin-risk-value">
                  {row.count.toLocaleString()}
                </strong>
                <span className="myn-admin-risk-sub">Events</span>
                <div
                  className="myn-admin-bar-track myn-admin-score-track"
                  role="progressbar"
                  aria-valuenow={percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className={`myn-admin-bar-fill ${row.fillClass}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <div>
            <h2 className="myn-admin-panel-title">Compliance Status</h2>
            <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
              Audit records grouped by compliance export status.
            </p>
          </div>
        </div>

        <div className="myn-admin-status-3-grid">
          {complianceRows.map((row) => {
            const percentage = Math.round((row.count / totalRecords) * 100);

            return (
              <div className="myn-admin-risk-card" key={row.label}>
                <span className={`myn-admin-pill ${getCompliancePillClass(row.label)}`}>
                  {row.label.replace(/_/g, " ")}
                </span>
                <strong className="myn-admin-risk-value">
                  {row.count.toLocaleString()}
                </strong>
                <span className="myn-admin-risk-sub">
                  Records ({percentage}%)
                </span>
                <div
                  className="myn-admin-bar-track myn-admin-score-track"
                  role="progressbar"
                  aria-valuenow={percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className={`myn-admin-bar-fill ${row.fillClass}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="myn-admin-panel-foot">
          <span>
            <i className="bi bi-clock-history" aria-hidden="true" /> Latest
            audit event:{" "}
            <strong>{formatTimestamp(summary.latestAuditAt)}</strong>
          </span>
        </div>
      </div>
    </section>
  );
};

export default ReturnOperationsAuditCharts;