import { useCallback, useEffect, useMemo, useState } from "react";
import AgentPerformanceCharts from "../../components/admin/AgentPerformanceCharts";
import AgentPerformanceSummaryCards from "../../components/admin/AgentPerformanceSummaryCards";
import AgentPerformanceTable from "../../components/admin/AgentPerformanceTable";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useToast } from "../../context/useToast";
import { agentPerformanceReportService } from "../../services/agentPerformanceReportService";
import type {
  AgentPerformanceReportData,
  AgentPerformanceRiskLevel,
  AgentPerformanceRow,
} from "../../types/agentPerformance";
import type { AgentType } from "../../types/agentAssignment";
import "../../styles/adminPortal.css";

type AgentTypeFilter = "ALL" | AgentType | "UNKNOWN";
type RiskFilter = "ALL" | AgentPerformanceRiskLevel;

const agentTypeOptions = [
  { value: "ALL", label: "All" },
  { value: "PICKUP_AGENT", label: "Pickup Agent" },
  { value: "DELIVERY_AGENT", label: "Delivery Agent" },
  { value: "LOGISTICS_AGENT", label: "Logistics Agent" },
  { value: "BOTH", label: "Both" },
];

const riskFilterOptions = [
  { value: "ALL", label: "All" },
  { value: "EXCELLENT", label: "Excellent" },
  { value: "GOOD", label: "Good" },
  { value: "AVERAGE", label: "Average" },
  { value: "POOR", label: "Poor" },
  { value: "CRITICAL", label: "Critical" },
];

const csvHeaders = [
  "Agent ID",
  "Agent Name",
  "Agent Type",
  "Phone",
  "City",
  "Total Tasks",
  "Pickup Tasks",
  "Delivery Tasks",
  "Completed Tasks",
  "Completed Pickups",
  "Completed Deliveries",
  "Attempted Tasks",
  "Failed Tasks",
  "Cancelled Tasks",
  "Avg Speed (Hours)",
  "Total Proofs",
  "Pending Proofs",
  "Verified Proofs",
  "Rejected Proofs",
  "Completion Rate",
  "Proof Verification Rate",
  "Failure Rate",
  "Performance Score",
  "Risk Level",
];

const escapeCsvValue = (value: string | number | undefined): string => {
  const safeValue = value ?? "";
  const stringValue = String(safeValue);

  if (
    stringValue.includes(",") ||
    stringValue.includes('"') ||
    stringValue.includes("\n")
  ) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
};

const buildCsv = (rows: AgentPerformanceRow[]): string => {
  const csvRows = rows.map((row) =>
    [
      row.agentId,
      row.agentName,
      row.agentType,
      row.agentPhone,
      row.city,
      row.totalTasks,
      row.pickupTasks,
      row.deliveryTasks,
      row.completedTasks,
      row.pickupCompleted,
      row.deliveriesCompleted,
      row.attemptedTasks,
      row.failedTasks,
      row.cancelledTasks,
      row.averageCompletionHours,
      row.totalProofs,
      row.pendingProofs,
      row.verifiedProofs,
      row.rejectedProofs,
      `${row.completionRate}%`,
      `${row.proofVerificationRate}%`,
      `${row.failureRate}%`,
      row.performanceScore,
      row.riskLevel,
    ]
      .map(escapeCsvValue)
      .join(","),
  );

  return [csvHeaders.map(escapeCsvValue).join(","), ...csvRows].join("\n");
};

