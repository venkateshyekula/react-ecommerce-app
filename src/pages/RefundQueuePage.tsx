import { useCallback, useEffect, useMemo, useState } from "react";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import ResponsiveDropdown from "../components/common/ResponsiveDropdown";
import RefundRequestCard from "../components/support/RefundRequestCard";
import "../components/support/SupportLayout.css";
import { useAuth } from "../context/useAuth";
import { useToast } from "../context/useToast";
import { paymentTransactionService } from "../services/paymentTransactionService";
import { refundService } from "../services/refundService";
import { supportTeamService } from "../services/supportTeamService";
import type { RefundRequest, RefundStatus } from "../types/refund";
import type { SupportEscalationTeam } from "../types/supportEscalation";
import type { SupportTeamMember } from "../types/supportTeam";
import {
  formatRefundStatusLabel,
  refundStatusOptions,
} from "../utils/refundWorkflowUtils";

type RefundStatusFilter = "ALL" | RefundStatus;
type RefundTeamFilter = "ALL" | SupportEscalationTeam;
type RefundCreatedByFilter = "ALL" | "SYSTEM" | "SUPPORT" | "ADMIN";

const teamFilterOptions: Array<{ value: RefundTeamFilter; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "REFUND_TEAM", label: "Refund Team" },
  { value: "PAYMENT_FINANCE", label: "Payment Finance" },
];

const createdByFilterOptions: Array<{
  value: RefundCreatedByFilter;
  label: string;
}> = [
  { value: "ALL", label: "All" },
  { value: "SYSTEM", label: "System" },
  { value: "SUPPORT", label: "Support" },
  { value: "ADMIN", label: "Admin" },
];

