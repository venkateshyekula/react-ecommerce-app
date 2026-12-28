import { useCallback, useEffect, useMemo, useState } from "react";
import AgentEscalationCharts from "../../components/admin/AgentEscalationCharts";
import AgentEscalationSummaryCards from "../../components/admin/AgentEscalationSummaryCards";
import AgentEscalationTable from "../../components/admin/AgentEscalationTable";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useToast } from "../../context/useToast";
import { agentEscalationReassignmentService } from "../../services/agentEscalationReassignmentService";
import type {
  AgentEscalationAction,
  AgentEscalationDashboardData,
  AgentEscalationRiskLevel,
  AgentEscalationSource,
  AgentEscalationStatus,
  AgentEscalationWorkflowRow,
} from "../../types/agentEscalationReassignment";
import "../../styles/adminPortal.css";

type SourceFilter = "ALL" | AgentEscalationSource;
type StatusFilter = "ALL" | AgentEscalationStatus;
type RiskFilter = "ALL" | AgentEscalationRiskLevel;

const formatLabel = (value: string): string => {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const sourceOptions: AgentEscalationSource[] = [
  "RETURN_PICKUP",
  "DELIVERY",
  "PROOF_VERIFICATION",
  "SLA_BREACH",
  "SUPPORT_ESCALATION",
  "MANUAL_ADMIN_REVIEW",
];

const statusOptions: AgentEscalationStatus[] = [
  "OPEN",
  "IN_PROGRESS",
  "REASSIGNED",
  "ESCALATED",
  "RESOLVED",
  "CANCELLED",
];

const riskOptions: AgentEscalationRiskLevel[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
];

const sourceDropdownOptions = [
  { value: "ALL", label: "All Sources" },
  ...sourceOptions.map((source) => ({
    value: source,
    label: formatLabel(source),
  })),
];

const statusDropdownOptions = [
  { value: "ALL", label: "All Statuses" },
  ...statusOptions.map((status) => ({
    value: status,
    label: formatLabel(status),
  })),
];

const riskDropdownOptions = [
  { value: "ALL", label: "All Risk Levels" },
  ...riskOptions.map((risk) => ({
    value: risk,
    label: formatLabel(risk),
  })),
];

const AdminAgentEscalationReassignmentPage = () => {
  const { showToast } = useToast();

  const [dashboardData, setDashboardData] =
    useState<AgentEscalationDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const [searchText, setSearchText] = useState<string>("");
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [riskFilter, setRiskFilter] = useState<RiskFilter>("ALL");

  const loadDashboard = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      const data =
        await agentEscalationReassignmentService.getDashboardData();
      setDashboardData(data);
    } catch {
      showToast(
        "Agent escalation failed",
        "Unable to load agent escalation dashboard.",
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
    const rows = dashboardData?.rows ?? [];
    const normalizedSearch = searchText.trim().toLowerCase();

    return rows.filter((row) => {
      const matchesSource =
        sourceFilter === "ALL" || row.source === sourceFilter;
      const matchesStatus =
        statusFilter === "ALL" || row.status === statusFilter;
      const matchesRisk = riskFilter === "ALL" || row.riskLevel === riskFilter;

      if (!matchesSource || !matchesStatus || !matchesRisk) {
        return false;
      }

      if (!normalizedSearch) {
        return true;
      }

      const searchableText = [
        row.escalationId,
        row.taskId,
        row.assignmentId,
        row.returnRequestId,
        row.orderId,
        row.currentAgentId,
        row.currentAgentName,
        row.suggestedAgentId,
        row.suggestedAgentName,
        row.customerName,
        row.customerPhone,
        row.city,
        row.pincode,
        row.issueTitle,
        row.issueDetails,
        row.source,
        row.status,
        row.riskLevel,
        row.reassignmentReasons?.join(" "),
        row.recommendedActions?.join(" "),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedSearch);
    });
  }, [dashboardData, searchText, sourceFilter, statusFilter, riskFilter]);

  const handleAction = async (
    row: AgentEscalationWorkflowRow,
    action: AgentEscalationAction,
    newAgentId?: string,
  ): Promise<void> => {
    if (isSaving) return;

    if (action === "REASSIGN_AGENT" && !newAgentId) {
      showToast(
        "Reassignment failed",
        "Please select an available agent before reassignment.",
        "warning",
      );
      return;
    }

    try {
      setIsSaving(true);

      await agentEscalationReassignmentService.createEscalationAction({
        row,
        action,
        newAgentId,
        reason: `${formatLabel(action)} completed for ${row.issueTitle}.`,
      });

      await loadDashboard();

      showToast(
        "Agent workflow updated",
        `${formatLabel(action)} completed successfully.`,
        "success",
      );
    } catch {
      showToast(
        "Agent workflow failed",
        "Unable to complete agent escalation action.",
        "danger",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const hasActiveFilters =
    Boolean(searchText) ||
    sourceFilter !== "ALL" ||
    statusFilter !== "ALL" ||
    riskFilter !== "ALL";

  if (isLoading) {
    return (
      <div className="myn-admin-page">
        <Loader message="Loading agent escalation workflow..." />
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="myn-admin-page">
        <EmptyState
          title="Agent escalation dashboard unavailable"
          message="Advanced agent escalation workflow could not be loaded."
          iconClassName="bi bi-diagram-3"
        />
      </div>
    );
  }

  const totalRowCount = dashboardData.rows?.length ?? 0;

  return (
    <div className="myn-admin-page">
      <div className="myn-admin-page-head">
        <div>
          <h1 className="myn-admin-page-title">
            Advanced Agent Escalation + Reassignment Workflow
          </h1>
          <p className="myn-admin-page-sub">
            Escalate delayed agent tasks, reassign unavailable or overloaded
            agents, resolve breached workflows, and monitor reassignment
            recommendations.
          </p>
        </div>

        <button
          type="button"
          className="myn-admin-btn myn-admin-btn-outline"
          disabled={isSaving || isLoading}
          onClick={() => void loadDashboard()}
        >
          {isSaving ? (
            <>
              <span className="myn-admin-spin" />
              Refreshing...
            </>
          ) : (
            <>
              <i className="bi bi-arrow-clockwise" aria-hidden="true" />
              Refresh Dashboard
            </>
          )}
        </button>
      </div>

      <AgentEscalationSummaryCards summary={dashboardData.summary} />

      <AgentEscalationCharts summary={dashboardData.summary} />

      <div className="myn-admin-panel">
        <div className="myn-admin-panel-head" style={{ marginBottom: 14 }}>
          <h2 className="myn-admin-panel-title">Filter Escalation Queue</h2>
          <span className="myn-admin-chip">
            Showing {filteredRows.length} of {totalRowCount} rows
          </span>
        </div>

        <div className="myn-admin-filter-5-grid">
          <div>
            <label htmlFor="filter-search" className="myn-admin-label">
              Search
            </label>
            <input
              id="filter-search"
              className="myn-admin-input"
              value={searchText}
              placeholder="Search task, return, agent, customer, reason..."
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="filter-source" className="myn-admin-label">
              Source
            </label>
            <ResponsiveDropdown
              id="filter-source"
              value={sourceFilter}
              options={sourceDropdownOptions}
              onChange={(value) => setSourceFilter(value as SourceFilter)}
            />
          </div>

          <div>
            <label htmlFor="filter-status" className="myn-admin-label">
              Status
            </label>
            <ResponsiveDropdown
              id="filter-status"
              value={statusFilter}
              options={statusDropdownOptions}
              onChange={(value) => setStatusFilter(value as StatusFilter)}
            />
          </div>

          <div>
            <label htmlFor="filter-risk" className="myn-admin-label">
              Risk Level
            </label>
            <ResponsiveDropdown
              id="filter-risk"
              value={riskFilter}
              options={riskDropdownOptions}
              onChange={(value) => setRiskFilter(value as RiskFilter)}
            />
          </div>

          <button
            type="button"
            className="myn-admin-btn myn-admin-btn-secondary"
            disabled={!hasActiveFilters}
            onClick={() => {
              setSearchText("");
              setSourceFilter("ALL");
              setStatusFilter("ALL");
              setRiskFilter("ALL");
            }}
          >
            <i className="bi bi-x-circle" aria-hidden="true" />
            Clear Filters
          </button>
        </div>
      </div>

      <AgentEscalationTable
        rows={filteredRows}
        agents={dashboardData.agents}
        onAction={(row, action, newAgentId) =>
          void handleAction(row, action, newAgentId)
        }
      />
    </div>
  );
};

export default AdminAgentEscalationReassignmentPage;