import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import Pagination from "../../components/common/Pagination";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import ReturnPackageTrackingPanel from "../../components/returns/ReturnPackageTrackingPanel";
import ReturnPickupAssignmentPanel from "../../components/returns/ReturnPickupAssignmentPanel";
import ReturnRequestCard from "../../components/returns/ReturnRequestCard";
import { useAuth } from "../../context/useAuth";
import { useToast } from "../../context/useToast";
import { returnPickupService } from "../../services/returnPickupService";
import { returnRequestService } from "../../services/returnRequestService";
import type {
  ReturnPickupAttempt,
  ReturnPickupPartner,
} from "../../types/returnPickup";
import type {
  ReturnRequest,
  ReturnRequestStatus,
} from "../../types/returnRequest";
import { returnStatusOptions } from "../../utils/returnWorkflowUtils";

type ReturnStatusFilter = "ALL" | ReturnRequestStatus;

const ITEMS_PER_PAGE = 6;

// Dropdown options for ResponsiveDropdown (replaces native <select>)
const statusFilterOptions = [
  { value: "ALL", label: "All Statuses" },
  ...returnStatusOptions.map((option) => ({
    value: option.value,
    label: option.label,
  })),
];

/**
 * Support Return Management workbench:
 * - Left pane: searchable, filterable, paginated list of ReturnRequestCards.
 * - Right pane: sticky pickup assignment & package tracking panels for the active return.
 */
