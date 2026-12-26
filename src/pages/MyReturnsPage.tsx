import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CustomToastContainer } from "../components/common/CustomToast";
import { useCustomToast } from "../components/common/useCustomToast";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import CustomerCompensationPanel from "../components/returns/CustomerCompensationPanel";
import CustomerRefundStatusCard from "../components/returns/CustomerRefundStatusCard";
import CustomerReturnExperienceTimeline from "../components/returns/CustomerReturnExperienceTimeline";
import CustomerReturnHelpPanel from "../components/returns/CustomerReturnHelpPanel";
import CustomerReturnQcSummaryCard from "../components/returns/CustomerReturnQcSummaryCard";
import ReturnRequestCard from "../components/returns/ReturnRequestCard";
import { useAuth } from "../context/useAuth";
import { returnRequestService } from "../services/returnRequestService";
import type { ReturnRequest } from "../types/returnRequest";

type StatusFilter = "ALL" | "ACTIVE" | "COMPLETED" | "CANCELLED";

const RETURNS_PER_PAGE = 5;

const getStringValue = (
  request: ReturnRequest,
  keys: string[],
  fallback = "Not available"
): string => {
  const source = request as unknown as Record<string, unknown>;

  for (const key of keys) {
    const value = source[key];

    if (typeof value === "string" && value.trim().length > 0) {
      return value;
    }

    if (typeof value === "number") {
      return String(value);
    }
  }

  return fallback;
};

const formatStatusText = (status: string): string => {
  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const getStatusTone = (
  request: ReturnRequest
): {
  modifier: "success" | "danger" | "info" | "primary" | "warning";
  icon: string;
} => {
  const status = getStringValue(
    request,
    ["status", "returnStatus", "requestStatus"],
    "Pending"
  ).toUpperCase();

  if (["COMPLETED", "REFUND_COMPLETED", "CLOSED"].includes(status)) {
    return { modifier: "success", icon: "bi-check-circle-fill" };
  }

  if (["REJECTED", "CANCELLED", "QC_REJECTED"].includes(status)) {
    return { modifier: "danger", icon: "bi-x-circle-fill" };
  }

  if (["REFUND_INITIATED", "QC_COMPLETED", "PROCESSING"].includes(status)) {
    return { modifier: "info", icon: "bi-arrow-repeat" };
  }

  if (["PICKUP_ASSIGNED", "OUT_FOR_PICKUP", "PICKED_UP"].includes(status)) {
    return { modifier: "primary", icon: "bi-truck" };
  }

  return { modifier: "warning", icon: "bi-clock-fill" };
};

const matchesStatusFilter = (
  request: ReturnRequest,
  filter: StatusFilter
): boolean => {
  if (filter === "ALL") return true;

  const status = getStringValue(
    request,
    ["status", "returnStatus", "requestStatus"],
    "Pending"
  ).toUpperCase();

  if (filter === "COMPLETED") {
    return ["COMPLETED", "REFUND_COMPLETED", "CLOSED"].includes(status);
  }

  if (filter === "CANCELLED") {
    return ["REJECTED", "CANCELLED", "QC_REJECTED"].includes(status);
  }

  return ![
    "COMPLETED",
    "REFUND_COMPLETED",
    "CLOSED",
    "REJECTED",
    "CANCELLED",
    "QC_REJECTED",
  ].includes(status);
};

const getPageNumbers = (
  currentPage: number,
  totalPages: number
): (number | "...")[] => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages: (number | "...")[] = [1];

  if (currentPage > 3) {
    pages.push("...");
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }

  if (currentPage < totalPages - 2) {
    pages.push("...");
  }

  pages.push(totalPages);

  return pages;
};

const FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "ALL", label: "All Returns" },
  { value: "ACTIVE", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled / Rejected" },
];