const AdminAgentPerformanceReportPage = () => {
  const { showToast } = useToast();

  const [reportData, setReportData] =
    useState<AgentPerformanceReportData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchText, setSearchText] = useState<string>("");
  const [agentTypeFilter, setAgentTypeFilter] =
    useState<AgentTypeFilter>("ALL");
  const [riskFilter, setRiskFilter] = useState<RiskFilter>("ALL");

  const loadDashboard = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);

      const data = await agentPerformanceReportService.getReportData();

      setReportData(data);
    } catch {
      showToast(
        "Agent performance report failed",
        "Unable to load agent performance report.",
        "danger",
      );
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const filteredRows = useMemo(() => {
    const rows = reportData?.agents ?? [];
    const normalizedSearch = searchText.trim().toLowerCase();

    return rows.filter((row) => {
      const searchableText = [
        row.agentId,
        row.agentName,
        row.agentPhone ?? "",
        row.agentType,
        row.city ?? "",
        row.riskLevel,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      const matchesType =
        agentTypeFilter === "ALL" || row.agentType === agentTypeFilter;

      const matchesRisk = riskFilter === "ALL" || row.riskLevel === riskFilter;

      return matchesSearch && matchesType && matchesRisk;
    });
  }, [reportData, searchText, agentTypeFilter, riskFilter]);

  const handleExportCsv = (): void => {
    if (filteredRows.length === 0) {
      showToast(
        "No data to export",
        "There are no filtered agent performance records to export.",
        "warning",
      );
      return;
    }

    const csvContent = buildCsv(filteredRows);
    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const dateKey = new Date().toISOString().slice(0, 10);

    link.href = url;
    link.download = `agent-performance-report-${dateKey}.csv`;
    link.click();

    URL.revokeObjectURL(url);

    showToast(
      "CSV exported",
      `${filteredRows.length} agent performance records exported.`,
      "success",
    );
  };

  if (isLoading) {
    return (
      <div className="myn-admin-page">
        <Loader message="Loading agent performance report..." />
      </div>
    );
  }

  if (!reportData) {
    return (
      <div className="myn-admin-page">
        <EmptyState
          title="Performance report unavailable"
          message="Agent performance report data could not be loaded."
          iconClassName="bi bi-bar-chart-line"
        />
      </div>
    );
  }

  return (
    <div className="myn-admin-page">
      <div className="myn-admin-page-head">
        <div>
          <h1 className="myn-admin-page-title">Agent Performance Report</h1>
          <p className="myn-admin-page-sub">
            Track pickup and delivery agent completion rate, turnaround time,
            failed attempts, proof verification, and performance score.
          </p>
        </div>

        <button
          type="button"
          className="myn-admin-btn myn-admin-btn-outline"
          onClick={() => void loadDashboard()}
        >
          <i className="bi bi-arrow-clockwise" aria-hidden="true" />
          Refresh
        </button>
      </div>

      <AgentPerformanceSummaryCards summary={reportData.summary} />

      <AgentPerformanceCharts rows={filteredRows} />

      <div className="myn-admin-panel">
        <div className="myn-admin-filter-grid">
          <div>
            <label className="myn-admin-label" htmlFor="perfSearch">
              Search
            </label>
            <input
              id="perfSearch"
              className="myn-admin-input"
              value={searchText}
              placeholder="Search agent name, ID, phone, city..."
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>

          <div>
            <label className="myn-admin-label" htmlFor="perfAgentType">
              Agent Type
            </label>
            <ResponsiveDropdown
              id="perfAgentType"
              value={agentTypeFilter}
              options={agentTypeOptions}
              onChange={(value) => setAgentTypeFilter(value as AgentTypeFilter)}
            />
          </div>

          <div>
            <label className="myn-admin-label" htmlFor="perfRiskLevel">
              Risk Level
            </label>
            <ResponsiveDropdown
              id="perfRiskLevel"
              value={riskFilter}
              options={riskFilterOptions}
              onChange={(value) => setRiskFilter(value as RiskFilter)}
            />
          </div>

          <button
            type="button"
            className="myn-admin-btn myn-admin-btn-secondary"
            disabled={
              !searchText && agentTypeFilter === "ALL" && riskFilter === "ALL"
            }
            onClick={() => {
              setSearchText("");
              setAgentTypeFilter("ALL");
              setRiskFilter("ALL");
            }}
            title="Clear Filters"
          >
            <i className="bi bi-x-circle" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      <AgentPerformanceTable
        rows={filteredRows}
        onExportCsv={handleExportCsv}
      />
    </div>
  );
};

export default AdminAgentPerformanceReportPage;