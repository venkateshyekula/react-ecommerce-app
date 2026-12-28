import type {
  UnifiedAuditComplianceStatus,
  UnifiedAuditSeverity,
  UnifiedOperationsAuditSummary
} from "../../types/unifiedOperationsAudit";

type UnifiedOperationsAuditChartsProps = {
  summary?: UnifiedOperationsAuditSummary;
};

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

const formatLabel = (label: string): string =>
  label
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());

const formatDate = (dateStr?: string | null): string => {
  if (!dateStr) return "N/A";
  const date = new Date(dateStr);
  return Number.isNaN(date.getTime()) ? dateStr : date.toLocaleString();
};

const UnifiedOperationsAuditCharts = ({
  summary
}: UnifiedOperationsAuditChartsProps) => {
  if (!summary) {
    return null;
  }

  const severityCards: Array<{
    label: UnifiedAuditSeverity;
    count: number;
  }> = [
    { label: "LOW", count: summary.lowSeverityEvents ?? 0 },
    { label: "MEDIUM", count: summary.mediumSeverityEvents ?? 0 },
    { label: "HIGH", count: summary.highSeverityEvents ?? 0 },
    { label: "CRITICAL", count: summary.criticalSeverityEvents ?? 0 }
  ];

  const complianceCards: Array<{
    label: UnifiedAuditComplianceStatus;
    count: number;
  }> = [
    { label: "COMPLIANT", count: summary.compliantEvents ?? 0 },
    { label: "REVIEW_REQUIRED", count: summary.reviewRequiredEvents ?? 0 },
    { label: "NON_COMPLIANT", count: summary.nonCompliantEvents ?? 0 }
  ];

  return (
    <section className="myn-admin-charts-split myn-unified-audit-charts">
      <div className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <div>
            <h2 className="myn-admin-panel-title">Severity Distribution</h2>
            <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
              Unified operations audit events grouped by severity.
            </p>
          </div>
        </div>

        <div className="myn-admin-risk-grid">
          {severityCards.map((card) => (
            <div className="myn-admin-risk-card" key={card.label}>
              <span className={`myn-admin-pill ${getSeverityPillClass(card.label)}`}>
                {formatLabel(card.label)}
              </span>
              <strong className="myn-admin-risk-value">
                {card.count.toLocaleString()}
              </strong>
              <span className="myn-admin-risk-sub">Events</span>
            </div>
          ))}
        </div>
      </div>

      <div className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <div>
            <h2 className="myn-admin-panel-title">Compliance Status</h2>
            <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
              Unified audit records grouped by compliance review status.
            </p>
          </div>
        </div>

        <div className="myn-admin-status-3-grid">
          {complianceCards.map((card) => (
            <div className="myn-admin-risk-card" key={card.label}>
              <span className={`myn-admin-pill ${getCompliancePillClass(card.label)}`}>
                {formatLabel(card.label)}
              </span>
              <strong className="myn-admin-risk-value">
                {card.count.toLocaleString()}
              </strong>
              <span className="myn-admin-risk-sub">Records</span>
            </div>
          ))}
        </div>

        <div className="myn-admin-cell-sub" style={{ marginTop: 12 }}>
          Latest audit: {formatDate(summary.latestAuditAt)}
        </div>
      </div>
    </section>
  );
};

export default UnifiedOperationsAuditCharts;