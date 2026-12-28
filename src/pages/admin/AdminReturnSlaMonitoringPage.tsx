import { useCallback, useEffect, useMemo, useState } from "react";
import ReturnSlaMonitoringCharts from "../../components/admin/ReturnSlaMonitoringCharts";
import ReturnSlaMonitoringTable from "../../components/admin/ReturnSlaMonitoringTable";
import ReturnSlaSummaryCards from "../../components/admin/ReturnSlaSummaryCards";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useToast } from "../../context/useToast";
import { returnSlaMonitoringService } from "../../services/returnSlaMonitoringService";
import type {
  ReturnSlaEscalationAction,
  ReturnSlaMonitoringDashboardData,
  ReturnSlaMonitoringRow,
  ReturnSlaRiskLevel,
  ReturnSlaStage,
  ReturnSlaStatus
} from "../../types/returnSlaMonitoring";

type StageFilter = "ALL" | ReturnSlaStage;
type StatusFilter = "ALL" | ReturnSlaStatus;
type RiskFilter = "ALL" | ReturnSlaRiskLevel;

const stageOptions: ReturnSlaStage[] = [
  "RETURN_REQUEST",
  "PICKUP",
  "QC",
  "REFUND",
  "SELLER_DISPUTE",
  "SUPPORT_ESCALATION"
];

const statusOptions: ReturnSlaStatus[] = [
  "WITHIN_SLA",
  "WARNING",
  "BREACHED",
  "ESCALATED",
  "COMPLETED"
];

const riskOptions: ReturnSlaRiskLevel[] = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

