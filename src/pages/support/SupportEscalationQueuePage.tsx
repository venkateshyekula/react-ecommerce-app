import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import SupportEscalationEvidencePanel from "../../components/support/SupportEscalationEvidencePanel";
import SupportEscalationResolutionGuide from "../../components/support/SupportEscalationResolutionGuide";
import SupportTeamPerformancePanel from "../../components/support/SupportTeamPerformancePanel";
import { useAuth } from "../../context/useAuth";
import { useToast } from "../../context/useToast";
import { couponRedemptionService } from "../../services/couponRedemptionService";
import { customerSupportService } from "../../services/customerSupportService";
import { orderService } from "../../services/orderService";
import { paymentTransactionService } from "../../services/paymentTransactionService";
import { refundService } from "../../services/refundService";
import { rewardService } from "../../services/rewardService";
import { supportEscalationService } from "../../services/supportEscalationService";
import { supportTeamService } from "../../services/supportTeamService";
import { walletService } from "../../services/walletService";
import type { CouponRedemption } from "../../types/couponRedemption";
import type { CustomerSupportTicket } from "../../types/customerSupport";
import type { Order } from "../../types/order";
import type { PaymentTransaction } from "../../types/payment";
import type { RefundRequest } from "../../types/refund";
import type { RewardTransaction } from "../../types/rewards";
import type {
  SupportEscalation,
  SupportEscalationPriority,
  SupportEscalationStatus,
  SupportEscalationTeam,
} from "../../types/supportEscalation";
import type {
  SupportTeamMember,
  SupportTeamMemberAvailability,
} from "../../types/supportTeam";
import type { WalletTransaction } from "../../types/wallet";
import {
  formatEscalationLabel,
  supportEscalationPriorityOptions,
  supportEscalationStatusOptions,
  supportEscalationTeamOptions,
} from "../../utils/supportEscalationUtils";
import { deriveMemberAvailability } from "../../utils/supportTeamMetricsUtils";
import { getSupportTeamTextGuidance } from "../../utils/supportTicketAccessUtils";

// Filter union types combining "ALL" with backend enum types
type EscalationStatusFilter = "ALL" | SupportEscalationStatus;
type EscalationTeamFilter = "ALL" | SupportEscalationTeam;
type EscalationPriorityFilter = "ALL" | SupportEscalationPriority;

type EscalationOwnershipFilter =
  | "ALL"
  | "MY_TEAM"
  | "ASSIGNED_TO_ME"
  | "UNASSIGNED";

type EscalationAvailabilityFilter = "ALL" | SupportTeamMemberAvailability;

// Per-escalation evidence payload loaded lazily when the agent clicks
// "Load Investigation Evidence" on a specific card.
interface EscalationEvidenceState {
  ticket: CustomerSupportTicket | null;
  relatedOrder: Order | null;
  paymentTransactions: PaymentTransaction[];
  walletTransactions: WalletTransaction[];
  rewardTransactions: RewardTransaction[];
  couponRedemptions: CouponRedemption[];
  refundRequests: RefundRequest[];
  isLoading: boolean;
}

/**
 * Maps SupportEscalationStatus union values to strict Myntra flat pill styles.
 * Valid statuses: OPEN | ASSIGNED | IN_PROGRESS | WAITING_FOR_EXTERNAL_TEAM | RESOLVED | CANCELLED
 */
const getEscalationStatusPillClass = (
  status: SupportEscalationStatus
): string => {
  if (status === "RESOLVED") {
    return "myn-sup-pill myn-sup-pill--teal";
  }
  if (
    status === "IN_PROGRESS" ||
    status === "ASSIGNED" ||
    status === "WAITING_FOR_EXTERNAL_TEAM"
  ) {
    return "myn-sup-pill myn-sup-pill--amber";
  }
  if (status === "OPEN" || status === "CANCELLED") {
    return "myn-sup-pill myn-sup-pill--pink";
  }
  return "myn-sup-pill";
};

/**
 * Maps SupportEscalationPriority union values to strict Myntra flat pill styles.
 * Valid priorities: LOW | MEDIUM | HIGH | URGENT
 */
