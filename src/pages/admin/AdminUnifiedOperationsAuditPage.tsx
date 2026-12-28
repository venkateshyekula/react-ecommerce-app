import { useCallback, useEffect, useMemo, useState } from "react";
import UnifiedOperationsAuditCharts from "../../components/admin/UnifiedOperationsAuditCharts";
import UnifiedOperationsAuditSummaryCards from "../../components/admin/UnifiedOperationsAuditSummaryCards";
import UnifiedOperationsAuditTable from "../../components/admin/UnifiedOperationsAuditTable";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useToast } from "../../context/useToast";
import { unifiedOperationsAuditService } from "../../services/unifiedOperationsAuditService";
import type {
  UnifiedAuditAction,
  UnifiedAuditComplianceStatus,
  UnifiedAuditSeverity,
  UnifiedAuditSource,
  UnifiedOperationsAuditDashboardData
} from "../../types/unifiedOperationsAudit";

type SourceFilter = "ALL" | UnifiedAuditSource;
type ActionFilter = "ALL" | UnifiedAuditAction;
type SeverityFilter = "ALL" | UnifiedAuditSeverity;
type ComplianceFilter = "ALL" | UnifiedAuditComplianceStatus;

const sourceOptions: UnifiedAuditSource[] = [
  "RETURN_REQUEST",
  "REFUND",
  "PICKUP_PROOF",
  "DELIVERY_PROOF",
  "RETURN_AUTOMATION_RULE",
  "RETURN_LOGISTICS_RULE",
  "RETURN_SLA_ESCALATION",
  "AGENT_ESCALATION",
  "SELLER_PAYOUT_ADJUSTMENT",
  "SUPPORT_ESCALATION",
  "SYSTEM_EXPORT"
];

const severityOptions: UnifiedAuditSeverity[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL"
];

const complianceOptions: UnifiedAuditComplianceStatus[] = [
  "COMPLIANT",
  "REVIEW_REQUIRED",
  "NON_COMPLIANT"
];

