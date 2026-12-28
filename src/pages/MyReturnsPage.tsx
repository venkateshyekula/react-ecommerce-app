import "../styles/myReturns.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCustomToast } from "../components/common/useCustomToast";
import EmptyState from "../components/common/EmptyState";
import AccountLayout from "../components/layout/AccountLayout";
import Loader from "../components/common/Loader";
import CustomerCompensationPanel from "../components/returns/CustomerCompensationPanel";
import CustomerRefundStatusCard from "../components/returns/CustomerRefundStatusCard";
import CustomerReturnExperienceTimeline from "../components/returns/CustomerReturnExperienceTimeline";
import CustomerReturnHelpPanel from "../components/returns/CustomerReturnHelpPanel";
import CustomerReturnQcSummaryCard from "../components/returns/CustomerReturnQcSummaryCard";
import { useAuth } from "../context/useAuth";
import { returnRequestService } from "../services/returnRequestService";
import type { ReturnRequest } from "../types/returnRequest";

type StatusFilter = "ALL" | "ACTIVE" | "COMPLETED" | "CANCELLED";

const RETURNS_PER_PAGE = 5;

const STATUS_FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "ALL", label: "All Returns" },
  { value: "ACTIVE", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled / Rejected" },
];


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

const getPrimaryItemInfo = (
  request: ReturnRequest
): { title: string; image?: string } => {
  const source = request as unknown as Record<string, unknown>;

  const directTitle =
    (typeof source.productName === "string" && source.productName.trim()) ||
    (typeof source.itemName === "string" && source.itemName.trim()) ||
    (typeof source.title === "string" && source.title.trim()) ||
    "";

  const directImage =
    (typeof source.productImage === "string" && source.productImage.trim()) ||
    (typeof source.imageUrl === "string" && source.imageUrl.trim()) ||
    (typeof source.image === "string" && source.image.trim()) ||
    undefined;

  const items = Array.isArray(source.items)
    ? (source.items as Record<string, unknown>[])
    : [];

  const firstItem = items[0];

  const itemTitle =
    (firstItem &&
      ((typeof firstItem.productName === "string" &&
        firstItem.productName.trim()) ||
        (typeof firstItem.name === "string" && firstItem.name.trim()) ||
        (typeof firstItem.title === "string" && firstItem.title.trim()))) ||
    "";

  const itemImage =
    (firstItem &&
      ((typeof firstItem.productImage === "string" &&
        firstItem.productImage.trim()) ||
        (typeof firstItem.imageUrl === "string" && firstItem.imageUrl.trim()) ||
        (typeof firstItem.image === "string" && firstItem.image.trim()))) ||
    undefined;

  const extraCount = items.length > 1 ? ` + ${items.length - 1} more` : "";
  const resolvedTitle = `${directTitle || itemTitle || "Return Request"}${extraCount}`;

  return {
    title: resolvedTitle,
    image: directImage || itemImage,
  };
};