const getEscalationPriorityPillClass = (
  priority: SupportEscalationPriority
): string => {
  if (priority === "URGENT" || priority === "HIGH") {
    return "myn-sup-pill myn-sup-pill--pink";
  }
  if (priority === "MEDIUM") {
    return "myn-sup-pill myn-sup-pill--amber";
  }
  return "myn-sup-pill";
};

// Dropdown option lists for ResponsiveDropdown (replaces native <select>)
const statusFilterOptions = [
  { value: "ALL", label: "All" },
  ...supportEscalationStatusOptions.map((option) => ({
    value: option.value,
    label: option.label,
  })),
];

const teamFilterOptions = [
  { value: "ALL", label: "All" },
  ...supportEscalationTeamOptions.map((option) => ({
    value: option.value,
    label: option.label,
  })),
];

const priorityFilterOptions = [
  { value: "ALL", label: "All" },
  ...supportEscalationPriorityOptions.map((option) => ({
    value: option.value,
    label: option.label,
  })),
];

const ownershipFilterOptions = [
  { value: "ALL", label: "All" },
  { value: "MY_TEAM", label: "My Team" },
  { value: "ASSIGNED_TO_ME", label: "Assigned to Me" },
  { value: "UNASSIGNED", label: "Unassigned" },
];

const availabilityFilterOptions = [
  { value: "ALL", label: "All" },
  { value: "AVAILABLE", label: "Available" },
  { value: "BUSY", label: "Busy" },
  { value: "AWAY", label: "Away" },
  { value: "OFFLINE", label: "Offline" },
  { value: "ON_LEAVE", label: "On Leave" },
];

const cardStatusOptions = supportEscalationStatusOptions.map((option) => ({
  value: option.value,
  label: option.label,
}));

