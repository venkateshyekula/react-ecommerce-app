import { useCallback, useEffect, useMemo, useState } from "react";
import AgentPayoutSummaryCards from "../../components/admin/AgentPayoutSummaryCards";
import AgentPayoutTable from "../../components/admin/AgentPayoutTable";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useToast } from "../../context/useToast";
import { agentPayoutService } from "../../services/agentPayoutService";
import type {
  AgentPayoutDashboardData,
  AgentPayoutRiskLevel,
  AgentPayoutRow,
} from "../../types/agentPayout";
import type { AgentType } from "../../types/agentAssignment";
import "../../styles/adminPortal.css";

type AgentTypeFilter = "ALL" | AgentType | "UNKNOWN";
type RiskFilter = "ALL" | AgentPayoutRiskLevel;

const agentTypeOptions = [
  { value: "ALL", label: "All" },
  { value: "PICKUP_AGENT", label: "Pickup Agent" },
  { value: "DELIVERY_AGENT", label: "Delivery Agent" },
  { value: "LOGISTICS_AGENT", label: "Logistics Agent" },
  { value: "BOTH", label: "Both" },
  { value: "UNKNOWN", label: "Unknown" },
];

const riskLevelOptions = [
  { value: "ALL", label: "All" },
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
];

const AdminAgentPayoutPage = () => {
  const { showToast } = useToast();

  const [dashboardData, setDashboardData] =
    useState<AgentPayoutDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [savingAgentId, setSavingAgentId] = useState<string>("");
  const [searchText, setSearchText] = useState<string>("");
  const [agentTypeFilter, setAgentTypeFilter] =
    useState<AgentTypeFilter>("ALL");
  const [riskFilter, setRiskFilter] = useState<RiskFilter>("ALL");

  const loadDashboard = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);

      const data = await agentPayoutService.getDashboardData();

      setDashboardData(data);
    } catch {
      showToast(
        "Agent payout dashboard failed",
        "Unable to load agent payout and incentive calculation.",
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
      const searchableText = [
        row.agentId,
        row.agentName,
        row.agentPhone ?? "",
        row.agentEmail ?? "",
        row.agentType,
        row.riskLevel,
        row.payoutStatus,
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
  }, [dashboardData, searchText, agentTypeFilter, riskFilter]);

  const handleGeneratePayout = async (row: AgentPayoutRow): Promise<void> => {
    try {
      setSavingAgentId(row.agentId);

      const now = new Date();
      const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

      const payout = await agentPayoutService.createPayoutRecord({
        row,
        periodStart: periodStart.toISOString(),
        periodEnd: periodEnd.toISOString(),
        remarks: "Generated from agent payout dashboard.",
      });

      showToast(
        "Payout generated",
        `Payout ${payout.payoutId} generated for ${row.agentName}.`,
        "success",
      );
    } catch {
      showToast(
        "Payout generation failed",
        "Unable to generate payout record for selected agent.",
        "danger",
      );
    } finally {
      setSavingAgentId("");
    }
  };

  const hasActiveFilters =
    Boolean(searchText.trim()) ||
    agentTypeFilter !== "ALL" ||
    riskFilter !== "ALL";

  if (isLoading) {
    return (
      <div className="myn-admin-page">
        <Loader message="Loading agent payout dashboard..." />
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="myn-admin-page">
        <EmptyState
          title="Payout dashboard unavailable"
          message="Agent payout dashboard data could not be loaded."
          iconClassName="bi bi-wallet2"
        />
      </div>
    );
  }

  return (
    <div className="myn-admin-page">
      <div className="myn-admin-page-head">
        <div>
          <h1 className="myn-admin-page-title">
            Agent Payout + Incentive Calculation
          </h1>
          <p className="myn-admin-page-sub">
            Calculate payout for pickup, delivery, and logistics agents based on
            completed tasks, SLA bonus, proof verification, and penalties.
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

      <div
        className="myn-admin-assigned-box"
        style={{ marginBottom: 20, lineHeight: 1.6 }}
      >
        <strong>Active Incentive Rule:</strong> {dashboardData.activeRule.name}{" "}
        · Pickup{" "}
        {agentPayoutService.formatCurrency(
          dashboardData.activeRule.pickupCompletionAmount,
        )}{" "}
        · Delivery{" "}
        {agentPayoutService.formatCurrency(
          dashboardData.activeRule.deliveryCompletionAmount,
        )}{" "}
        · SLA Bonus{" "}
        {agentPayoutService.formatCurrency(
          dashboardData.activeRule.slaBonusAmount,
        )}{" "}
        · Proof Bonus{" "}
        {agentPayoutService.formatCurrency(
          dashboardData.activeRule.proofVerifiedBonusAmount,
        )}{" "}
        · Rejection Penalty{" "}
        {agentPayoutService.formatCurrency(
          dashboardData.activeRule.proofRejectedPenaltyAmount,
        )}
      </div>

      <AgentPayoutSummaryCards summary={dashboardData.summary} />

      <div className="myn-admin-panel">
        <div className="myn-admin-filter-grid">
          <div>
            <label htmlFor="payout-search-input" className="myn-admin-label">
              Search
            </label>
            <input
              id="payout-search-input"
              className="myn-admin-input"
              value={searchText}
              placeholder="Search agent name, ID, phone, email..."
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="agent-type-filter" className="myn-admin-label">
              Agent Type
            </label>
            <ResponsiveDropdown
              id="agent-type-filter"
              value={agentTypeFilter}
              options={agentTypeOptions}
              onChange={(value) => setAgentTypeFilter(value as AgentTypeFilter)}
            />
          </div>

          <div>
            <label htmlFor="risk-level-filter" className="myn-admin-label">
              Risk Level
            </label>
            <ResponsiveDropdown
              id="risk-level-filter"
              value={riskFilter}
              options={riskLevelOptions}
              onChange={(value) => setRiskFilter(value as RiskFilter)}
            />
          </div>

          <button
            type="button"
            className="myn-admin-btn myn-admin-btn-secondary"
            aria-label="Reset filters"
            disabled={!hasActiveFilters}
            onClick={() => {
              setSearchText("");
              setAgentTypeFilter("ALL");
              setRiskFilter("ALL");
            }}
          >
            <i className="bi bi-x-circle" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      <AgentPayoutTable
        rows={filteredRows}
        isSavingAgentId={savingAgentId}
        onGeneratePayout={handleGeneratePayout}
      />
    </div>
  );
};

export default AdminAgentPayoutPage;