const ReturnManagementPage = () => {
  const { showToast } = useToast();
  const { currentUser } = useAuth();

  // Core server data
  const [requests, setRequests] = useState<ReturnRequest[]>([]);
  const [partners, setPartners] = useState<ReturnPickupPartner[]>([]);
  const [attemptsByReturnId, setAttemptsByReturnId] = useState<
    Record<string, ReturnPickupAttempt[]>
  >({});

  // UI & filter state
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [updatingId, setUpdatingId] = useState<string>("");
  const [searchText, setSearchText] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<ReturnStatusFilter>("ALL");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedReturnId, setSelectedReturnId] = useState<string>("");

  // Tracks mount status to avoid setting state after unmount during async loads
  const isMounted = useRef<boolean>(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  /**
   * Loads all return requests, pickup partners, and per-return pickup attempts
   * from JSON Server in parallel.
   */
  const loadReturns = useCallback(async (): Promise<void> => {
    try {
      if (isMounted.current) {
        setIsLoading(true);
      }

      const [returnData, partnerData] = await Promise.all([
        returnRequestService.getReturnRequests(),
        returnPickupService.getPickupPartners(),
      ]);

      const attemptEntries = await Promise.all(
        returnData.map(async (request) => {
          const returnId = request.returnRequestId ?? request.requestId;
          const attempts =
            await returnPickupService.getAttemptsByReturnRequestId(returnId);
          return [returnId, attempts] as const;
        })
      );

      if (isMounted.current) {
        setRequests(returnData);
        setPartners(partnerData);
        setAttemptsByReturnId(Object.fromEntries(attemptEntries));
      }
    } catch {
      if (isMounted.current) {
        showToast(
          "Returns load failed",
          "Unable to load return requests.",
          "danger"
        );
      }
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
    }
  }, [showToast]);

  useEffect(() => {
    void loadReturns();
  }, [loadReturns]);

  // Reset pagination to page 1 whenever search text or status filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchText, statusFilter]);

  /**
   * Filters return requests by workflow status and free-text search
   * across return ID, order ID, customer, partner, QC, and refund fields.
   */
  const filteredRequests = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return requests.filter((request) => {
      if (statusFilter !== "ALL" && request.status !== statusFilter) {
        return false;
      }

      if (!query) {
        return true;
      }

      const requestDisplayId =
        request.returnRequestId ?? request.requestId ?? "";

      const searchableText = [
        requestDisplayId,
        request.orderId,
        request.orderDbId,
        request.userId,
        request.userName ?? "",
        request.userEmail ?? "",
        request.returnReason ?? request.reason,
        request.comments ?? "",
        request.customerComment ?? "",
        request.status,
        request.pickupStatus ?? "",
        request.pickupPartnerName ?? "",
        request.qualityCheckStatus ?? "",
        request.refundStatus ?? "",
        request.refundId ?? "",
        request.adminRemarks ?? "",
        request.qualityCheckRemarks ?? "",
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(query);
    });
  }, [requests, searchText, statusFilter]);

  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(filteredRequests.length / ITEMS_PER_PAGE));
  }, [filteredRequests.length]);

  // Clamp currentPage when filtered results shrink below the active page
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedRequests = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return filteredRequests.slice(startIndex, endIndex);
  }, [filteredRequests, currentPage]);

  // Always resolve a valid selected request (fallback to first filtered item)
  const selectedReturnRequest = useMemo(() => {
    if (filteredRequests.length === 0) {
      return null;
    }
    if (!selectedReturnId) {
      return filteredRequests[0];
    }
    return (
      filteredRequests.find((request) => request.id === selectedReturnId) ??
      filteredRequests[0]
    );
  }, [filteredRequests, selectedReturnId]);

  // Keep selectedReturnId synced with filtered results without resetting mid-action
  useEffect(() => {
    if (filteredRequests.length === 0) {
      setSelectedReturnId("");
      return;
    }

    const selectedRequestStillExists = filteredRequests.some(
      (request) => request.id === selectedReturnId
    );

    if (
      !selectedReturnId ||
      (!selectedRequestStillExists && selectedReturnId !== updatingId)
    ) {
      setSelectedReturnId(filteredRequests[0].id);
    }
  }, [filteredRequests, selectedReturnId, updatingId]);

  // Replaces a single updated ReturnRequest inside local state
  const updateRequestInState = useCallback((updated: ReturnRequest): void => {
    setRequests((previousRequests) =>
      previousRequests.map((request) =>
        request.id === updated.id ? updated : request
      )
    );
  }, []);

  // Replaces the attempt list for one returnRequestId
  const updateAttemptsInState = useCallback(
    (returnRequestId: string, attempts: ReturnPickupAttempt[]): void => {
      setAttemptsByReturnId((previousState) => ({
        ...previousState,
        [returnRequestId]: attempts,
      }));
    },
    []
  );

  /**
   * Shared wrapper for return workflow transitions (approve, reject, warehouse,
   * QC pass/fail, refund complete, close) with toast feedback & loading lock.
   */
  const runAction = async (
    request: ReturnRequest,
    action: () => Promise<ReturnRequest>,
    successMessage: string
  ): Promise<void> => {
    try {
      setUpdatingId(request.id);
      const updated = await action();

      if (isMounted.current) {
        updateRequestInState(updated);
        showToast("Return updated", successMessage, "success");
      }
    } catch (error) {
      if (isMounted.current) {
        const message =
          error instanceof Error ? error.message : "Unable to update return.";
        showToast("Return update failed", message, "danger");
      }
    } finally {
      if (isMounted.current) {
        setUpdatingId("");
      }
    }
  };

  /**
   * Shared wrapper for pickup partner actions (assign, out for pickup, picked up,
   * failed attempt, reschedule). Refreshes that return's attempts after mutation.
   */
  const runPickupAction = async (
    request: ReturnRequest,
    action: () => Promise<{
      request: ReturnRequest;
      attempt: ReturnPickupAttempt;
    }>,
    successMessage: string
  ): Promise<void> => {
    try {
      setUpdatingId(request.id);
      const result = await action();
      const returnId =
        result.request.returnRequestId ?? result.request.requestId;
      const latestAttempts =
        await returnPickupService.getAttemptsByReturnRequestId(returnId);

      if (isMounted.current) {
        updateRequestInState(result.request);
        updateAttemptsInState(returnId, latestAttempts);
        setSelectedReturnId(result.request.id);
        showToast("Pickup updated", successMessage, "success");
      }
    } catch (error) {
      if (isMounted.current) {
        const message =
          error instanceof Error ? error.message : "Unable to update pickup.";
        showToast("Pickup update failed", message, "danger");
      }
    } finally {
      if (isMounted.current) {
        setUpdatingId("");
      }
    }
  };

  const handleClearFilters = (): void => {
    setSearchText("");
    setStatusFilter("ALL");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchText.trim().length > 0 || statusFilter !== "ALL";
  const resultStart =
    filteredRequests.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const resultEnd = Math.min(
    currentPage * ITEMS_PER_PAGE,
    filteredRequests.length
  );

  if (isLoading) {
    return <Loader message="Loading return management..." />;
  }

  return (
    <div>
      {/* Page Header */}
      <div className="myn-sup-page-header">
        <div>
          <h1 className="myn-sup-page-title">Return Management</h1>
          <p className="myn-sup-page-subtitle">
            Manage return pickup, partner attempts, warehouse receipt, quality
            check, and refund initiation.
          </p>
        </div>

        <button
          type="button"
          className="myn-sup-btn"
          onClick={() => void loadReturns()}
        >
          <i className="bi bi-arrow-clockwise" aria-hidden="true" />
          Refresh
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="myn-sup-toolbar">
        <div className="myn-sup-filter-grid myn-sup-filter-grid--returns">
          <div className="myn-sup-field">
            <label htmlFor="return-mgmt-search" className="myn-sup-label">
              Search Returns
            </label>
            <input
              id="return-mgmt-search"
              className="myn-sup-input"
              placeholder="Search by return ID, order, user, partner, refund, status..."
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>

          <div className="myn-sup-field">
            <label className="myn-sup-label">Workflow Status</label>
            <ResponsiveDropdown
              options={statusFilterOptions}
              value={statusFilter}
              onChange={(val) => setStatusFilter(val as ReturnStatusFilter)}
              placeholder="All Statuses"
            />
          </div>

          <button
            type="button"
            className="myn-sup-btn myn-sup-btn--clear"
            disabled={!hasActiveFilters}
            onClick={handleClearFilters}
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Result count & page indicator */}
      <div className="myn-sup-results-bar">
        <span>
          Showing <strong>{resultStart}</strong> to{" "}
          <strong>{resultEnd}</strong> of{" "}
          <strong>{filteredRequests.length}</strong> return requests
        </span>
        {totalPages > 1 ? (
          <span>
            Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
          </span>
        ) : null}
      </div>

      {filteredRequests.length === 0 ? (
        <EmptyState
          title="No return requests found"
          message="No active records match the selected filters."
          iconClassName="bi bi-arrow-return-left"
        />
      ) : (
        <>
          <div className="myn-sup-return-split">
            {/* Left column: selectable paginated return request cards */}
            <div className="myn-sup-stack">
              {paginatedRequests.map((request) => (
                <div
                  className={`myn-sup-return-select-card ${
                    selectedReturnRequest?.id === request.id ? "active" : ""
                  }`}
                  key={request.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedReturnId(request.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      setSelectedReturnId(request.id);
                    }
                  }}
                >
                  <ReturnRequestCard
                    request={request}
                    mode="SUPPORT"
                    isUpdating={updatingId === request.id}
                    onApprove={(currentRequest, remarks) =>
                      runAction(
                        currentRequest,
                        () =>
                          returnRequestService.approveReturn({
                            request: currentRequest,
                            adminRemarks: remarks,
                          }),
                        "Return request approved successfully."
                      )
                    }
                    onReject={(currentRequest, remarks) =>
                      runAction(
                        currentRequest,
                        () =>
                          returnRequestService.rejectReturn({
                            request: currentRequest,
                            adminRemarks: remarks,
                          }),
                        "Return request rejected successfully."
                      )
                    }
                    onReceivedAtWarehouse={(currentRequest, remarks) =>
                      runAction(
                        currentRequest,
                        () =>
                          returnRequestService.markReceivedAtWarehouse({
                            request: currentRequest,
                            adminRemarks: remarks,
                          }),
                        "Return status shifted to received at warehouse."
                      )
                    }
                    onStartQualityCheck={(currentRequest, remarks) =>
                      runAction(
                        currentRequest,
                        () =>
                          returnRequestService.startQualityCheck({
                            request: currentRequest,
                            qualityCheckRemarks: remarks,
                          }),
                        "Quality check started successfully."
                      )
                    }
                    onQualityCheckPassed={(currentRequest, remarks) =>
                      runAction(
                        currentRequest,
                        () =>
                          returnRequestService.passQualityCheckAndCreateRefund({
                            request: currentRequest,
                            qualityCheckRemarks: remarks,
                          }),
                        "Quality inspection passed and refund request created."
                      )
                    }
                    onQualityCheckFailed={(currentRequest, remarks) =>
                      runAction(
                        currentRequest,
                        () =>
                          returnRequestService.failQualityCheck({
                            request: currentRequest,
                            qualityCheckRemarks: remarks,
                          }),
                        "Quality check failure confirmed."
                      )
                    }
                    onRefundCompleted={(currentRequest, remarks) =>
                      runAction(
                        currentRequest,
                        () =>
                          returnRequestService.markRefundCompleted({
                            request: currentRequest,
                            adminRemarks: remarks,
                          }),
                        "Refund marked completed successfully."
                      )
                    }
                    onClose={(currentRequest, remarks) =>
                      runAction(
                        currentRequest,
                        () =>
                          returnRequestService.closeReturn({
                            request: currentRequest,
                            adminRemarks: remarks,
                          }),
                        "Return request closed successfully."
                      )
                    }
                  />
                </div>
              ))}
            </div>

            {/* Right column: sticky pickup assignment & package tracking panels */}
            <div className="myn-sup-return-side-panel">
              {selectedReturnRequest ? (
                <>
                  <ReturnPickupAssignmentPanel
                    request={selectedReturnRequest}
                    partners={partners}
                    attempts={
                      attemptsByReturnId[
                        selectedReturnRequest.returnRequestId ??
                          selectedReturnRequest.requestId
                      ] ?? []
                    }
                    isUpdating={updatingId === selectedReturnRequest.id}
                    onAssignPartner={({
                      request: currentRequest,
                      partner,
                      pickupDate,
                      pickupSlot,
                      remarks,
                    }) =>
                      runPickupAction(
                        currentRequest,
                        () =>
                          returnPickupService.assignPickupPartner({
                            request: currentRequest,
                            partner,
                            pickupDate,
                            pickupSlot,
                            remarks,
                          }),
                        "Pickup partner assigned successfully."
                      )
                    }
                    onMarkOutForPickup={({
                      request: currentRequest,
                      attempt,
                      remarks,
                    }) =>
                      runPickupAction(
                        currentRequest,
                        () =>
                          returnPickupService.markOutForPickup({
                            request: currentRequest,
                            attempt,
                            remarks,
                          }),
                        "Pickup marked out for pickup."
                      )
                    }
                    onMarkPickedUp={({
                      request: currentRequest,
                      attempt,
                      partner,
                      remarks,
                    }) =>
                      runPickupAction(
                        currentRequest,
                        () =>
                          returnPickupService.markPickedUp({
                            request: currentRequest,
                            attempt,
                            partner,
                            remarks,
                          }),
                        "Pickup completed successfully."
                      )
                    }
                    onMarkFailedAttempt={({
                      request: currentRequest,
                      attempt,
                      failureReason,
                    }) =>
                      runPickupAction(
                        currentRequest,
                        () =>
                          returnPickupService.markFailedAttempt({
                            request: currentRequest,
                            attempt,
                            failureReason,
                          }),
                        "Pickup failed attempt recorded."
                      )
                    }
                    onReschedulePickup={({
                      request: currentRequest,
                      previousAttempt,
                      partner,
                      pickupDate,
                      pickupSlot,
                      remarks,
                    }) =>
                      runPickupAction(
                        currentRequest,
                        () =>
                          returnPickupService.reschedulePickupAttempt({
                            request: currentRequest,
                            previousAttempt,
                            partner,
                            pickupDate,
                            pickupSlot,
                            remarks,
                          }),
                        "Pickup rescheduled successfully."
                      )
                    }
                  />

                  <ReturnPackageTrackingPanel
                    request={{
                      id: selectedReturnRequest.id,
                      requestId: selectedReturnRequest.requestId,
                      returnRequestId: selectedReturnRequest.returnRequestId,
                      orderId: selectedReturnRequest.orderId,
                      pickupPartnerId: selectedReturnRequest.pickupPartnerId,
                      pickupPartnerName:
                        selectedReturnRequest.pickupPartnerName,
                    }}
                    currentUser={
                      currentUser
                        ? {
                            id: currentUser.id,
                            name: currentUser.name,
                          }
                        : null
                    }
                    canUpdateTracking
                    canUploadProof
                    canVerifyProof
                  />
                </>
              ) : (
                <div className="myn-sup-return-placeholder">
                  Select a return request to manage pickup assignment and
                  package tracking.
                </div>
              )}
            </div>
          </div>

          {totalPages > 1 ? (
            <div className="myn-sup-pagination-wrap">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredRequests.length}
                startItem={resultStart}
                endItem={resultEnd}
                itemsPerPage={ITEMS_PER_PAGE}
                onPageChange={setCurrentPage}
                onItemsPerPageChange={(size) =>
                  console.log(`Change page size to: ${size}`)
                }
              />
            </div>
          ) : null}
        </>
      )}
    </div>
  );
};

export default ReturnManagementPage;