const SupportEscalationQueuePage = () => {
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  // Core data lists fetched from JSON Server
  const [escalations, setEscalations] = useState<SupportEscalation[]>([]);
  const [teamMembers, setTeamMembers] = useState<SupportTeamMember[]>([]);
  const [currentTeamMember, setCurrentTeamMember] =
    useState<SupportTeamMember | null>(null);

  // Loading, mutation-in-progress, and error state
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [updatingEscalationId, setUpdatingEscalationId] =
    useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Active toolbar filter state
  const [searchText, setSearchText] = useState<string>("");
  const [statusFilter, setStatusFilter] =
    useState<EscalationStatusFilter>("ALL");
  const [teamFilter, setTeamFilter] = useState<EscalationTeamFilter>("ALL");
  const [priorityFilter, setPriorityFilter] =
    useState<EscalationPriorityFilter>("ALL");
  const [ownershipFilter, setOwnershipFilter] =
    useState<EscalationOwnershipFilter>("ALL");
  const [availabilityFilter, setAvailabilityFilter] =
    useState<EscalationAvailabilityFilter>("ALL");

  // Map of escalation.id -> loaded investigation evidence (drives downward panel)
  const [evidenceByEscalationId, setEvidenceByEscalationId] = useState<
    Record<string, EscalationEvidenceState>
  >({});

  /**
   * Fetches all escalations and support team members in parallel.
   * Called on initial mount and when the user clicks "Refresh".
   */
  const loadEscalations = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const [data, members] = await Promise.all([
        supportEscalationService.getEscalations(),
        supportTeamService.getTeamMembers(),
      ]);

      setEscalations(data);
      setTeamMembers(members);
    } catch {
      setErrorMessage(
        "Unable to load escalation queue. Please make sure JSON Server is running."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load initial queue data when page mounts
  useEffect(() => {
    void loadEscalations();
  }, [loadEscalations]);

  // Resolve the currently logged-in user's SupportTeamMember record
  // so team-specific defaults and metrics can be enabled.
  useEffect(() => {
    const loadCurrentTeamMember = async (): Promise<void> => {
      if (!currentUser) {
        setCurrentTeamMember(null);
        return;
      }

      try {
        const member = await supportTeamService.getMemberByUserId(
          currentUser.id
        );

        setCurrentTeamMember(member);
      } catch {
        setCurrentTeamMember(null);
      }
    };

    void loadCurrentTeamMember();
  }, [currentUser]);

  // Automatically scope Ownership filter to "MY_TEAM" when a team member logs in
  useEffect(() => {
    if (currentTeamMember) {
      setOwnershipFilter("MY_TEAM");
    }
  }, [currentTeamMember]);

  /**
   * Looks up the full SupportTeamMember profile for a given assignedToUserId.
   * Used by the availability filter to check live derived availability.
   */
  const getAssignedMember = useCallback(
    (assignedToUserId?: string | null): SupportTeamMember | null => {
      if (!assignedToUserId) {
        return null;
      }

      return (
        teamMembers.find((member) => member.userId === assignedToUserId) ?? null
      );
    },
    [teamMembers]
  );

  /**
   * Applies all toolbar filters (search, status, team, priority, ownership,
   * and assignee availability) to produce the visible escalation list.
   */
  const filteredEscalations = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();

    return escalations.filter((escalation) => {
      const matchesStatus =
        statusFilter === "ALL" || escalation.status === statusFilter;

      const matchesTeam =
        teamFilter === "ALL" || escalation.team === teamFilter;

      const matchesPriority =
        priorityFilter === "ALL" || escalation.priority === priorityFilter;

      const matchesOwnership =
        ownershipFilter === "ALL" ||
        (ownershipFilter === "MY_TEAM" &&
          currentTeamMember !== null &&
          escalation.team === currentTeamMember.teamCode) ||
        (ownershipFilter === "ASSIGNED_TO_ME" &&
          currentUser !== null &&
          escalation.assignedToUserId === currentUser.id) ||
        (ownershipFilter === "UNASSIGNED" && !escalation.assignedToUserId);

      const assignedMember = getAssignedMember(escalation.assignedToUserId);

      const matchesAvailability =
        availabilityFilter === "ALL" ||
        (assignedMember !== null &&
          deriveMemberAvailability(assignedMember) === availabilityFilter);

      const searchableText = [
        escalation.escalationId,
        escalation.ticketNumber,
        escalation.orderId ?? "",
        escalation.userName,
        escalation.team,
        escalation.status,
        escalation.priority,
        escalation.reason,
        escalation.assignedToName ?? "",
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      return (
        matchesStatus &&
        matchesTeam &&
        matchesPriority &&
        matchesOwnership &&
        matchesAvailability &&
        matchesSearch
      );
    });
  }, [
    escalations,
    searchText,
    statusFilter,
    teamFilter,
    priorityFilter,
    ownershipFilter,
    availabilityFilter,
    currentTeamMember,
    currentUser,
    getAssignedMember,
  ]);

  /**
   * Scopes team performance metrics to the current agent's team if present;
   * otherwise (e.g., Admin / general support) shows all team members.
   */
  const performanceMembers = useMemo(() => {
    if (!currentTeamMember) {
      return teamMembers;
    }

    return teamMembers.filter(
      (member) => member.teamCode === currentTeamMember.teamCode
    );
  }, [currentTeamMember, teamMembers]);

  /**
   * Lazily fetches cross-service investigation evidence for a single escalation:
   * ticket, linked order, payments, wallet, rewards, coupon redemptions, and refunds.
   * Filters records down to the relevant order/payment when an orderId exists.
   */
  const loadEscalationEvidence = async (
    escalation: SupportEscalation
  ): Promise<void> => {
    try {
      // Seed loading state so the panel renders immediately downward with a spinner
      setEvidenceByEscalationId((previousState) => ({
        ...previousState,
        [escalation.id]: {
          ticket: null,
          relatedOrder: null,
          paymentTransactions: [],
          walletTransactions: [],
          rewardTransactions: [],
          couponRedemptions: [],
          refundRequests: [],
          isLoading: true,
        },
      }));

      // Step 1: Locate the originating customer support ticket
      const tickets = await customerSupportService.getTickets();

      const ticket =
        tickets.find(
          (currentTicket) =>
            currentTicket.id === escalation.ticketDbId ||
            currentTicket.ticketId === escalation.ticketNumber
        ) ?? null;

      // Step 2: Fetch related order using escalation.orderId or fallback ticket.orderId
      let relatedOrder: Order | null = null;
      const orderId = escalation.orderId ?? ticket?.orderId;

      if (orderId) {
        relatedOrder = await orderService.getOrderByOrderId(orderId);
      }

      // Step 3: Fetch all financial & loyalty records for the customer in parallel
      const [
        userPaymentTransactions,
        userWalletTransactions,
        userRewardTransactions,
        userCouponRedemptions,
        userRefundRequests,
      ] = await Promise.all([
        paymentTransactionService.getTransactionsByUserId(escalation.userId),
        walletService.getTransactionsByUserId(escalation.userId),
        rewardService.getTransactionsByUserId(escalation.userId),
        couponRedemptionService.getRedemptionsByUserId(escalation.userId),
        refundService.getRefundRequestsByUserId(escalation.userId),
      ]);

      // Step 4: Narrow records to the related order (while keeping unlinked payment issues)
      const filteredPaymentTransactions = orderId
        ? userPaymentTransactions.filter(
            (transaction) =>
              transaction.orderId === orderId ||
              transaction.issueFlag === "ORDER_NOT_CREATED" ||
              transaction.issueFlag === "DUPLICATE_DEBIT" ||
              transaction.status === "REFUND_REQUIRED"
          )
        : userPaymentTransactions;

      const filteredWalletTransactions = orderId
        ? userWalletTransactions.filter(
            (transaction) => transaction.orderId === orderId
          )
        : userWalletTransactions;

      const filteredRewardTransactions = orderId
        ? userRewardTransactions.filter(
            (transaction) => transaction.orderId === orderId
          )
        : userRewardTransactions;

      const filteredCouponRedemptions = orderId
        ? userCouponRedemptions.filter(
            (redemption) => redemption.orderId === orderId
          )
        : userCouponRedemptions;

      // Match refunds by orderId, by paymentId, or unlinked payment issue
      const paymentIds = new Set(
        filteredPaymentTransactions.map((transaction) => transaction.paymentId)
      );

      const filteredRefundRequests = userRefundRequests.filter(
        (refundRequest) => {
          const matchesOrder =
            Boolean(orderId) && refundRequest.orderId === orderId;

          const matchesPayment = paymentIds.has(refundRequest.paymentId);

          const matchesUnlinkedIssue =
            !refundRequest.orderId &&
            filteredPaymentTransactions.some(
              (transaction) =>
                transaction.paymentId === refundRequest.paymentId &&
                (transaction.issueFlag === "ORDER_NOT_CREATED" ||
                  transaction.issueFlag === "DUPLICATE_DEBIT" ||
                  transaction.status === "REFUND_REQUIRED")
            );

          return matchesOrder || matchesPayment || matchesUnlinkedIssue;
        }
      );

      // Step 5: Store resolved evidence and turn off panel loading flag
      setEvidenceByEscalationId((previousState) => ({
        ...previousState,
        [escalation.id]: {
          ticket,
          relatedOrder,
          paymentTransactions: filteredPaymentTransactions,
          walletTransactions: filteredWalletTransactions,
          rewardTransactions: filteredRewardTransactions,
          couponRedemptions: filteredCouponRedemptions,
          refundRequests: filteredRefundRequests,
          isLoading: false,
        },
      }));
    } catch {
      // Clear loading state on failure and alert the agent via toast
      setEvidenceByEscalationId((previousState) => ({
        ...previousState,
        [escalation.id]: {
          ticket: null,
          relatedOrder: null,
          paymentTransactions: [],
          walletTransactions: [],
          rewardTransactions: [],
          couponRedemptions: [],
          refundRequests: [],
          isLoading: false,
        },
      }));

      showToast(
        "Evidence load failed",
        "Unable to load escalation investigation evidence.",
        "warning"
      );
    }
  };

  /**
   * Collapses/removes the loaded evidence panel for a specific escalation.
   */
  const handleHideEscalationEvidence = (escalationId: string): void => {
    setEvidenceByEscalationId((previousState) => {
      const nextState = { ...previousState };
      delete nextState[escalationId];
      return nextState;
    });
  };

  /**
   * Assigns an unassigned escalation to the currently logged-in support agent
   * and updates the local list with the server response.
   */
  const handleAssignToMe = async (
    escalation: SupportEscalation
  ): Promise<void> => {
    if (!currentUser) {
      showToast(
        "Login required",
        "Please login as support agent to assign escalation.",
        "warning"
      );
      return;
    }

    try {
      setUpdatingEscalationId(escalation.id);

      const updatedEscalation =
        await supportEscalationService.assignEscalationToMember({
          escalation,
          assignedToUserId: currentUser.id,
          assignedToName: currentUser.name,
          updatedByName: currentUser.name,
        });

      setEscalations((previousEscalations) =>
        previousEscalations.map((currentEscalation) =>
          currentEscalation.id === updatedEscalation.id
            ? updatedEscalation
            : currentEscalation
        )
      );

      showToast(
        "Escalation assigned",
        `Escalation ${updatedEscalation.escalationId} is assigned to you.`,
        "success"
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to assign escalation.";

      showToast("Assignment failed", message, "danger");
    } finally {
      setUpdatingEscalationId("");
    }
  };

  /**
   * Persists a new escalation status from the card's status dropdown
   * and replaces the updated record in local state.
   */
  const handleStatusChange = async ({
    escalation,
    status,
  }: {
    escalation: SupportEscalation;
    status: SupportEscalationStatus;
  }): Promise<void> => {
    if (!currentUser) {
      return;
    }

    try {
      setUpdatingEscalationId(escalation.id);

      const updatedEscalation =
        await supportEscalationService.updateEscalationStatus({
          escalation,
          status,
          updatedByName: currentUser.name,
        });

      setEscalations((previousEscalations) =>
        previousEscalations.map((currentEscalation) =>
          currentEscalation.id === updatedEscalation.id
            ? updatedEscalation
            : currentEscalation
        )
      );

      showToast(
        "Escalation updated",
        `Escalation ${updatedEscalation.escalationId} status updated.`,
        "success"
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to update escalation status.";

      showToast("Update failed", message, "danger");
    } finally {
      setUpdatingEscalationId("");
    }
  };

  /**
   * Returns the team-specific resolution note guidance text for display on the card.
   */
  const getEscalationResolutionPlaceholder = (
    teamCode: SupportEscalationTeam
  ): string => {
    return getSupportTeamTextGuidance(teamCode).resolutionNotePlaceholder;
  };

  /**
   * Resets all toolbar filters back to their default state
   * (keeping "MY_TEAM" for specialized team members).
   */
  const handleClearFilters = (): void => {
    setSearchText("");
    setStatusFilter("ALL");
    setTeamFilter("ALL");
    setPriorityFilter("ALL");
    setOwnershipFilter(currentTeamMember ? "MY_TEAM" : "ALL");
    setAvailabilityFilter("ALL");
  };

  // Enables/disables the "Clear Filters" button based on whether any filter differs from default
  const hasActiveFilters =
    searchText.trim().length > 0 ||
    statusFilter !== "ALL" ||
    teamFilter !== "ALL" ||
    priorityFilter !== "ALL" ||
    ownershipFilter !== (currentTeamMember ? "MY_TEAM" : "ALL") ||
    availabilityFilter !== "ALL";

  if (isLoading) {
    return <Loader message="Loading escalation queue..." />;
  }

  return (
    <div>
      {/* Page header with manual refresh trigger */}
      <div className="myn-sup-page-header">
        <div>
          <h1 className="myn-sup-page-title">Support Escalation Queue</h1>
          <p className="myn-sup-page-subtitle">
            Track escalated tickets across payment, refund, delivery, seller,
            wallet, coupon, and operations teams.
          </p>
        </div>

        <button
          type="button"
          className="myn-sup-btn"
          onClick={() => void loadEscalations()}
        >
          <i className="bi bi-arrow-clockwise" aria-hidden="true" />
          Refresh
        </button>
      </div>

      {/* API / network error banner */}
      {errorMessage ? (
        <div
          className="myn-sup-notice myn-sup-notice--danger myn-sup-mb-3"
          role="alert"
        >
          <i className="bi bi-exclamation-circle" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      {/* Info banner shown when a specialized team member logs in */}
      {currentTeamMember ? (
        <div
          className="myn-sup-notice myn-sup-notice--info myn-sup-mb-3"
          role="alert"
        >
          <i className="bi bi-shield-check" aria-hidden="true" />
          <span>
            <strong>Team queue enabled.</strong> Defaulting to My Team
            escalations for <strong>{currentTeamMember.teamCode}</strong>. You
            can change the Ownership filter if needed.
          </span>
        </div>
      ) : null}

      {/* Multi-criteria filter toolbar */}
      <div className="myn-sup-toolbar">
        <div className="myn-sup-filter-grid myn-sup-filter-grid--esc">
          <div className="myn-sup-field myn-sup-filter-span-2">
            <label htmlFor="esc-search" className="myn-sup-label">
              Search
            </label>
            <input
              id="esc-search"
              className="myn-sup-input"
              placeholder="Escalation, ticket, order, customer"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>

          <div className="myn-sup-field">
            <label className="myn-sup-label">Status</label>
            <ResponsiveDropdown
              options={statusFilterOptions}
              value={statusFilter}
              onChange={(val) => setStatusFilter(val as EscalationStatusFilter)}
              placeholder="All"
            />
          </div>

          <div className="myn-sup-field">
            <label className="myn-sup-label">Team</label>
            <ResponsiveDropdown
              options={teamFilterOptions}
              value={teamFilter}
              onChange={(val) => setTeamFilter(val as EscalationTeamFilter)}
              placeholder="All"
            />
          </div>

          <div className="myn-sup-field">
            <label className="myn-sup-label">Priority</label>
            <ResponsiveDropdown
              options={priorityFilterOptions}
              value={priorityFilter}
              onChange={(val) =>
                setPriorityFilter(val as EscalationPriorityFilter)
              }
              placeholder="All"
            />
          </div>

          <div className="myn-sup-field">
            <label className="myn-sup-label">Ownership</label>
            <ResponsiveDropdown
              options={ownershipFilterOptions}
              value={ownershipFilter}
              onChange={(val) =>
                setOwnershipFilter(val as EscalationOwnershipFilter)
              }
              placeholder="All"
            />
          </div>

          <div className="myn-sup-field">
            <label className="myn-sup-label">Availability</label>
            <ResponsiveDropdown
              options={availabilityFilterOptions}
              value={availabilityFilter}
              onChange={(val) =>
                setAvailabilityFilter(val as EscalationAvailabilityFilter)
              }
              placeholder="All"
            />
          </div>

          <div className="myn-sup-field">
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
      </div>

      {/* Team workload & performance summary panel */}
      <div className="myn-sup-mb-3">
        <SupportTeamPerformancePanel
          members={performanceMembers}
          escalations={filteredEscalations}
          title={
            currentTeamMember
              ? "My Team Performance"
              : "Support Team Performance"
          }
        />
      </div>

      {/* Escalation cards list (or empty state when filters match zero rows) */}
      {filteredEscalations.length === 0 ? (
        <EmptyState
          title="No escalations found"
          message="No escalations match the selected filters."
          iconClassName="bi bi-exclamation-diamond"
        />
      ) : (
        <div className="myn-sup-stack">
          {filteredEscalations.map((escalation) => {
            const evidence = evidenceByEscalationId[escalation.id];

            return (
              <article className="myn-sup-esc-card" key={escalation.id}>
                {/* Card Header: Escalation ID, team name, ticket/order link, status & priority pills */}
                <div className="myn-sup-esc-head">
                  <div>
                    <span className="myn-sup-pill">
                      {escalation.escalationId}
                    </span>

                    <h2 className="myn-sup-esc-title">
                      {formatEscalationLabel(escalation.team)}
                    </h2>

                    <p className="myn-sup-esc-sub">
                      Ticket: <strong>{escalation.ticketNumber}</strong>
                      {escalation.orderId
                        ? ` · Order: ${escalation.orderId}`
                        : ""}
                    </p>
                  </div>

                  <div className="myn-sup-esc-badges">
                    <span
                      className={getEscalationStatusPillClass(
                        escalation.status
                      )}
                    >
                      {formatEscalationLabel(escalation.status)}
                    </span>

                    <span
                      className={getEscalationPriorityPillClass(
                        escalation.priority
                      )}
                    >
                      {formatEscalationLabel(escalation.priority)}
                    </span>
                  </div>
                </div>

                {/* Escalation reason text */}
                <p className="myn-sup-esc-reason">{escalation.reason}</p>

                {/* Team-specific SOP guide & resolution note hint */}
                <SupportEscalationResolutionGuide team={escalation.team} />

                <div className="myn-sup-esc-guide-note">
                  <strong>Resolution note guidance:</strong>{" "}
                  {getEscalationResolutionPlaceholder(escalation.team)}
                </div>

                {/* Investigation Evidence toggle in its original position,
                    with the panel expanding DOWNWARD directly beneath the button */}
                <div className="myn-sup-mb-3">
                  {evidence ? (
                    <>
                      <div className="myn-sup-esc-evidence-bar">
                        <button
                          type="button"
                          className="myn-sup-btn myn-sup-btn--sm"
                          onClick={() =>
                            handleHideEscalationEvidence(escalation.id)
                          }
                        >
                          <i className="bi bi-eye-slash" aria-hidden="true" />
                          Hide Investigation Evidence
                        </button>
                      </div>

                      <div className="myn-sup-esc-evidence-down">
                        <SupportEscalationEvidencePanel
                          escalation={escalation}
                          ticket={evidence.ticket}
                          relatedOrder={evidence.relatedOrder}
                          paymentTransactions={evidence.paymentTransactions}
                          walletTransactions={evidence.walletTransactions}
                          rewardTransactions={evidence.rewardTransactions}
                          couponRedemptions={evidence.couponRedemptions}
                          refundRequests={evidence.refundRequests}
                          isLoading={evidence.isLoading}
                        />
                      </div>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="myn-sup-btn myn-sup-btn--primary myn-sup-btn--sm"
                      onClick={() => void loadEscalationEvidence(escalation)}
                    >
                      <i className="bi bi-search" aria-hidden="true" />
                      Load Investigation Evidence
                    </button>
                  )}
                </div>

                {/* Customer, assignee, and timestamp metadata grid */}
                <div className="myn-sup-esc-meta">
                  <div className="myn-sup-esc-meta-item">
                    <span className="myn-sup-esc-meta-label">Customer</span>
                    <span className="myn-sup-esc-meta-value">
                      {escalation.userName}
                    </span>
                  </div>

                  <div className="myn-sup-esc-meta-item">
                    <span className="myn-sup-esc-meta-label">Assigned To</span>
                    <span className="myn-sup-esc-meta-value">
                      {escalation.assignedToName ?? "Unassigned"}
                    </span>
                  </div>

                  <div className="myn-sup-esc-meta-item">
                    <span className="myn-sup-esc-meta-label">Created</span>
                    <span className="myn-sup-esc-meta-value">
                      {new Date(escalation.createdAt).toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="myn-sup-esc-meta-item">
                    <span className="myn-sup-esc-meta-label">Updated</span>
                    <span className="myn-sup-esc-meta-value">
                      {new Date(escalation.updatedAt).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                {/* Saved resolution note banner (shown only after resolved) */}
                {escalation.resolutionNote ? (
                  <div className="myn-sup-notice myn-sup-notice--success myn-sup-mb-3">
                    <i className="bi bi-check-circle" aria-hidden="true" />
                    <span>
                      <strong>Resolution:</strong> {escalation.resolutionNote}
                    </span>
                  </div>
                ) : null}

                {/* Action bar: View Tickets, Assign to Me, Status dropdown */}
                <div className="myn-sup-esc-actions">
                  <Link
                    to="/support/tickets"
                    className="myn-sup-btn myn-sup-btn--sm"
                  >
                    <i className="bi bi-ticket-detailed" aria-hidden="true" />
                    View Tickets
                  </Link>

                  <button
                    type="button"
                    className="myn-sup-btn myn-sup-btn--sm"
                    disabled={
                      updatingEscalationId === escalation.id ||
                      Boolean(escalation.assignedToUserId)
                    }
                    onClick={() => void handleAssignToMe(escalation)}
                  >
                    Assign to Me
                  </button>

                  {updatingEscalationId === escalation.id ? (
                    <span
                      className="myn-sup-spinner"
                      role="status"
                      aria-label="Updating escalation"
                    />
                  ) : (
                    <div className="myn-sup-esc-status-wrap">
                      <ResponsiveDropdown
                        options={cardStatusOptions}
                        value={escalation.status}
                        onChange={(val) =>
                          void handleStatusChange({
                            escalation,
                            status: val as SupportEscalationStatus,
                          })
                        }
                        placeholder="Update Status"
                      />
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SupportEscalationQueuePage;