const MyReturnsPage = () => {
  const { currentUser } = useAuth();
  const { toasts, showToast, dismissToast } = useCustomToast();

  const [returns, setReturns] = useState<ReturnRequest[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [updatingId, setUpdatingId] = useState<string>("");
  const [expandedReturnId, setExpandedReturnId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [currentPage, setCurrentPage] = useState<number>(1);

  const isMounted = useRef<boolean>(true);
  const listTopRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const loadReturns = useCallback(async (): Promise<void> => {
    if (!currentUser) {
      if (isMounted.current) {
        setReturns([]);
        setIsLoading(false);
      }
      return;
    }

    try {
      setIsLoading(true);

      const data = await returnRequestService.getReturnRequestsByUserId(
        currentUser.id
      );

      if (isMounted.current) {
        setReturns(data);

        if (data.length > 0) {
          setExpandedReturnId((prev) =>
            data.some((item) => item.id === prev) ? prev : data[0].id
          );
        }
      }
    } catch {
      showToast(
        "Returns load failed",
        "Unable to load your return requests.",
        "warning"
      );
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
    }
  }, [currentUser, showToast]);

  useEffect(() => {
    void loadReturns();
  }, [loadReturns]);

  const handleCancel = useCallback(
    async (request: ReturnRequest, remarks?: string): Promise<void> => {
      try {
        setUpdatingId(request.id);

        const updated = await returnRequestService.cancelReturn({
          request,
          adminRemarks: remarks,
        });

        if (isMounted.current) {
          setReturns((previousReturns) =>
            previousReturns.map((item) =>
              item.id === updated.id ? updated : item
            )
          );

          showToast(
            "Return cancelled",
            "Return request has been cancelled.",
            "success"
          );
        }
      } catch {
        showToast(
          "Cancel failed",
          "Unable to cancel return request.",
          "danger"
        );
      } finally {
        if (isMounted.current) {
          setUpdatingId("");
        }
      }
    },
    [showToast]
  );

  const handleToggleExpandedReturn = useCallback((returnId: string): void => {
    setExpandedReturnId((previousValue) =>
      previousValue === returnId ? "" : returnId
    );
  }, []);

  const handleContactSupport = useCallback(
    (request: ReturnRequest): void => {
      showToast(
        "Support options",
        `Connecting to support for Return #${request.id}...`,
        "info"
      );
    },
    [showToast]
  );

  const handleRaiseIssue = useCallback(
    (request: ReturnRequest): void => {
      showToast(
        "Issue ticket",
        `Opening ticket creation for Return #${request.id}...`,
        "warning"
      );
    },
    [showToast]
  );

  const filteredReturns = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return returns.filter((request) => {
      if (!matchesStatusFilter(request, statusFilter)) {
        return false;
      }

      if (!query) {
        return true;
      }

      const orderId = getStringValue(
        request,
        ["orderId", "orderNumber"],
        ""
      ).toLowerCase();
      const returnId = String(request.id ?? "").toLowerCase();
      const rawStatus = getStringValue(
        request,
        ["status", "returnStatus", "requestStatus"],
        ""
      ).toLowerCase();

      return (
        returnId.includes(query) ||
        orderId.includes(query) ||
        rawStatus.includes(query)
      );
    });
  }, [returns, searchQuery, statusFilter]);

  // Reset to page 1 whenever search or status filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredReturns.length / RETURNS_PER_PAGE)
  );
  const safeCurrentPage = Math.min(currentPage, totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const pageStartIndex = (safeCurrentPage - 1) * RETURNS_PER_PAGE;
  const paginatedReturns = useMemo(
    () =>
      filteredReturns.slice(pageStartIndex, pageStartIndex + RETURNS_PER_PAGE),
    [filteredReturns, pageStartIndex]
  );

  const rangeStart = filteredReturns.length === 0 ? 0 : pageStartIndex + 1;
  const rangeEnd = Math.min(
    pageStartIndex + RETURNS_PER_PAGE,
    filteredReturns.length
  );

  const pageNumbers = useMemo(
    () => getPageNumbers(safeCurrentPage, totalPages),
    [safeCurrentPage, totalPages]
  );

  const handlePageChange = useCallback(
    (nextPage: number): void => {
      const clamped = Math.max(1, Math.min(totalPages, nextPage));
      if (clamped === safeCurrentPage) return;

      setCurrentPage(clamped);
      listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [safeCurrentPage, totalPages]
  );

  const activeCount = useMemo(
    () => returns.filter((r) => matchesStatusFilter(r, "ACTIVE")).length,
    [returns]
  );

  if (isLoading) {
    return (
      <main className="myReturns-page">
        <div className="myReturns-loaderWrap">
          <Loader message="Loading returns..." />
        </div>
        <CustomToastContainer toasts={toasts} onDismiss={dismissToast} />
      </main>
    );
  }

  return (
    <main className="myReturns-page">
      <div className="myReturns-inner">
        <header className="myReturns-header">
          <div className="myReturns-headerCopy">
            <h1 className="myReturns-title">All returns</h1>
            <p className="myReturns-subtitle">
              Track return pickup, warehouse quality check, refund settlement,
              and compensation status.
            </p>
          </div>

          <div className="myReturns-stats">
            <div className="myReturns-statBox">
              <span className="myReturns-statLabel">Total returns</span>
              <strong className="myReturns-statValue">{returns.length}</strong>
            </div>
            <div className="myReturns-statBox myReturns-statBox--accent">
              <span className="myReturns-statLabel">In progress</span>
              <strong className="myReturns-statValue">{activeCount}</strong>
            </div>
          </div>
        </header>

        {returns.length > 0 && (
          <section className="myReturns-toolbar" aria-label="Filter returns">
            <div className="myReturns-searchBox">
              <i
                className="bi bi-search myReturns-searchIcon"
                aria-hidden="true"
              />
              <input
                type="search"
                className="myReturns-searchInput"
                placeholder="Search by Return ID, Order ID, or status"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                aria-label="Search returns"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="myReturns-clearBtn"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                >
                  <i className="bi bi-x" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="myReturns-filterPills" role="tablist">
              {FILTER_OPTIONS.map((option) => {
                const isActive = statusFilter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`myReturns-filterPill ${
                      isActive ? "is-active" : ""
                    }`}
                    onClick={() => setStatusFilter(option.value)}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        <section className="myReturns-listSection" ref={listTopRef}>
          {returns.length === 0 ? (
            <div className="myReturns-emptyCard">
              <EmptyState
                title="No return requests"
                message="You have not raised any return requests yet."
                iconClassName="bi bi-arrow-return-left"
              />
            </div>
          ) : filteredReturns.length === 0 ? (
            <div className="myReturns-emptyCard">
              <div className="myReturns-emptyIconWrap" aria-hidden="true">
                <i className="bi bi-search" />
              </div>
              <h2 className="myReturns-emptyTitle">No matching returns</h2>
              <p className="myReturns-emptyText">
                Try clearing your search or switching the status filter.
              </p>
              <button
                type="button"
                className="myReturns-resetBtn"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("ALL");
                }}
              >
                RESET FILTERS
              </button>
            </div>
          ) : (
            <>
              <div className="myReturns-resultsMeta">
                Showing <strong>{rangeStart}</strong>–<strong>{rangeEnd}</strong>{" "}
                of <strong>{filteredReturns.length}</strong>{" "}
                {filteredReturns.length === 1 ? "return" : "returns"}
              </div>

              <div className="myReturns-list">
                {paginatedReturns.map((request) => {
                  const isExpanded = expandedReturnId === request.id;
                  const rawStatus = getStringValue(
                    request,
                    ["status", "returnStatus", "requestStatus"],
                    "Pending"
                  );
                  const displayStatus = formatStatusText(rawStatus);
                  const tone = getStatusTone(request);
                  const orderId = getStringValue(request, [
                    "orderId",
                    "orderNumber",
                  ]);

                  return (
                    <article className="myReturns-card" key={request.id}>
                      <div className="myReturns-cardHeader">
                        <div className="myReturns-statusGroup">
                          <span
                            className={`myReturns-statusDot myReturns-statusDot--${tone.modifier}`}
                            aria-hidden="true"
                          >
                            <i className={`bi ${tone.icon}`} />
                          </span>

                          <div className="myReturns-statusCopy">
                            <div className="myReturns-statusTop">
                              <span
                                className={`myReturns-statusLabel myReturns-statusLabel--${tone.modifier}`}
                              >
                                {displayStatus}
                              </span>
                              <span className="myReturns-returnId">
                                Return #{request.id}
                              </span>
                            </div>

                            <p className="myReturns-orderMeta">
                              Order ID:{" "}
                              <span className="myReturns-orderValue">
                                {orderId}
                              </span>
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          className={`myReturns-toggleBtn ${
                            isExpanded ? "is-expanded" : ""
                          }`}
                          onClick={() => handleToggleExpandedReturn(request.id)}
                          aria-expanded={isExpanded}
                        >
                          <span>
                            {isExpanded ? "Hide details" : "View full details"}
                          </span>
                          <i
                            className={`bi ${
                              isExpanded ? "bi-chevron-up" : "bi-chevron-down"
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      <div className="myReturns-cardBody">
                        <ReturnRequestCard
                          request={request}
                          mode="CUSTOMER"
                          isUpdating={updatingId === request.id}
                          onCancel={handleCancel}
                        />
                      </div>

                      {isExpanded && (
                        <div className="myReturns-expandedArea">
                          <div className="myReturns-expandedFull">
                            <CustomerReturnExperienceTimeline request={request} />
                          </div>

                          <div className="myReturns-summaryGrid">
                            <div className="myReturns-summaryCell">
                              <CustomerReturnQcSummaryCard request={request} />
                            </div>

                            <div className="myReturns-summaryCell">
                              <CustomerRefundStatusCard request={request} />
                            </div>

                            <div className="myReturns-summaryCell">
                              <CustomerCompensationPanel request={request} />
                            </div>
                          </div>

                          <div className="myReturns-expandedFull">
                            <CustomerReturnHelpPanel
                              request={request}
                              onContactSupport={() =>
                                handleContactSupport(request)
                              }
                              onRaiseIssue={() => handleRaiseIssue(request)}
                            />
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <nav
                  className="myReturns-pagination"
                  aria-label="Returns pagination"
                >
                  <button
                    type="button"
                    className="myReturns-pageBtn myReturns-pageBtn--nav"
                    onClick={() => handlePageChange(safeCurrentPage - 1)}
                    disabled={safeCurrentPage === 1}
                    aria-label="Previous page"
                  >
                    <i className="bi bi-chevron-left" aria-hidden="true" />
                    <span>Prev</span>
                  </button>

                  <div className="myReturns-pageNumbers">
                    {pageNumbers.map((page, index) =>
                      page === "..." ? (
                        <span
                          key={`ellipsis-${index}`}
                          className="myReturns-pageEllipsis"
                          aria-hidden="true"
                        >
                          ...
                        </span>
                      ) : (
                        <button
                          key={page}
                          type="button"
                          className={`myReturns-pageBtn ${
                            page === safeCurrentPage ? "is-active" : ""
                          }`}
                          onClick={() => handlePageChange(page)}
                          aria-current={
                            page === safeCurrentPage ? "page" : undefined
                          }
                        >
                          {page}
                        </button>
                      )
                    )}
                  </div>

                  <button
                    type="button"
                    className="myReturns-pageBtn myReturns-pageBtn--nav"
                    onClick={() => handlePageChange(safeCurrentPage + 1)}
                    disabled={safeCurrentPage === totalPages}
                    aria-label="Next page"
                  >
                    <span>Next</span>
                    <i className="bi bi-chevron-right" aria-hidden="true" />
                  </button>
                </nav>
              )}
            </>
          )}
        </section>
      </div>

      <CustomToastContainer toasts={toasts} onDismiss={dismissToast} />
    </main>
  );
};

export default MyReturnsPage;