const formatStatusText = (status: string): string => {
  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const getStatusModifier = (
  request: ReturnRequest
): "success" | "danger" | "info" | "warning" | "neutral" => {
  const status = getStringValue(
    request,
    ["status", "returnStatus", "requestStatus"],
    "Pending"
  ).toUpperCase();

  if (["COMPLETED", "REFUND_COMPLETED", "REFUNDED", "CLOSED"].includes(status)) {
    return "success";
  }

  if (
    ["REJECTED", "CANCELLED", "QC_REJECTED", "QUALITY_CHECK_FAILED"].includes(
      status
    )
  ) {
    return "danger";
  }

  if (
    [
      "REFUND_INITIATED",
      "REFUND_PROCESSING",
      "QC_COMPLETED",
      "PROCESSING",
      "PICKUP_ASSIGNED",
      "PICKUP_SCHEDULED",
      "OUT_FOR_PICKUP",
      "PICKED_UP",
      "PICKUP_COMPLETED",
    ].includes(status)
  ) {
    return "info";
  }

  if (["REQUESTED", "PENDING", "QUALITY_CHECK_PENDING"].includes(status)) {
    return "warning";
  }

  return "neutral";
};

const canCancelRequest = (request: ReturnRequest): boolean => {
  const status = getStringValue(
    request,
    ["status", "returnStatus", "requestStatus"],
    ""
  ).toUpperCase();

  return [
    "REQUESTED",
    "PENDING",
    "APPROVED",
    "PICKUP_ASSIGNED",
    "PICKUP_SCHEDULED",
  ].includes(status);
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
    return ["COMPLETED", "REFUND_COMPLETED", "REFUNDED", "CLOSED"].includes(
      status
    );
  }

  if (filter === "CANCELLED") {
    return [
      "REJECTED",
      "CANCELLED",
      "QC_REJECTED",
      "QUALITY_CHECK_FAILED",
    ].includes(status);
  }

  return ![
    "COMPLETED",
    "REFUND_COMPLETED",
    "REFUNDED",
    "CLOSED",
    "REJECTED",
    "CANCELLED",
    "QC_REJECTED",
    "QUALITY_CHECK_FAILED",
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

const MyReturnsPage = () => {
  const { currentUser } = useAuth();
  const { showToast } = useCustomToast();

  const [returns, setReturns] = useState<ReturnRequest[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [updatingId, setUpdatingId] = useState<string>("");
  const [expandedReturnId, setExpandedReturnId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [confirmCancelId, setConfirmCancelId] = useState<string>("");
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);

  const isMounted = useRef<boolean>(true);
  const listTopRef = useRef<HTMLElement | null>(null);
  const filterDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent): void => {
      if (
        filterDropdownRef.current &&
        !filterDropdownRef.current.contains(event.target as Node)
      ) {
        setIsFilterOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsFilterOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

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
    async (request: ReturnRequest): Promise<void> => {
      try {
        setUpdatingId(request.id);

        const updated = await returnRequestService.cancelReturn({
          request,
        });

        if (isMounted.current) {
          setReturns((previousReturns) =>
            previousReturns.map((item) =>
              item.id === updated.id ? updated : item
            )
          );
          setConfirmCancelId("");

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
      const itemInfo = getPrimaryItemInfo(request);

      return (
        returnId.includes(query) ||
        orderId.includes(query) ||
        rawStatus.includes(query) ||
        itemInfo.title.toLowerCase().includes(query)
      );
    });
  }, [returns, searchQuery, statusFilter]);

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

  if (isLoading) {
    return (
      <AccountLayout>
      <div className="myReturns-page">
        <div className="myReturns-loaderWrap">
          <Loader message="Loading returns..." />
        </div>
      </div>
      </AccountLayout>
    );
  }

  return (
    <AccountLayout>
    <div className="myReturns-page">
      <div className="myReturns-inner">
        <header className="myReturns-header">
          <h1 className="myReturns-title">My Returns</h1>
          <p className="myReturns-subtitle">
            Track your return requests and refunds.
          </p>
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
                placeholder="Search by return ID, order ID, or status"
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

            <div className="myReturns-dropdown" ref={filterDropdownRef}>
              <button
                type="button"
                className={`myReturns-dropdown__trigger ${
                  isFilterOpen ? "is-open" : ""
                }`}
                onClick={() => setIsFilterOpen((prev) => !prev)}
                aria-haspopup="listbox"
                aria-expanded={isFilterOpen}
                aria-label="Filter returns by status"
              >
                <span className="myReturns-dropdown__label">
                  {STATUS_FILTER_OPTIONS.find((opt) => opt.value === statusFilter)
                    ?.label ?? "All Returns"}
                </span>
                <i
                  className={`bi bi-chevron-down myReturns-dropdown__chevron ${
                    isFilterOpen ? "is-open" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isFilterOpen && (
                <ul
                  className="myReturns-dropdown__menu"
                  role="listbox"
                  aria-label="Return status options"
                >
                  {STATUS_FILTER_OPTIONS.map((option) => {
                    const isSelected = statusFilter === option.value;
                    return (
                      <li key={option.value} role="none">
                        <button
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          className={`myReturns-dropdown__option ${
                            isSelected ? "is-selected" : ""
                          }`}
                          onClick={() => {
                            setStatusFilter(option.value);
                            setIsFilterOpen(false);
                          }}
                        >
                          <span>{option.label}</span>
                          {isSelected && (
                            <i
                              className="bi bi-check2 myReturns-dropdown__check"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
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
              <div className="myReturns-list">
                {paginatedReturns.map((request) => {
                  const isExpanded = expandedReturnId === request.id;
                  const rawStatus = getStringValue(
                    request,
                    ["status", "returnStatus", "requestStatus"],
                    "Pending"
                  );
                  const displayStatus = formatStatusText(rawStatus);
                  const statusMod = getStatusModifier(request);
                  const orderId = getStringValue(request, [
                    "orderId",
                    "orderNumber",
                  ]);
                  const itemInfo = getPrimaryItemInfo(request);
                  const cancellable = canCancelRequest(request);
                  const isConfirmingCancel = confirmCancelId === request.id;

                  return (
                    <article className="mr-card" key={request.id}>
                      <div className="mr-card__header">
                        <div className="mr-card__thumb" aria-hidden={!itemInfo.image}>
                          {itemInfo.image ? (
                            <img src={itemInfo.image} alt={itemInfo.title} />
                          ) : (
                            <i className="bi bi-box-seam" aria-hidden="true" />
                          )}
                        </div>

                        <div className="mr-card__info">
                          <h2 className="mr-card__product">{itemInfo.title}</h2>
                          <p className="mr-card__metaLine">
                            Return #{request.id}
                          </p>
                          <p className="mr-card__metaLine">Order #{orderId}</p>
                        </div>

                        <div className="mr-card__aside">
                          <span className={`mr-pill mr-pill--${statusMod} mr-pill--lg`}>
                            {displayStatus}
                          </span>

                          <button
                            type="button"
                            className="mr-card__toggle"
                            onClick={() => handleToggleExpandedReturn(request.id)}
                            aria-expanded={isExpanded}
                          >
                            <span>
                              {isExpanded ? "Hide Details" : "View Full Details"}
                            </span>
                            <i
                              className={`bi ${
                                isExpanded ? "bi-chevron-up" : "bi-chevron-down"
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="mr-card__expanded">
                          <div className="mr-card__stepperWrap">
                            <CustomerReturnExperienceTimeline request={request} />
                          </div>

                          <div className="mr-card__rows">
                            <CustomerReturnQcSummaryCard request={request} />
                            <CustomerRefundStatusCard request={request} />
                            <CustomerCompensationPanel request={request} />
                            <CustomerReturnHelpPanel
                              request={request}
                              onContactSupport={() =>
                                handleContactSupport(request)
                              }
                              onRaiseIssue={() => handleRaiseIssue(request)}
                            />
                          </div>

                          {cancellable && (
                            <div className="mr-card__cancelRow">
                              {isConfirmingCancel ? (
                                <div className="mr-card__cancelConfirm">
                                  <span>Cancel this return request?</span>
                                  <button
                                    type="button"
                                    className="mr-btn mr-btn--danger"
                                    disabled={updatingId === request.id}
                                    onClick={() => void handleCancel(request)}
                                  >
                                    {updatingId === request.id
                                      ? "Cancelling..."
                                      : "Confirm Cancel"}
                                  </button>
                                  <button
                                    type="button"
                                    className="mr-btn mr-btn--ghost"
                                    onClick={() => setConfirmCancelId("")}
                                  >
                                    Keep Return
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  className="mr-card__cancelLink"
                                  onClick={() => setConfirmCancelId(request.id)}
                                >
                                  Cancel Return Request
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>

              <div className="myReturns-footerBar">
                <div className="myReturns-resultsMeta">
                  Showing <strong>{rangeStart}</strong>–<strong>{rangeEnd}</strong>{" "}
                  of <strong>{filteredReturns.length}</strong>{" "}
                  {filteredReturns.length === 1 ? "return" : "returns"}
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
              </div>
            </>
          )}
        </section>
      </div>

    </div>
    </AccountLayout>
  );
};

export default MyReturnsPage;
