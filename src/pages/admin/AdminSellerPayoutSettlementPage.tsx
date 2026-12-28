import { useCallback, useEffect, useMemo, useState } from "react";
import SellerPayoutSettlementCharts from "../../components/admin/SellerPayoutSettlementCharts";
import SellerPayoutSettlementSummaryCards from "../../components/admin/SellerPayoutSettlementSummaryCards";
import SellerPayoutSettlementTable from "../../components/admin/SellerPayoutSettlementTable";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useToast } from "../../context/useToast";
import { sellerPayoutSettlementService } from "../../services/sellerPayoutSettlementService";
import type {
  SellerPayoutRiskLevel,
  SellerPayoutSettlementAction,
  SellerPayoutSettlementDashboardData,
  SellerPayoutSettlementRow,
  SellerPayoutSettlementStatus
} from "../../types/sellerPayoutSettlement";

type RiskFilter = "ALL" | SellerPayoutRiskLevel;
type SettlementStatusFilter = "ALL" | SellerPayoutSettlementStatus;

const RISK_FILTER_OPTIONS = [
  { value: "ALL", label: "All Risk Levels" },
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" }
];

const SETTLEMENT_STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "UNDER_REVIEW", label: "Under Review" },
  { value: "APPROVED", label: "Approved" },
  { value: "SETTLED", label: "Settled" },
  { value: "REJECTED", label: "Rejected" },
  { value: "ON_HOLD", label: "On Hold" }
];

const AdminSellerPayoutSettlementPage = () => {
  const { showToast } = useToast();

  const [dashboardData, setDashboardData] =
    useState<SellerPayoutSettlementDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [searchText, setSearchText] = useState<string>("");
  const [riskFilter, setRiskFilter] = useState<RiskFilter>("ALL");
  const [settlementStatusFilter, setSettlementStatusFilter] =
    useState<SettlementStatusFilter>("ALL");

  const loadDashboard = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);

      const data = await sellerPayoutSettlementService.getDashboardData();

      setDashboardData(data);
    } catch {
      showToast(
        "Seller payout settlement failed",
        "Unable to load seller payout settlement dashboard.",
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
      const searchableText = [
        row.sellerId,
        row.sellerName,
        row.sellerEmail ?? "",
        row.sellerPhone ?? "",
        row.storeName ?? "",
        row.adjustmentType,
        row.settlementStatus,
        row.riskLevel,
        row.settlementReasons.join(" "),
        row.recommendedActions.join(" ")
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      const matchesRisk =
        riskFilter === "ALL" || row.riskLevel === riskFilter;

      const matchesStatus =
        settlementStatusFilter === "ALL" ||
        row.settlementStatus === settlementStatusFilter;

      return matchesSearch && matchesRisk && matchesStatus;
    });
  }, [dashboardData, searchText, riskFilter, settlementStatusFilter]);

  const handleSettlementAction = async (
    row: SellerPayoutSettlementRow,
    action: SellerPayoutSettlementAction
  ): Promise<void> => {
    try {
      await sellerPayoutSettlementService.createAdjustmentRecord({
        sellerId: row.sellerId,
        sellerName: row.sellerName,
        action,
        reason: `${action.replace(/_/g, " ")} performed by Admin.`,
        payoutBaseAmount: row.payoutBaseAmount,
        payoutHoldAmount:
          action === "HOLD_PAYOUT" ? row.payoutBaseAmount : row.payoutHoldAmount,
        payoutDeductionAmount: row.payoutDeductionAmount,
        payoutCreditAmount: row.payoutCreditAmount,
        finalPayableAmount:
          action === "HOLD_PAYOUT" ? 0 : row.finalPayableAmount
      });

      await loadDashboard();

      showToast(
        "Settlement updated",
        `${row.sellerName} settlement action completed.`,
        "success"
      );
    } catch {
      showToast(
        "Settlement action failed",
        "Unable to update settlement action.",
        "danger"
      );
    }
  };

  const hasActiveFilters =
    Boolean(searchText) ||
    riskFilter !== "ALL" ||
    settlementStatusFilter !== "ALL";

  if (isLoading) {
    return (
      <main className="myn-admin-page">
        <div className="myn-admin-panel myn-admin-empty-panel">
          <Loader message="Loading seller payout settlement dashboard..." />
        </div>
      </main>
    );
  }

  if (!dashboardData) {
    return (
      <main className="myn-admin-page">
        <div className="myn-admin-panel myn-admin-empty-panel">
          <EmptyState
            title="Seller payout settlement unavailable"
            message="Seller payout settlement dashboard could not be loaded."
            iconClassName="bi bi-wallet2"
          />
          <div style={{ marginTop: 16 }}>
            <button
              type="button"
              className="myn-admin-btn myn-admin-btn-primary"
              onClick={() => void loadDashboard()}
            >
              <i className="bi bi-arrow-clockwise" />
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
            Seller Payout Adjustment + Liability Settlement
          </h1>
          <p className="myn-admin-page-sub">
            Adjust seller payouts using return outcomes, dispute decisions,
            damaged inventory value, refund liability, and seller risk score.
          </p>
        </div>

        <button
          type="button"
          className="myn-admin-btn myn-admin-btn-outline"
          onClick={() => void loadDashboard()}
        >
          <i className="bi bi-arrow-clockwise" />
          Refresh
        </button>
      </header>

      <SellerPayoutSettlementSummaryCards summary={dashboardData.summary} />

      <SellerPayoutSettlementCharts summary={dashboardData.summary} />

      <section className="myn-admin-panel">
        <div className="myn-admin-filter-grid myn-admin-filter-grid--single-row">
          <div>
            <label htmlFor="seller-search-input" className="myn-admin-label">
              Search
            </label>
            <input
              id="seller-search-input"
              type="text"
              className="myn-admin-input"
              value={searchText}
              placeholder="Search seller, status, risk, settlement reason..."
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>

          <div>
            <label className="myn-admin-label">Risk Level</label>
            <ResponsiveDropdown
              value={riskFilter}
              options={RISK_FILTER_OPTIONS}
              placeholder="All Risk Levels"
              ariaLabel="Filter by risk level"
              onChange={(value) => setRiskFilter(value as RiskFilter)}
            />
          </div>

          <div>
            <label className="myn-admin-label">Settlement Status</label>
            <ResponsiveDropdown
              value={settlementStatusFilter}
              options={SETTLEMENT_STATUS_OPTIONS}
              placeholder="All Statuses"
              ariaLabel="Filter by settlement status"
              onChange={(value) =>
                setSettlementStatusFilter(value as SettlementStatusFilter)
              }
            />
          </div>

          <div className="myn-admin-filter-reset">
            <button
              type="button"
              className="myn-admin-btn myn-admin-btn-secondary"
              aria-label="Clear filters"
              title="Reset all filters"
              disabled={!hasActiveFilters}
              onClick={() => {
                setSearchText("");
                setRiskFilter("ALL");
                setSettlementStatusFilter("ALL");
              }}
            >
              <i className="bi bi-x-circle" />
              Reset
            </button>
          </div>
        </div>
      </section>

      <SellerPayoutSettlementTable
        rows={filteredRows}
        onSettlementAction={(row, action) =>
          void handleSettlementAction(row, action)
        }
      />
    </main>
  );
};

export default AdminSellerPayoutSettlementPage;