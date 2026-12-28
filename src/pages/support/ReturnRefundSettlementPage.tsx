import { useCallback, useEffect, useMemo, useState } from "react";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import ReturnRefundSettlementPanel from "../../components/returns/ReturnRefundSettlementPanel";
import ReturnStatusBadge from "../../components/returns/ReturnStatusBadge";
import { useAuth } from "../../context/useAuth";
import { useToast } from "../../context/useToast";
import { returnRefundSettlementService } from "../../services/returnRefundSettlementService";
import { returnRequestService } from "../../services/returnRequestService";
import type { ReturnRefundSettlement } from "../../types/returnRefundSettlement";
import type { ReturnRequest } from "../../types/returnRequest";
import { formatCurrency } from "../../utils/currencyFormatter";
import {
  formatSettlementLabel,
  getReturnRefundAmount,
  isReturnEligibleForRefundSettlement,
} from "../../utils/returnRefundSettlementUtils";

type SettlementFilter =
  | "ALL"
  | "NOT_STARTED"
  | "QUEUED"
  | "PROCESSING"
  | "SETTLED"
  | "FAILED"
  | "MANUAL_REVIEW";

const settlementFilterOptions = [
  { value: "ALL", label: "All" },
  { value: "NOT_STARTED", label: "Not Started" },
  { value: "QUEUED", label: "Queued" },
  { value: "PROCESSING", label: "Processing" },
  { value: "SETTLED", label: "Settled" },
  { value: "FAILED", label: "Failed" },
  { value: "MANUAL_REVIEW", label: "Manual Review" },
];

// Maps settlement status to a strict Myntra flat status pill class
const getSettlementPillClass = (status: string): string => {
  switch (status) {
    case "SETTLED":
      return "myn-sup-pill myn-sup-pill--teal";
    case "QUEUED":
    case "PROCESSING":
    case "MANUAL_REVIEW":
      return "myn-sup-pill myn-sup-pill--amber";
    case "FAILED":
      return "myn-sup-pill myn-sup-pill--pink";
    default:
      return "myn-sup-pill";
  }
};

const getReturnDisplayId = (request: ReturnRequest): string => {
  return request.returnRequestId ?? request.requestId;
};