const formatLabel = (value: string): string => {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const stageDropdownOptions = [
  { value: "ALL", label: "All Stages" },
  ...stageOptions.map((stage) => ({
    value: stage,
    label: formatLabel(stage)
  }))
];

const statusDropdownOptions = [
  { value: "ALL", label: "All Statuses" },
  ...statusOptions.map((status) => ({
    value: status,
    label: formatLabel(status)
  }))
];

const riskDropdownOptions = [
  { value: "ALL", label: "All Risk" },
  ...riskOptions.map((risk) => ({
    value: risk,
    label: formatLabel(risk)
  }))
];

const AdminReturnSlaMonitoringPage = () => {
  const { showToast } = useToast();

  const [dashboardData, setDashboardData] =
    useState<ReturnSlaMonitoringDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const [searchText, setSearchText] = useState<string>("");
  const [stageFilter, setStageFilter] = useState<StageFilter>("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [riskFilter, setRiskFilter] = useState<RiskFilter>("ALL");

  const loadDashboard = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      const data = await returnSlaMonitoringService.getDashboardData();
      setDashboardData(data);
    } catch {
      showToast(
        "SLA dashboard failed",
        "Unable to load return SLA monitoring dashboard.",
        "danger"
      );
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const filteredRows = useMemo(() => {
    const rows = dashboardData?.rows ?? [];
    const normalizedSearch = searchText.trim().toLowerCase();

    return rows.filter((row) => {
      if (stageFilter !== "ALL" && row.stage !== stageFilter) {
        return false;
      }

      if (statusFilter !== "ALL" && row.status !== statusFilter) {
        return false;
      }

      if (riskFilter !== "ALL" && row.riskLevel !== riskFilter) {
        return false;
      }

      if (!normalizedSearch) {
        return true;
      }

      const searchableText = [
        row.returnRequestId,
        row.orderId ?? "",
        row.customerId ?? "",
        row.customerName ?? "",
        row.customerEmail ?? "",
        row.sellerId ?? "",
        row.sellerName ?? "",
        row.stage,
        row.stageLabel,
        row.status,
        row.riskLevel,
        row.escalationStatus ?? "",
        row.assignedTeam ?? "",
        ...row.slaReasons,
        ...row.recommendedActions
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedSearch);
    });
  }, [dashboardData, searchText, stageFilter, statusFilter, riskFilter]);

  const handleEscalation = async (
    row: ReturnSlaMonitoringRow,
    action: ReturnSlaEscalationAction
  ): Promise<void> => {
    try {
      setIsSaving(true);

      await returnSlaMonitoringService.createEscalation({
        row,
        action,
        reason: `${formatLabel(action)} for ${row.stageLabel}.`
      });

      await loadDashboard();

      showToast(
        "SLA escalation updated",
        `${row.returnRequestId} escalation action completed.`,
        "success"
      );
    } catch {
      showToast(
        "Escalation failed",
        "Unable to create SLA escalation.",
        "danger"
      );
    } finally {
      setIsSaving(false);
    }
  };

  const isFilterActive =
    Boolean(searchText.trim()) ||
    stageFilter !== "ALL" ||
    statusFilter !== "ALL" ||
    riskFilter !== "ALL";

  if (isLoading) {
    return (
      <main className="myn-admin-page">
        <div className="myn-admin-panel myn-admin-empty-panel">
          <Loader message="Loading return SLA monitoring dashboard..." />
        </div>
      </main>
    );
  }

  if (!dashboardData) {
    return (
      <main className="myn-admin-page">
        <div className="myn-admin-panel myn-admin-empty-panel">
          <EmptyState
            title="Return SLA monitoring unavailable"
            message="Return SLA monitoring dashboard could not be loaded."
            iconClassName="bi bi-clock-history"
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
            Return SLA Monitoring + Escalation Workflow
          </h1>
          <p className="myn-admin-page-sub">
            Track SLA status across return request review, pickup, QC, refund,
            seller dispute review, and support escalation workflows.
          </p>
        </div>

        <button
          type="button"
          className="myn-admin-btn myn-admin-btn-outline"
          disabled={isLoading || isSaving}
          onClick={() => void loadDashboard()}
        >
          <i
            className={`bi bi-arrow-clockwise ${isLoading ? "myn-admin-spin" : ""}`}
            aria-hidden="true"
          />
          Refresh
        </button>
      </header>

      <ReturnSlaSummaryCards summary={dashboardData.summary} />

      <ReturnSlaMonitoringCharts summary={dashboardData.summary} />

      <section className="myn-admin-panel">
        <div className="myn-admin-filter-5-grid">
          <div>
            <label htmlFor="slaSearchInput" className="myn-admin-label">
              Search
            </label>
            <input
              id="slaSearchInput"
              type="text"
              className="myn-admin-input"
              value={searchText}
              placeholder="Search return, customer, seller, SLA reason..."
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>

          <div>
            <label className="myn-admin-label">Stage</label>
            <ResponsiveDropdown
              value={stageFilter}
              options={stageDropdownOptions}
              placeholder="All Stages"
              ariaLabel="Filter by return stage"
              onChange={(value) => setStageFilter(value as StageFilter)}
            />
          </div>

          <div>
            <label className="myn-admin-label">Status</label>
            <ResponsiveDropdown
              value={statusFilter}
              options={statusDropdownOptions}
              placeholder="All Statuses"
              ariaLabel="Filter by SLA status"
              onChange={(value) => setStatusFilter(value as StatusFilter)}
            />
          </div>

          <div>
            <label className="myn-admin-label">Risk</label>
            <ResponsiveDropdown
              value={riskFilter}
              options={riskDropdownOptions}
              placeholder="All Risk"
              ariaLabel="Filter by risk level"
              onChange={(value) => setRiskFilter(value as RiskFilter)}
            />
          </div>

          <div style={{ display: "flex", alignItems: "flex-end" }}>
            <button
              type="button"
              className="myn-admin-btn myn-admin-btn-secondary"
              style={{ width: "100%", justifyContent: "center" }}
              disabled={!isFilterActive}
              onClick={() => {
                setSearchText("");
                setStageFilter("ALL");
                setStatusFilter("ALL");
                setRiskFilter("ALL");
              }}
            >
              <i className="bi bi-x-circle" aria-hidden="true" />
              Clear
            </button>
          </div>
        </div>
      </section>

      <ReturnSlaMonitoringTable
        rows={filteredRows}
        onEscalate={(row, action) => void handleEscalation(row, action)}
      />
    </main>
  );
};

export default AdminReturnSlaMonitoringPage;