const RefundQueuePage = () => {
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  // Queue data & team-scoping state
  const [refundRequests, setRefundRequests] = useState<RefundRequest[]>([]);
  const [currentTeamMember, setCurrentTeamMember] =
    useState<SupportTeamMember | null>(null);

  // Request lifecycle flags
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [updatingRefundId, setUpdatingRefundId] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Filter toolbar state
  const [searchText, setSearchText] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<RefundStatusFilter>("ALL");
  const [teamFilter, setTeamFilter] = useState<RefundTeamFilter>("ALL");
  const [createdByFilter, setCreatedByFilter] =
    useState<RefundCreatedByFilter>("ALL");

  // Fetch all refund requests for the queue.
  const loadRefundQueue = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const data = await refundService.getRefundRequests();
      setRefundRequests(data);
    } catch {
      setErrorMessage(
        "Unable to load refund queue. Please make sure JSON Server is running.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRefundQueue();
  }, [loadRefundQueue]);

  // Resolve whether the signed-in support user belongs to a restricted internal team.
  useEffect(() => {
    let isMounted = true;

    const loadCurrentTeamMember = async (): Promise<void> => {
      if (!currentUser || currentUser.role !== "SUPPORT") {
        if (isMounted) setCurrentTeamMember(null);
        return;
      }

      try {
        const member = await supportTeamService.getMemberByUserId(
          currentUser.id,
        );
        if (isMounted) setCurrentTeamMember(member);
      } catch {
        if (isMounted) setCurrentTeamMember(null);
      }
    };

    void loadCurrentTeamMember();

    return () => {
      isMounted = false;
    };
  }, [currentUser]);

  const isAdmin = currentUser?.role === "ADMIN";
  const isSupport = currentUser?.role === "SUPPORT";
  const isRefundTeamMember = currentTeamMember?.teamCode === "REFUND_TEAM";
  const isPaymentFinanceMember =
    currentTeamMember?.teamCode === "PAYMENT_FINANCE";

  const canViewAllRefunds =
    isAdmin || (isSupport && currentTeamMember === null);

  // Apply role/team access scope before user-selected filters.
  const scopedRefundRequests = useMemo(() => {
    if (canViewAllRefunds) {
      return refundRequests;
    }

    if (isRefundTeamMember) {
      return refundRequests.filter(
        (refund) => refund.assignedTeam === "REFUND_TEAM",
      );
    }

    if (isPaymentFinanceMember) {
      return refundRequests.filter(
        (refund) => refund.assignedTeam === "PAYMENT_FINANCE",
      );
    }

    return [];
  }, [
    refundRequests,
    canViewAllRefunds,
    isRefundTeamMember,
    isPaymentFinanceMember,
  ]);

  // Filter scoped requests by status, team, creator, and search query.
  const filteredRefundRequests = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();

    return scopedRefundRequests.filter((refund) => {
      const matchesStatus =
        statusFilter === "ALL" || refund.status === statusFilter;
      const matchesTeam =
        teamFilter === "ALL" || refund.assignedTeam === teamFilter;
      const matchesCreatedBy =
        createdByFilter === "ALL" || refund.createdBy === createdByFilter;

      if (!matchesStatus || !matchesTeam || !matchesCreatedBy) {
        return false;
      }

      if (!normalizedSearch) {
        return true;
      }

      const searchableText = [
        refund.refundId,
        refund.paymentId,
        refund.orderId ?? "",
        refund.userId,
        refund.userName ?? "",
        refund.reason,
        refund.assignedTeam,
        refund.gatewayRefundReferenceId ?? "",
        refund.resolutionNote ?? "",
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedSearch);
    });
  }, [
    scopedRefundRequests,
    searchText,
    statusFilter,
    teamFilter,
    createdByFilter,
  ]);

  // Aggregate status KPIs and total monetary exposure.
  const summary = useMemo(() => {
    return {
      total: scopedRefundRequests.length,
      pendingReview: scopedRefundRequests.filter(
        (refund) =>
          refund.status === "PENDING_REVIEW" || refund.status === "PENDING",
      ).length,
      initiated: scopedRefundRequests.filter(
        (refund) => refund.status === "INITIATED",
      ).length,
      processing: scopedRefundRequests.filter(
        (refund) => refund.status === "PROCESSING",
      ).length,
      completed: scopedRefundRequests.filter(
        (refund) => refund.status === "COMPLETED",
      ).length,
      failed: scopedRefundRequests.filter(
        (refund) => refund.status === "FAILED",
      ).length,
      totalAmount: scopedRefundRequests.reduce(
        (total, refund) => total + refund.amount,
        0,
      ),
    };
  }, [scopedRefundRequests]);

  // Normalized options array for the Status ResponsiveDropdown.
  const statusDropdownOptions = useMemo(
    () => [
      { value: "ALL", label: "All" },
      ...refundStatusOptions.map((option: { value: string; label: string }) => ({
        value: option.value,
        label: option.label,
      })),
    ],
    [],
  );

  // Transition refund status and synchronize linked payment transaction state.
  const handleUpdateRefundStatus = async ({
    refund,
    status,
    gatewayRefundReferenceId,
    resolutionNote,
  }: {
    refund: RefundRequest;
    status: RefundStatus;
    gatewayRefundReferenceId?: string;
    resolutionNote?: string;
  }): Promise<void> => {
    try {
      setUpdatingRefundId(refund.id);

      let updatedRefund: RefundRequest;

      if (status === "INITIATED") {
        updatedRefund = await refundService.markRefundRequestInitiated({
          refundRequest: refund,
          resolutionNote,
        });

        const payment =
          await paymentTransactionService.getTransactionByPaymentId(
            refund.paymentId,
          );

        if (payment) {
          await paymentTransactionService.markRefundInitiated({
            transactionDbId: payment.id,
            refundId: refund.refundId,
          });
        }
      } else if (status === "PROCESSING") {
        updatedRefund = await refundService.markRefundRequestProcessing({
          refundRequest: refund,
          resolutionNote,
        });
      } else if (status === "COMPLETED") {
        updatedRefund = await refundService.markRefundRequestCompleted({
          refundRequest: refund,
          gatewayRefundReferenceId:
            gatewayRefundReferenceId ?? `GATEWAY-RFND-${refund.refundId}`,
          resolutionNote:
            resolutionNote ??
            "Refund completed and confirmed with gateway reference.",
        });

        const payment =
          await paymentTransactionService.getTransactionByPaymentId(
            refund.paymentId,
          );

        if (payment) {
          await paymentTransactionService.markRefundCompleted({
            transactionDbId: payment.id,
            refundId: refund.refundId,
          });
        }
      } else if (status === "FAILED") {
        updatedRefund = await refundService.markRefundRequestFailed({
          refundRequest: refund,
          resolutionNote:
            resolutionNote ?? "Refund failed during gateway processing.",
        });

        const payment =
          await paymentTransactionService.getTransactionByPaymentId(
            refund.paymentId,
          );

        if (payment) {
          await paymentTransactionService.updateTransaction(payment.id, {
            refundStatus: "FAILED",
          });
        }
      } else {
        updatedRefund = await refundService.updateRefundRequest(refund.id, {
          status,
          gatewayRefundReferenceId,
          resolutionNote,
        });
      }

      setRefundRequests((previousRefunds) =>
        previousRefunds.map((currentRefund) =>
          currentRefund.id === updatedRefund.id ? updatedRefund : currentRefund,
        ),
      );

      showToast(
        "Refund updated",
        `Refund ${updatedRefund.refundId} moved to ${formatRefundStatusLabel(
          updatedRefund.status,
        )}.`,
        "success",
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to update refund request.";

      showToast("Refund update failed", message, "danger");
    } finally {
      setUpdatingRefundId("");
    }
  };

  const handleClearFilters = (): void => {
    setSearchText("");
    setStatusFilter("ALL");
    setTeamFilter("ALL");
    setCreatedByFilter("ALL");
  };

  const hasActiveFilters =
    searchText.trim().length > 0 ||
    statusFilter !== "ALL" ||
    teamFilter !== "ALL" ||
    createdByFilter !== "ALL";

  if (isLoading) {
    return (
      <main className="myn-sup-rfq-page">
        <Loader message="Loading refund queue..." />
      </main>
    );
  }

  return (
    <main className="myn-sup-rfq-page">
      {/* Page header & refresh trigger */}
      <header className="myn-sup-rfq-header">
        <div>
          <h1 className="myn-sup-rfq-title">Refund Queue</h1>
          <p className="myn-sup-rfq-subtitle">
            Review, initiate, process, complete, or fail refund requests created
            by payment and order workflows.
          </p>
        </div>

        <button
          type="button"
          className="myn-sup-btn is-outline"
          onClick={() => void loadRefundQueue()}
        >
          <i className="bi bi-arrow-clockwise" />
          Refresh
        </button>
      </header>

      {errorMessage ? (
        <div className="myn-sup-tkt-banner is-danger" role="alert">
          <i className="bi bi-exclamation-circle" />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      {currentTeamMember ? (
        <div className="myn-sup-tkt-banner is-info" role="alert">
          <i className="bi bi-shield-check" />
          <div>
            <strong>Team scoped refund access enabled.</strong> You are viewing
            refund requests available for{" "}
            <strong>{currentTeamMember.teamCode}</strong>.
          </div>
        </div>
      ) : null}

      {/* 6-column refund status KPI row */}
      <section className="myn-sup-rfq-kpi-grid" aria-label="Refund summary">
        <div className="myn-sup-rfq-kpi">
          <span>Total</span>
          <strong>{summary.total}</strong>
        </div>
        <div className="myn-sup-rfq-kpi is-warning">
          <span>Pending</span>
          <strong>{summary.pendingReview}</strong>
        </div>
        <div className="myn-sup-rfq-kpi is-info">
          <span>Initiated</span>
          <strong>{summary.initiated}</strong>
        </div>
        <div className="myn-sup-rfq-kpi is-primary">
          <span>Processing</span>
          <strong>{summary.processing}</strong>
        </div>
        <div className="myn-sup-rfq-kpi is-success">
          <span>Completed</span>
          <strong>{summary.completed}</strong>
        </div>
        <div className="myn-sup-rfq-kpi is-danger">
          <span>Failed</span>
          <strong>{summary.failed}</strong>
        </div>
      </section>

      {/* Total Refund Amount summary bar */}
      <div className="myn-sup-rfq-total-bar">
        <span>Total Refund Amount</span>
        <strong>₹{summary.totalAmount.toLocaleString("en-IN")}</strong>
      </div>

      {/* Filter toolbar (Search + 3 ResponsiveDropdown filters + Clear) */}
      <section className="myn-sup-rfq-toolbar" aria-label="Refund filters">
        <div className="myn-sup-field">
          <label className="myn-sup-field-label">Search</label>
          <div className="myn-sup-tkt-search-wrap">
            <i className="bi bi-search" />
            <input
              className="myn-sup-input is-sm"
              placeholder="Refund, payment, order, customer, reference"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>
        </div>

        <div className="myn-sup-field">
          <label className="myn-sup-field-label">Status</label>
          <ResponsiveDropdown
            options={statusDropdownOptions}
            value={statusFilter}
            onChange={(val) => setStatusFilter(val as RefundStatusFilter)}
          />
        </div>

        <div className="myn-sup-field">
          <label className="myn-sup-field-label">Team</label>
          <ResponsiveDropdown
            options={teamFilterOptions}
            value={teamFilter}
            onChange={(val) => setTeamFilter(val as RefundTeamFilter)}
          />
        </div>

        <div className="myn-sup-field">
          <label className="myn-sup-field-label">Created By</label>
          <ResponsiveDropdown
            options={createdByFilterOptions}
            value={createdByFilter}
            onChange={(val) =>
              setCreatedByFilter(val as RefundCreatedByFilter)
            }
          />
        </div>

        <button
          type="button"
          className="myn-sup-btn is-sm is-outline"
          disabled={!hasActiveFilters}
          onClick={handleClearFilters}
        >
          Clear
        </button>
      </section>

      {/* Refund request cards grid */}
      {filteredRefundRequests.length === 0 ? (
        <EmptyState
          title="No refund requests found"
          message="No refund requests match the selected filters."
          iconClassName="bi bi-arrow-counterclockwise"
        />
      ) : (
        <div className="myn-sup-rfq-grid">
          {filteredRefundRequests.map((refund) => (
            <RefundRequestCard
              key={refund.id}
              refund={refund}
              isUpdating={updatingRefundId === refund.id}
              onUpdateStatus={handleUpdateRefundStatus}
            />
          ))}
        </div>
      )}
    </main>
  );
};

export default RefundQueuePage;