const ReturnRefundSettlementPage = () => {
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  // Only Admin, Refund Team, and Payment Finance can trigger settlement actions
  const canManageSettlement =
    currentUser?.role === "ADMIN" ||
    currentUser?.supportTeamCode === "REFUND_TEAM" ||
    currentUser?.supportTeamCode === "PAYMENT_FINANCE";

  const [requests, setRequests] = useState<ReturnRequest[]>([]);
  const [settlementsByReturnId, setSettlementsByReturnId] = useState<
    Record<string, ReturnRefundSettlement>
  >({});
  const [selectedReturnId, setSelectedReturnId] = useState<string>("");
  const [searchText, setSearchText] = useState<string>("");
  const [filter, setFilter] = useState<SettlementFilter>("ALL");
  const [isLoading, setIsLoading] = useState<boolean>(true);

  /**
   * Loads QC-passed return requests eligible for refund settlement along with
   * their existing settlement records, indexing settlements by returnRequestId.
   */
  const loadSettlementDashboard = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);

      const [returnRequests, settlements] = await Promise.all([
        returnRequestService.getReturnRequests(),
        returnRefundSettlementService.getSettlements(),
      ]);

      const eligibleRequests = returnRequests.filter(
        isReturnEligibleForRefundSettlement
      );

      const groupedSettlements = settlements.reduce<
        Record<string, ReturnRefundSettlement>
      >((accumulator, settlement) => {
        accumulator[settlement.returnRequestId] = settlement;
        return accumulator;
      }, {});

      setRequests(eligibleRequests);
      setSettlementsByReturnId(groupedSettlements);

      setSelectedReturnId((previousSelectedReturnId) => {
        const stillExists = eligibleRequests.some(
          (req) => getReturnDisplayId(req) === previousSelectedReturnId
        );

        if (stillExists) {
          return previousSelectedReturnId;
        }

        return eligibleRequests.length > 0
          ? getReturnDisplayId(eligibleRequests[0])
          : "";
      });
    } catch {
      showToast(
        "Settlement load failed",
        "Unable to load return refund settlement dashboard.",
        "danger"
      );
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadSettlementDashboard();
  }, [loadSettlementDashboard]);

  // Filters eligible returns by settlement status and free-text query
  const filteredRequests = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return requests.filter((request) => {
      const returnId = getReturnDisplayId(request);
      const settlement = settlementsByReturnId[returnId];
      const settlementStatus = settlement?.settlementStatus ?? "NOT_STARTED";

      if (filter !== "ALL" && settlementStatus !== filter) {
        return false;
      }

      if (!query) {
        return true;
      }

      const searchableText = [
        returnId,
        request.orderId,
        request.userName ?? "",
        request.userEmail ?? "",
        request.refundStatus ?? "",
        request.qualityCheckStatus ?? "",
        settlementStatus,
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(query);
    });
  }, [filter, requests, searchText, settlementsByReturnId]);

  const selectedRequest = useMemo(() => {
    if (filteredRequests.length === 0) {
      return null;
    }

    if (!selectedReturnId) {
      return filteredRequests[0];
    }

    return (
      filteredRequests.find(
        (request) => getReturnDisplayId(request) === selectedReturnId
      ) ?? filteredRequests[0]
    );
  }, [filteredRequests, selectedReturnId]);

  const selectedReturnDisplayId = selectedRequest
    ? getReturnDisplayId(selectedRequest)
    : "";

  const selectedSettlement = selectedReturnDisplayId
    ? settlementsByReturnId[selectedReturnDisplayId] ?? null
    : null;

  // Aggregates KPI counts strictly across eligible requests
  const summary = useMemo(() => {
    let notStarted = 0;
    let queued = 0;
    let processing = 0;
    let settled = 0;
    let failed = 0;

    requests.forEach((request) => {
      const returnId = getReturnDisplayId(request);
      const status = settlementsByReturnId[returnId]?.settlementStatus;

      switch (status) {
        case "QUEUED":
          queued++;
          break;
        case "PROCESSING":
          processing++;
          break;
        case "SETTLED":
          settled++;
          break;
        case "FAILED":
          failed++;
          break;
        default:
          notStarted++;
          break;
      }
    });

    return {
      total: requests.length,
      notStarted,
      queued,
      processing,
      settled,
      failed,
    };
  }, [requests, settlementsByReturnId]);

  const handleClearFilters = (): void => {
    setSearchText("");
    setFilter("ALL");
  };

  if (isLoading) {
    return <Loader message="Loading return refund settlements..." />;
  }

  return (
    <div>
      {/* Page Header */}
      <div className="myn-sup-page-header">
        <div>
          <h1 className="myn-sup-page-title">Return Refund Settlement</h1>
          <p className="myn-sup-page-subtitle">
            Automate return refund settlement through original payment, wallet
            credit, or coupon compensation.
          </p>
        </div>

        <button
          type="button"
          className="myn-sup-btn"
          onClick={() => void loadSettlementDashboard()}
        >
          <i className="bi bi-arrow-clockwise" aria-hidden="true" />
          Refresh
        </button>
      </div>

      {/* 6-card Settlement KPI Summary Row */}
      <div className="myn-sup-kpi-grid myn-sup-kpi-grid--6">
        <div className="myn-sup-kpi-card">
          <div className="myn-sup-kpi-body">
            <span className="myn-sup-kpi-label">Total</span>
            <span className="myn-sup-kpi-value">{summary.total}</span>
          </div>
        </div>

        <div className="myn-sup-kpi-card">
          <div className="myn-sup-kpi-body">
            <span className="myn-sup-kpi-label">Not Started</span>
            <span className="myn-sup-kpi-value">{summary.notStarted}</span>
          </div>
        </div>

        <div className="myn-sup-kpi-card">
          <div className="myn-sup-kpi-body">
            <span className="myn-sup-kpi-label">Queued</span>
            <span className="myn-sup-kpi-value myn-sup-kpi-value--amber">
              {summary.queued}
            </span>
          </div>
        </div>

        <div className="myn-sup-kpi-card">
          <div className="myn-sup-kpi-body">
            <span className="myn-sup-kpi-label">Processing</span>
            <span className="myn-sup-kpi-value myn-sup-kpi-value--amber">
              {summary.processing}
            </span>
          </div>
        </div>

        <div className="myn-sup-kpi-card">
          <div className="myn-sup-kpi-body">
            <span className="myn-sup-kpi-label">Settled</span>
            <span className="myn-sup-kpi-value myn-sup-kpi-value--teal">
              {summary.settled}
            </span>
          </div>
        </div>

        <div className="myn-sup-kpi-card">
          <div className="myn-sup-kpi-body">
            <span className="myn-sup-kpi-label">Failed</span>
            <span className="myn-sup-kpi-value myn-sup-kpi-value--pink">
              {summary.failed}
            </span>
          </div>
        </div>
      </div>

      {/* Search & Status Filter Toolbar */}
      <div className="myn-sup-toolbar">
        <div className="myn-sup-filter-grid myn-sup-filter-grid--returns">
          <div className="myn-sup-field">
            <label htmlFor="settlement-search" className="myn-sup-label">
              Search Refunds
            </label>
            <input
              id="settlement-search"
              className="myn-sup-input"
              placeholder="Search return ID, order ID, customer, refund status..."
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>

          <div className="myn-sup-field">
            <label className="myn-sup-label">Settlement Status</label>
            <ResponsiveDropdown
              options={settlementFilterOptions}
              value={filter}
              onChange={(val) => setFilter(val as SettlementFilter)}
              placeholder="All"
            />
          </div>

          <button
            type="button"
            className="myn-sup-btn myn-sup-btn--clear"
            disabled={!searchText.trim() && filter === "ALL"}
            onClick={handleClearFilters}
          >
            Clear Filters
          </button>
        </div>
      </div>

      {filteredRequests.length === 0 ? (
        <EmptyState
          title="No refund settlements found"
          message="No QC-passed return refunds match the selected filters."
          iconClassName="bi bi-cash-coin"
        />
      ) : (
        <div className="myn-sup-settlement-split">
          {/* Left column: eligible refund settlement cards */}
          <div className="myn-sup-stack">
            {filteredRequests.map((request) => {
              const returnId = getReturnDisplayId(request);
              const settlement = settlementsByReturnId[returnId];
              const refundAmount = getReturnRefundAmount(request);
              const settlementStatus =
                settlement?.settlementStatus ?? "NOT_STARTED";
              const isSelected = selectedReturnDisplayId === returnId;

              return (
                <div
                  className={`myn-sup-select-card ${
                    isSelected ? "myn-sup-select-card--selected" : ""
                  }`}
                  key={request.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedReturnId(returnId)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedReturnId(returnId);
                    }
                  }}
                >
                  <div className="myn-sup-select-card-head">
                    <span className="myn-sup-pill">{returnId}</span>
                    <span className={getSettlementPillClass(settlementStatus)}>
                      {formatSettlementLabel(settlementStatus)}
                    </span>
                  </div>

                  <h3 className="myn-sup-select-card-title">
                    Refund for order {request.orderId}
                  </h3>

                  <p className="myn-sup-select-card-meta">
                    Customer:{" "}
                    <strong>{request.userName ?? request.userId}</strong>
                  </p>

                  <p className="myn-sup-select-card-meta">
                    Refund Amount:{" "}
                    <strong>{formatCurrency(refundAmount)}</strong>
                  </p>

                  <div className="myn-sup-select-card-badges">
                    <ReturnStatusBadge
                      type="QC"
                      status={request.qualityCheckStatus ?? "PASSED"}
                    />
                    <ReturnStatusBadge
                      type="REFUND"
                      status={request.refundStatus ?? "PENDING"}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right column: settlement execution controls */}
          <div>
            {selectedRequest ? (
              <ReturnRefundSettlementPanel
                request={selectedRequest}
                settlement={selectedSettlement}
                currentUser={
                  currentUser
                    ? {
                        id: currentUser.id,
                        name: currentUser.name,
                      }
                    : null
                }
                canManageSettlement={canManageSettlement}
                onSettlementChanged={loadSettlementDashboard}
              />
            ) : (
              <div className="myn-sup-return-placeholder">
                Select a return refund to open settlement controls.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ReturnRefundSettlementPage;