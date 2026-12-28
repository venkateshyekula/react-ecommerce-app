import { useCallback, useEffect, useMemo, useState } from "react";
import ReturnOperationsAuditCharts from "../../components/admin/ReturnOperationsAuditCharts";
import ReturnOperationsAuditSummaryCards from "../../components/admin/ReturnOperationsAuditSummaryCards";
import ReturnOperationsAuditTable from "../../components/admin/ReturnOperationsAuditTable";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useToast } from "../../context/useToast";
import { returnOperationsAuditService } from "../../services/returnOperationsAuditService";
import type {
  ReturnAuditAction,
  ReturnAuditComplianceStatus,
  ReturnAuditSeverity,
  ReturnAuditSource,
  ReturnOperationsAuditDashboardData
} from "../../types/returnOperationsAudit";

type SourceFilter = "ALL" | ReturnAuditSource;
type ActionFilter = "ALL" | ReturnAuditAction;
type SeverityFilter = "ALL" | ReturnAuditSeverity;
type ComplianceFilter = "ALL" | ReturnAuditComplianceStatus;

const sourceOptions: ReturnAuditSource[] = [
  "RETURN_REQUEST",
  "REFUND",
  "PICKUP_PROOF",
  "DELIVERY_PROOF",
  "SELLER_DISPUTE",
  "DAMAGED_INVENTORY",
  "AUTOMATION_RULE",
  "SYSTEM"
];

const severityOptions: ReturnAuditSeverity[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL"
];

const complianceOptions: ReturnAuditComplianceStatus[] = [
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

const sourceDropdownOptions = [
  { value: "ALL", label: "All Sources" },
  ...sourceOptions.map((source) => ({
    value: source,
    label: formatLabel(source)
  }))
];

const severityDropdownOptions = [
  { value: "ALL", label: "All Severity" },
  ...severityOptions.map((severity) => ({
    value: severity,
    label: formatLabel(severity)
  }))
];

const complianceDropdownOptions = [
  { value: "ALL", label: "All Compliance" },
  ...complianceOptions.map((status) => ({
    value: status,
    label: formatLabel(status)
  }))
];

const AdminReturnOperationsAuditPage = () => {
  const { showToast } = useToast();

  const [dashboardData, setDashboardData] =
    useState<ReturnOperationsAuditDashboardData | null>(null);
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
      const data = await returnOperationsAuditService.getDashboardData();
      setDashboardData(data);
    } catch {
      showToast(
        "Audit dashboard failed",
        "Unable to load return operations audit log.",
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
        record.ruleName ?? "",
        record.actorName,
        record.actorRole,
        record.summary,
        record.details,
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
      await returnOperationsAuditService.exportCsv(filteredRecords);

      showToast(
        "CSV export generated",
        `${filteredRecords.length} audit records exported.`,
        "success"
      );
    } catch {
      showToast("Export failed", "Unable to export CSV audit log.", "danger");
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportJson = async (): Promise<void> => {
    try {
      setIsExporting(true);
      await returnOperationsAuditService.exportJson(filteredRecords);

      showToast(
        "JSON export generated",
        `${filteredRecords.length} audit records exported.`,
        "success"
      );
    } catch {
      showToast("Export failed", "Unable to export JSON audit log.", "danger");
    } finally {
      setIsExporting(false);
    }
  };

  const isFilterActive =
    Boolean(searchText) ||
    sourceFilter !== "ALL" ||
    actionFilter !== "ALL" ||
    severityFilter !== "ALL" ||
    complianceFilter !== "ALL";

  const totalRecordCount = dashboardData?.records.length ?? 0;

  if (isLoading) {
    return (
      <main className="myn-admin-page">
        <div className="myn-admin-panel myn-admin-empty-panel">
          <Loader message="Loading return operations audit log..." />
        </div>
      </main>
    );
  }

  if (!dashboardData) {
    return (
      <main className="myn-admin-page">
        <div className="myn-admin-panel myn-admin-empty-panel">
          <EmptyState
            title="Audit dashboard unavailable"
            message="Return operations audit log could not be loaded."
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

  return (
    <main className="myn-admin-page">
      <header className="myn-admin-page-head">
        <div>
          <h1 className="myn-admin-page-title">
            Return Operations Audit Log + Compliance Export
          </h1>
          <p className="myn-admin-page-sub">
            Review return operation events, compliance status, audit severity,
            automation rule changes, and export filtered records for audit
            review.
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

      <ReturnOperationsAuditSummaryCards summary={dashboardData.summary} />

      <ReturnOperationsAuditCharts summary={dashboardData.summary} />

      <section className="myn-admin-panel">
        <div className="myn-admin-filter-5-grid">
          <div>
            <label htmlFor="returnAuditSearchInput" className="myn-admin-label">
              Search
            </label>
            <input
              id="returnAuditSearchInput"
              type="text"
              className="myn-admin-input"
              value={searchText}
              placeholder="Search audit ID, customer, seller, rule, actor..."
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

        <div className="myn-admin-panel-foot">
          <span>
            Showing <strong>{filteredRecords.length.toLocaleString()}</strong>{" "}
            of <strong>{totalRecordCount.toLocaleString()}</strong> total audit
            records
          </span>

          <button
            type="button"
            className="myn-admin-btn myn-admin-btn-secondary"
            disabled={!isFilterActive}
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

      <ReturnOperationsAuditTable records={filteredRecords} />
    </main>
  );
};

export default AdminReturnOperationsAuditPage;