const formatLabel = (value: string): string => {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const AdminUnifiedOperationsAuditPage = () => {
  const { showToast } = useToast();

  const [dashboardData, setDashboardData] =
    useState<UnifiedOperationsAuditDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const [searchText, setSearchText] = useState<string>("");
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("ALL");
  const [actionFilter, setActionFilter] = useState<ActionFilter>("ALL");
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>("ALL");
  const [complianceFilter, setComplianceFilter] =
    useState<ComplianceFilter>("ALL");

  const loadDashboard = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);

      const data = await unifiedOperationsAuditService.getDashboardData();

      setDashboardData(data);
    } catch {
      showToast(
        "Unified audit failed",
        "Unable to load unified operations audit log.",
        "danger"
      );
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const actionOptions = useMemo(() => {
    const records = dashboardData?.records ?? [];
    return Array.from(new Set(records.map((record) => record.action))).sort();
  }, [dashboardData]);

  const sourceDropdownOptions = useMemo(
    () => [
      { value: "ALL", label: "All Sources" },
      ...sourceOptions.map((source) => ({
        value: source,
        label: formatLabel(source)
      }))
    ],
    []
  );

  const actionDropdownOptions = useMemo(
    () => [
      { value: "ALL", label: "All Actions" },
      ...actionOptions.map((action) => ({
        value: action,
        label: formatLabel(action)
      }))
    ],
    [actionOptions]
  );

  const severityDropdownOptions = useMemo(
    () => [
      { value: "ALL", label: "All Severity" },
      ...severityOptions.map((severity) => ({
        value: severity,
        label: formatLabel(severity)
      }))
    ],
    []
  );

  const complianceDropdownOptions = useMemo(
    () => [
      { value: "ALL", label: "All Compliance" },
      ...complianceOptions.map((status) => ({
        value: status,
        label: formatLabel(status)
      }))
    ],
    []
  );

  const filteredRecords = useMemo(() => {
    const records = dashboardData?.records ?? [];
    const normalizedSearch = searchText.trim().toLowerCase();

    return records.filter((record) => {
      const searchableText = [
        record.auditId,
        record.source,
        record.action,
        record.entityId,
        record.entityType,
        record.returnRequestId ?? "",
        record.orderId ?? "",
        record.customerName ?? "",
        record.customerEmail ?? "",
        record.sellerName ?? "",
        record.agentName ?? "",
        record.ruleName ?? "",
        record.actorName,
        record.actorRole,
        record.summary,
        record.details ?? "",
        record.severity,
        record.complianceStatus
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      const matchesSource =
        sourceFilter === "ALL" || record.source === sourceFilter;

      const matchesAction =
        actionFilter === "ALL" || record.action === actionFilter;

      const matchesSeverity =
        severityFilter === "ALL" || record.severity === severityFilter;

      const matchesCompliance =
        complianceFilter === "ALL" ||
        record.complianceStatus === complianceFilter;

      return (
        matchesSearch &&
        matchesSource &&
        matchesAction &&
        matchesSeverity &&
        matchesCompliance
      );
    });
  }, [
    dashboardData,
    searchText,
    sourceFilter,
    actionFilter,
    severityFilter,
    complianceFilter
  ]);

  const handleExportCsv = async (): Promise<void> => {
    try {
      setIsExporting(true);

      await unifiedOperationsAuditService.exportCsv(filteredRecords);

      showToast(
        "CSV export generated",
        `${filteredRecords.length} unified audit records exported.`,
        "success"
      );
    } catch {
      showToast(
        "Export failed",
        "Unable to export unified CSV audit log.",
        "danger"
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportJson = async (): Promise<void> => {
    try {
      setIsExporting(true);

      await unifiedOperationsAuditService.exportJson(filteredRecords);

      showToast(
        "JSON export generated",
        `${filteredRecords.length} unified audit records exported.`,
        "success"
      );
    } catch {
      showToast(
        "Export failed",
        "Unable to export unified JSON audit log.",
        "danger"
      );
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) {
    return (
      <main className="myn-admin-page">
        <div className="myn-admin-panel myn-admin-empty-panel">
          <Loader message="Loading unified operations audit log..." />
        </div>
      </main>
    );
  }

  if (!dashboardData) {
    return (
      <main className="myn-admin-page">
        <div className="myn-admin-panel myn-admin-empty-panel">
          <EmptyState
            title="Unified audit unavailable"
            message="Unified operations audit dashboard could not be loaded."
            iconClassName="bi bi-journal-text"
          />
          <div style={{ marginTop: 16 }}>
            <button
              type="button"
              className="myn-admin-btn myn-admin-btn-primary"
              onClick={() => void loadDashboard()}
            >
              <i className="bi bi-arrow-clockwise" aria-hidden="true" />
              Retry Loading
            </button>
          </div>
        </div>
      </main>
    );
  }

  const hasActiveFilters =
    searchText !== "" ||
    sourceFilter !== "ALL" ||
    actionFilter !== "ALL" ||
    severityFilter !== "ALL" ||
    complianceFilter !== "ALL";

  return (
    <main className="myn-admin-page">
      <header className="myn-admin-page-head">
        <div>
          <h1 className="myn-admin-page-title">
            Unified Operations Audit Log + Compliance Export
          </h1>
          <p className="myn-admin-page-sub">
            Review and export a unified audit trail across returns, logistics,
            SLA, agent escalation, support, seller payout, automation, and
            compliance operations.
          </p>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <button
            type="button"
            className="myn-admin-btn myn-admin-btn-outline"
            onClick={() => void loadDashboard()}
            disabled={isExporting}
          >
            <i className="bi bi-arrow-clockwise" aria-hidden="true" />
            Refresh
          </button>

          <button
            type="button"
            className="myn-admin-btn myn-admin-btn-teal"
            disabled={isExporting || filteredRecords.length === 0}
            onClick={() => void handleExportCsv()}
          >
            <i
              className={`bi ${
                isExporting
                  ? "bi-arrow-repeat myn-admin-spin"
                  : "bi-filetype-csv"
              }`}
              aria-hidden="true"
            />
            Export CSV
          </button>

          <button
            type="button"
            className="myn-admin-btn myn-admin-btn-primary"
            disabled={isExporting || filteredRecords.length === 0}
            onClick={() => void handleExportJson()}
          >
            <i
              className={`bi ${
                isExporting
                  ? "bi-arrow-repeat myn-admin-spin"
                  : "bi-filetype-json"
              }`}
              aria-hidden="true"
            />
            Export JSON
          </button>
        </div>
      </header>

      <UnifiedOperationsAuditSummaryCards summary={dashboardData.summary} />

      <UnifiedOperationsAuditCharts summary={dashboardData.summary} />

      <section className="myn-admin-panel">
        <div className="myn-admin-filter-5-grid">
          <div>
            <label htmlFor="auditSearchInput" className="myn-admin-label">
              Search
            </label>
            <input
              id="auditSearchInput"
              type="text"
              className="myn-admin-input"
              value={searchText}
              placeholder="Search audit, return, order, seller, agent, rule..."
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>

          <div>
            <label className="myn-admin-label">Source</label>
            <ResponsiveDropdown
              value={sourceFilter}
              options={sourceDropdownOptions}
              placeholder="All Sources"
              ariaLabel="Filter by audit source"
              onChange={(value) => setSourceFilter(value as SourceFilter)}
            />
          </div>

          <div>
            <label className="myn-admin-label">Action</label>
            <ResponsiveDropdown
              value={actionFilter}
              options={actionDropdownOptions}
              placeholder="All Actions"
              ariaLabel="Filter by audit action"
              onChange={(value) => setActionFilter(value as ActionFilter)}
            />
          </div>

          <div>
            <label className="myn-admin-label">Severity</label>
            <ResponsiveDropdown
              value={severityFilter}
              options={severityDropdownOptions}
              placeholder="All Severity"
              ariaLabel="Filter by severity"
              onChange={(value) => setSeverityFilter(value as SeverityFilter)}
            />
          </div>

          <div>
            <label className="myn-admin-label">Compliance</label>
            <ResponsiveDropdown
              value={complianceFilter}
              options={complianceDropdownOptions}
              placeholder="All Compliance"
              ariaLabel="Filter by compliance status"
              onChange={(value) =>
                setComplianceFilter(value as ComplianceFilter)
              }
            />
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
          <button
            type="button"
            className="myn-admin-btn myn-admin-btn-secondary"
            disabled={!hasActiveFilters}
            onClick={() => {
              setSearchText("");
              setSourceFilter("ALL");
              setActionFilter("ALL");
              setSeverityFilter("ALL");
              setComplianceFilter("ALL");
            }}
          >
            <i className="bi bi-x-circle" aria-hidden="true" />
            Clear Filters
          </button>
        </div>
      </section>

      <UnifiedOperationsAuditTable records={filteredRecords} />
    </main>
  );
};

export default AdminUnifiedOperationsAuditPage;