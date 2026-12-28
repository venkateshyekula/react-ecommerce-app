import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
} from "react";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import SupportAttachmentPreview from "../../components/support/SupportAttachmentPreview";
import SupportConversationThread from "../../components/support/SupportConversationThread";
import SupportInvestigationPanel from "../../components/support/SupportInvestigationPanel";
import SupportEscalationPanel from "../../components/support/SupportEscalationPanel";
import "../../components/support/SupportLayout.css";
import { useAuth } from "../../context/useAuth";
import { useCustomToast } from "../../context/useCustomToast";
import { customerSupportService } from "../../services/customerSupportService";
import { notificationService } from "../../services/notificationService";
import { couponRedemptionService } from "../../services/couponRedemptionService";
import { orderService } from "../../services/orderService";
import { paymentTransactionService } from "../../services/paymentTransactionService";
import { rewardService } from "../../services/rewardService";
import { walletService } from "../../services/walletService";
import { supportEscalationService } from "../../services/supportEscalationService";
import { supportTeamService } from "../../services/supportTeamService";
import { refundService } from "../../services/refundService";
import type { CouponRedemption } from "../../types/couponRedemption";
import type { Order } from "../../types/order";
import type { PaymentTransaction } from "../../types/payment";
import type { RewardTransaction } from "../../types/rewards";
import type { WalletTransaction } from "../../types/wallet";
import type { SupportTeamMember } from "../../types/supportTeam";
import type { RefundRequest } from "../../types/refund";
import type {
  CreateSupportEscalationPayload,
  SupportEscalation,
  SupportEscalationStatus,
  SupportEscalationTeam,
} from "../../types/supportEscalation";
import type {
  CustomerSupportTicket,
  SupportTicketAttachment,
  SupportTicketCategory,
  SupportTicketPriority,
  SupportTicketStatus,
} from "../../types/customerSupport";
import {
  createSupportTicketActivity,
  createSupportTicketMessage,
  getNextStatusAfterSupportReply,
  getTicketActivities,
  getTicketMessages,
} from "../../utils/supportTicketUtils";
import {
  createCustomerSupportReplyNotification,
  createCustomerTicketStatusNotification,
} from "../../utils/supportNotificationUtils";
import {
  buildSupportSlaSummary,
  calculateSlaDueAt,
  getSlaLabel,
  getSupportSlaState,
  getTicketSlaDueAt,
  normalizeSupportTicketSla,
  shouldAutoEscalateTicket,
} from "../../utils/supportSlaUtils";
import {
  convertFileToSupportAttachment,
  SUPPORT_ATTACHMENT_MAX_COUNT,
} from "../../utils/supportAttachmentUtils";
import {
  hasActiveEscalation,
  suggestEscalationTeam,
} from "../../utils/supportEscalationUtils";
import { buildSupportInvestigation } from "../../utils/supportInvestigationUtils";
import {
  getSupportTeamTextGuidance,
  getSupportTicketAccessPolicy,
} from "../../utils/supportTicketAccessUtils";

type TicketStatusFilter = "ALL" | SupportTicketStatus;
type TicketPriorityFilter = "ALL" | SupportTicketPriority;
type TicketCategoryFilter = "ALL" | SupportTicketCategory;

type TicketSlaFilter =
  | "ALL"
  | "OVERDUE"
  | "DUE_TODAY"
  | "BREACH_SOON"
  | "ESCALATED";

type SupportTimelineItemType =
  | "TICKET_CREATED"
  | "STATUS_UPDATE"
  | "CUSTOMER_MESSAGE"
  | "SUPPORT_MESSAGE"
  | "SYSTEM";

interface SupportTimelineItem {
  id: string;
  label: string;
  description: string;
  actorName: string;
  createdAt: string;
  type: SupportTimelineItemType;
}

const statusOptions: Array<{
  label: string;
  value: SupportTicketStatus;
}> = [
  { label: "Open", value: "OPEN" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "On Hold", value: "ON_HOLD" },
  { label: "Resolved", value: "RESOLVED" },
  { label: "Closed", value: "CLOSED" },
];

const categoryOptions: Array<{
  label: string;
  value: SupportTicketCategory;
}> = [
  { label: "Order", value: "ORDER" },
  { label: "Return / Refund", value: "RETURN_REFUND" },
  { label: "Payment", value: "PAYMENT" },
  { label: "Wallet / Rewards", value: "WALLET_REWARDS" },
  { label: "Coupon", value: "COUPON" },
  { label: "Account", value: "ACCOUNT" },
  { label: "Delivery", value: "DELIVERY" },
  { label: "Other", value: "OTHER" },
];

const priorityOptions: Array<{
  label: string;
  value: SupportTicketPriority;
}> = [
  { label: "Low", value: "LOW" },
  { label: "Medium", value: "MEDIUM" },
  { label: "High", value: "HIGH" },
  { label: "Urgent", value: "URGENT" },
];

const slaFilterOptions: Array<{
  label: string;
  value: TicketSlaFilter;
}> = [
  { label: "All", value: "ALL" },
  { label: "Overdue", value: "OVERDUE" },
  { label: "Due Today", value: "DUE_TODAY" },
  { label: "Breach Soon", value: "BREACH_SOON" },
  { label: "Escalated", value: "ESCALATED" },
];

const MIN_SUPPORT_REPLY_LENGTH = 2;
const MAX_SUPPORT_REPLY_LENGTH = 1500;
const MAX_INTERNAL_NOTE_LENGTH = 1000;

const validSupportStatuses = statusOptions.map((option) => option.value);

// Flat Myntra pill color mapping for ticket status values.
const getStatusPillClass = (status: SupportTicketStatus): string => {
  switch (status) {
    case "OPEN":
      return "is-warning";
    case "IN_PROGRESS":
      return "is-info";
    case "ON_HOLD":
      return "is-neutral";
    case "RESOLVED":
      return "is-success";
    case "CLOSED":
      return "is-dark";
    default:
      return "is-neutral";
  }
};

// Flat Myntra pill color mapping for ticket priority values.
const getPriorityPillClass = (priority: SupportTicketPriority): string => {
  switch (priority) {
    case "URGENT":
      return "is-danger";
    case "HIGH":
      return "is-warning";
    case "MEDIUM":
      return "is-info";
    case "LOW":
    default:
      return "is-neutral";
  }
};

// Flat Myntra pill color mapping for computed SLA state values.
const getSlaPillClass = (slaState: string): string => {
  switch (slaState) {
    case "OVERDUE":
      return "is-danger";
    case "DUE_TODAY":
      return "is-warning";
    case "BREACH_SOON":
      return "is-info";
    case "ON_TRACK":
    case "MET":
      return "is-success";
    default:
      return "is-neutral";
  }
};

const formatLabel = (value: string): string => {
  if (!value) {
    return "";
  }

  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

// Filters duplicate activity entries that mirror messages already shown in the timeline.
const isMessageLikeActivity = (label: string): boolean => {
  const normalizedLabel = label.toLowerCase();

  return (
    normalizedLabel.includes("support replied") ||
    normalizedLabel.includes("customer replied")
  );
};

// Merges ticket activities and messages into a deduplicated chronological timeline.
const getSupportTimelineItems = (
  ticket: CustomerSupportTicket,
): SupportTimelineItem[] => {
  const activityItems: SupportTimelineItem[] = getTicketActivities(ticket)
    .filter((activity) => !isMessageLikeActivity(activity.label))
    .map((activity) => ({
      id: `activity-${activity.id}`,
      label: activity.label,
      description: activity.description,
      actorName:
        activity.createdByRole === "SUPPORT"
          ? (ticket.assignedToSupportName ?? "Support Team")
          : activity.createdByRole === "CUSTOMER"
            ? ticket.userName
            : "ShopEase System",
      createdAt: activity.createdAt,
      type: activity.label.toLowerCase().includes("created")
        ? "TICKET_CREATED"
        : activity.label.toLowerCase().includes("status") ||
            activity.label.toLowerCase().includes("updated")
          ? "STATUS_UPDATE"
          : "SYSTEM",
    }));

  const messageItems: SupportTimelineItem[] = getTicketMessages(ticket).map(
    (message) => ({
      id: `message-${message.id}`,
      label:
        message.authorRole === "SUPPORT"
          ? "Support Agent Replied"
          : message.authorRole === "CUSTOMER"
            ? "Customer Replied"
            : "System Message",
      description: message.message,
      actorName: message.authorName,
      createdAt: message.createdAt,
      type:
        message.authorRole === "SUPPORT"
          ? "SUPPORT_MESSAGE"
          : message.authorRole === "CUSTOMER"
            ? "CUSTOMER_MESSAGE"
            : "SYSTEM",
    }),
  );

  const timelineItems = [...activityItems, ...messageItems].sort(
    (firstItem, secondItem) =>
      new Date(firstItem.createdAt).getTime() -
      new Date(secondItem.createdAt).getTime(),
  );

  const uniqueTimelineItems = new Map<string, SupportTimelineItem>();

  timelineItems.forEach((item) => {
    const uniqueKey = `${item.label}-${item.description}-${item.createdAt}`;

    if (!uniqueTimelineItems.has(uniqueKey)) {
      uniqueTimelineItems.set(uniqueKey, item);
    }
  });

  return Array.from(uniqueTimelineItems.values());
};

const getTimelineIconClass = (type: SupportTimelineItemType): string => {
  switch (type) {
    case "TICKET_CREATED":
      return "bi bi-ticket-detailed";
    case "CUSTOMER_MESSAGE":
      return "bi bi-person-lines-fill";
    case "SUPPORT_MESSAGE":
      return "bi bi-headset";
    case "STATUS_UPDATE":
      return "bi bi-arrow-repeat";
    case "SYSTEM":
    default:
      return "bi bi-info-circle";
  }
};

// Maps timeline items to collision-free .myn-sup-tl-* state and role classes.
const getTimelineStepClass = (
  type: SupportTimelineItemType,
  index: number,
  totalItems: number,
): string => {
  const stateClass = index === totalItems - 1 ? "is-active" : "is-completed";

  switch (type) {
    case "SUPPORT_MESSAGE":
      return `${stateClass} is-support`;
    case "CUSTOMER_MESSAGE":
      return `${stateClass} is-customer`;
    case "STATUS_UPDATE":
      return `${stateClass} is-status`;
    case "TICKET_CREATED":
      return `${stateClass} is-created`;
    case "SYSTEM":
    default:
      return `${stateClass} is-system`;
  }
};

const getTimelineStepDescription = (type: SupportTimelineItemType): string => {
  switch (type) {
    case "TICKET_CREATED":
      return "Support ticket has been created and is waiting for review.";
    case "SUPPORT_MESSAGE":
      return "Support team added a reply for the customer.";
    case "CUSTOMER_MESSAGE":
      return "Customer added more information to the ticket.";
    case "STATUS_UPDATE":
      return "Ticket status was updated by the support workflow.";
    case "SYSTEM":
    default:
      return "Ticket activity was recorded.";
  }
};

// Client-side validation executed before persisting status, reply, attachments, or internal notes.
const validateSupportTicketUpdate = ({
  selectedTicket,
  nextStatus,
  replyText,
  internalNote,
  attachmentCount,
}: {
  selectedTicket: CustomerSupportTicket;
  nextStatus: SupportTicketStatus;
  replyText: string;
  internalNote: string;
  attachmentCount: number;
}): string | null => {
  const trimmedReply = replyText.trim();
  const trimmedInternalNote = internalNote.trim();
  const statusChanged = selectedTicket.status !== nextStatus;
  const internalNoteChanged =
    (selectedTicket.internalNote ?? "") !== trimmedInternalNote;
  const hasReplyContent = trimmedReply.length > 0 || attachmentCount > 0;

  if (!validSupportStatuses.includes(nextStatus)) {
    return "Please select a valid ticket status.";
  }

  if (
    trimmedReply.length > 0 &&
    trimmedReply.length < MIN_SUPPORT_REPLY_LENGTH
  ) {
    return `Support reply should be at least ${MIN_SUPPORT_REPLY_LENGTH} characters.`;
  }

  if (trimmedReply.length > MAX_SUPPORT_REPLY_LENGTH) {
    return `Support reply should not exceed ${MAX_SUPPORT_REPLY_LENGTH} characters.`;
  }

  if (trimmedInternalNote.length > MAX_INTERNAL_NOTE_LENGTH) {
    return `Internal note should not exceed ${MAX_INTERNAL_NOTE_LENGTH} characters.`;
  }

  if (!statusChanged && !hasReplyContent && !internalNoteChanged) {
    return "Please update status, add a reply, attach evidence, or change the internal note before saving.";
  }

  if (
    nextStatus === "RESOLVED" &&
    !hasReplyContent &&
    !selectedTicket.supportReply
  ) {
    return "Please add a support reply before resolving the ticket.";
  }

  return null;
};

const SupportTicketsPage = () => {
  const { currentUser } = useAuth();
  const { showToast } = useCustomToast();

  // Ticket collection & selected detail state
  const [tickets, setTickets] = useState<CustomerSupportTicket[]>([]);
  const [selectedTicket, setSelectedTicket] =
    useState<CustomerSupportTicket | null>(null);

  // Filter toolbar state
  const [searchText, setSearchText] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<TicketStatusFilter>("ALL");
  const [priorityFilter, setPriorityFilter] =
    useState<TicketPriorityFilter>("ALL");
  const [categoryFilter, setCategoryFilter] =
    useState<TicketCategoryFilter>("ALL");
  const [slaFilter, setSlaFilter] = useState<TicketSlaFilter>("ALL");

  // Ticket update form state
  const [replyText, setReplyText] = useState<string>("");
  const [replyAttachments, setReplyAttachments] = useState<
    SupportTicketAttachment[]
  >([]);
  const [isDraggingAttachments, setIsDraggingAttachments] =
    useState<boolean>(false);
  const [internalNote, setInternalNote] = useState<string>("");
  const [nextStatus, setNextStatus] =
    useState<SupportTicketStatus>("IN_PROGRESS");

  // Request lifecycle flags
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [updatingTicketId, setUpdatingTicketId] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Investigation evidence loaded for the active ticket
  const [investigationOrder, setInvestigationOrder] = useState<Order | null>(
    null,
  );
  const [
    investigationPaymentTransactions,
    setInvestigationPaymentTransactions,
  ] = useState<PaymentTransaction[]>([]);
  const [investigationWalletTransactions, setInvestigationWalletTransactions] =
    useState<WalletTransaction[]>([]);
  const [investigationRewardTransactions, setInvestigationRewardTransactions] =
    useState<RewardTransaction[]>([]);
  const [investigationCouponRedemptions, setInvestigationCouponRedemptions] =
    useState<CouponRedemption[]>([]);
  const [investigationRefundRequests, setInvestigationRefundRequests] =
    useState<RefundRequest[]>([]);
  const [isInvestigationLoading, setIsInvestigationLoading] =
    useState<boolean>(false);

  // Escalations & dedicated team-member scoping state
  const [ticketEscalations, setTicketEscalations] = useState<
    SupportEscalation[]
  >([]);
  const [isEscalationLoading, setIsEscalationLoading] =
    useState<boolean>(false);
  const [isEscalationSaving, setIsEscalationSaving] = useState<boolean>(false);
  const [currentTeamMember, setCurrentTeamMember] =
    useState<SupportTeamMember | null>(null);
  const [teamScopedTicketIds, setTeamScopedTicketIds] = useState<Set<string>>(
    new Set(),
  );

  // Fetch all tickets, normalize SLA fields, and sort newest first.
  const loadTickets = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const data = await customerSupportService.getTickets();
      const normalizedTickets = data.map((ticket) =>
        normalizeSupportTicketSla(ticket),
      );

      setTickets(
        [...normalizedTickets].sort(
          (first, second) =>
            new Date(second.createdAt).getTime() -
            new Date(first.createdAt).getTime(),
        ),
      );
    } catch {
      setErrorMessage(
        "Unable to load support tickets. Please make sure JSON Server is running.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const resetInvestigationDetails = useCallback((): void => {
    setInvestigationOrder(null);
    setInvestigationPaymentTransactions([]);
    setInvestigationWalletTransactions([]);
    setInvestigationRewardTransactions([]);
    setInvestigationCouponRedemptions([]);
    setInvestigationRefundRequests([]);
  }, []);

  // Load linked order, payment, wallet, reward, coupon, and refund records for a selected ticket.
  const loadInvestigationDetails = useCallback(
    async (ticket: CustomerSupportTicket): Promise<void> => {
      try {
        setIsInvestigationLoading(true);
        resetInvestigationDetails();

        const [
          userPaymentTransactions,
          userWalletTransactions,
          userRewardTransactions,
          userCouponRedemptions,
          userRefundRequests,
        ] = await Promise.all([
          paymentTransactionService.getTransactionsByUserId(ticket.userId),
          walletService.getTransactionsByUserId(ticket.userId),
          rewardService.getTransactionsByUserId(ticket.userId),
          couponRedemptionService.getRedemptionsByUserId(ticket.userId),
          refundService.getRefundRequestsByUserId(ticket.userId),
        ]);

        let relatedOrder: Order | null = null;

        if (ticket.orderId) {
          relatedOrder = await orderService.getOrderByOrderId(ticket.orderId);
        }

        const filteredPaymentTransactions = ticket.orderId
          ? userPaymentTransactions.filter(
              (transaction) =>
                transaction.orderId === ticket.orderId ||
                transaction.issueFlag === "ORDER_NOT_CREATED" ||
                transaction.issueFlag === "DUPLICATE_DEBIT" ||
                transaction.status === "REFUND_REQUIRED",
            )
          : userPaymentTransactions;

        const filteredWalletTransactions = ticket.orderId
          ? userWalletTransactions.filter(
              (transaction) => transaction.orderId === ticket.orderId,
            )
          : userWalletTransactions;

        const filteredRewardTransactions = ticket.orderId
          ? userRewardTransactions.filter(
              (transaction) => transaction.orderId === ticket.orderId,
            )
          : userRewardTransactions;

        const filteredCouponRedemptions = ticket.orderId
          ? userCouponRedemptions.filter(
              (redemption) => redemption.orderId === ticket.orderId,
            )
          : userCouponRedemptions;

        const paymentIds = new Set(
          filteredPaymentTransactions.map(
            (transaction) => transaction.paymentId,
          ),
        );

        const filteredRefundRequests = userRefundRequests.filter(
          (refundRequest) => {
            const matchesOrder =
              Boolean(ticket.orderId) &&
              refundRequest.orderId === ticket.orderId;
            const matchesPayment = paymentIds.has(refundRequest.paymentId);
            const matchesUnlinkedIssue =
              !refundRequest.orderId &&
              filteredPaymentTransactions.some(
                (transaction) =>
                  transaction.paymentId === refundRequest.paymentId &&
                  (transaction.issueFlag === "ORDER_NOT_CREATED" ||
                    transaction.issueFlag === "DUPLICATE_DEBIT" ||
                    transaction.status === "REFUND_REQUIRED"),
              );

            return matchesOrder || matchesPayment || matchesUnlinkedIssue;
          },
        );

        setInvestigationOrder(relatedOrder);
        setInvestigationPaymentTransactions(filteredPaymentTransactions);
        setInvestigationWalletTransactions(filteredWalletTransactions);
        setInvestigationRewardTransactions(filteredRewardTransactions);
        setInvestigationCouponRedemptions(filteredCouponRedemptions);
        setInvestigationRefundRequests(filteredRefundRequests);
      } catch {
        resetInvestigationDetails();
        showToast(
          "Investigation load failed",
          "Unable to load related order/payment details for this ticket.",
          "warning",
        );
      } finally {
        setIsInvestigationLoading(false);
      }
    },
    [resetInvestigationDetails, showToast],
  );

  const resetEscalationDetails = useCallback((): void => {
    setTicketEscalations([]);
  }, []);

  // Load escalation records linked to the selected ticket.
  const loadEscalationDetails = useCallback(
    async (ticket: CustomerSupportTicket): Promise<void> => {
      try {
        setIsEscalationLoading(true);
        const data = await supportEscalationService.getEscalationsByTicketDbId(
          ticket.id,
        );
        setTicketEscalations(data);
      } catch {
        setTicketEscalations([]);
        showToast(
          "Escalation load failed",
          "Unable to load escalation details for this ticket.",
          "warning",
        );
      } finally {
        setIsEscalationLoading(false);
      }
    },
    [showToast],
  );

  // Determine whether the signed-in support user belongs to a scoped internal team.
  const loadCurrentTeamScope = useCallback(async (): Promise<void> => {
    if (!currentUser || currentUser.role !== "SUPPORT") {
      setCurrentTeamMember(null);
      setTeamScopedTicketIds(new Set());
      return;
    }

    const fallbackTeamCode = (
      currentUser as {
        supportTeamCode?: SupportEscalationTeam;
        supportTeamRole?: string;
      }
    ).supportTeamCode;

    const buildFallbackMember = (): SupportTeamMember | null => {
      if (!fallbackTeamCode) {
        return null;
      }

      return {
        id: `fallback-team-member-${currentUser.id}`,
        userId: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
        role:
          (currentUser as { supportTeamRole?: string }).supportTeamRole ??
          "SUPPORT_TEAM_MEMBER",
        teamCode: fallbackTeamCode,
        isActive: true,
      };
    };

    try {
      const member = await supportTeamService.getMemberByUserId(currentUser.id);
      const resolvedMember = member ?? buildFallbackMember();

      setCurrentTeamMember(resolvedMember);

      if (!resolvedMember) {
        setTeamScopedTicketIds(new Set());
        return;
      }

      const escalations = await supportEscalationService.getEscalations();

      const scopedTicketIds = new Set(
        escalations
          .filter(
            (escalation) =>
              escalation.team === resolvedMember.teamCode ||
              escalation.assignedToUserId === currentUser.id,
          )
          .map((escalation) => escalation.ticketDbId),
      );

      setTeamScopedTicketIds(scopedTicketIds);
    } catch {
      const fallbackMember = buildFallbackMember();
      setCurrentTeamMember(fallbackMember);

      if (!fallbackMember) {
        setTeamScopedTicketIds(new Set());
        return;
      }

      try {
        const escalations = await supportEscalationService.getEscalations();
        const scopedTicketIds = new Set(
          escalations
            .filter(
              (escalation) =>
                escalation.team === fallbackMember.teamCode ||
                escalation.assignedToUserId === currentUser.id,
            )
            .map((escalation) => escalation.ticketDbId),
        );

        setTeamScopedTicketIds(scopedTicketIds);
      } catch {
        setTeamScopedTicketIds(new Set());
      }
    }
  }, [currentUser]);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  useEffect(() => {
    void loadCurrentTeamScope();
  }, [loadCurrentTeamScope]);

  // Restrict visible tickets when the signed-in user is scoped to an escalation team.
  const teamScopedTickets = useMemo(() => {
    if (!currentTeamMember) {
      return tickets;
    }

    return tickets.filter(
      (ticket) =>
        teamScopedTicketIds.has(ticket.id) ||
        ticket.assignedToSupportId === currentUser?.id,
    );
  }, [tickets, currentTeamMember, teamScopedTicketIds, currentUser]);

  // Summary status counts for top KPI row.
  const summary = useMemo(() => {
    return {
      total: teamScopedTickets.length,
      open: teamScopedTickets.filter((ticket) => ticket.status === "OPEN")
        .length,
      inProgress: teamScopedTickets.filter(
        (ticket) => ticket.status === "IN_PROGRESS",
      ).length,
      onHold: teamScopedTickets.filter((ticket) => ticket.status === "ON_HOLD")
        .length,
      resolved: teamScopedTickets.filter(
        (ticket) => ticket.status === "RESOLVED",
      ).length,
      closed: teamScopedTickets.filter((ticket) => ticket.status === "CLOSED")
        .length,
      urgent: teamScopedTickets.filter((ticket) => ticket.priority === "URGENT")
        .length,
    };
  }, [teamScopedTickets]);

  // SLA risk counts for second KPI row.
  const slaSummary = useMemo(() => {
    return buildSupportSlaSummary(teamScopedTickets);
  }, [teamScopedTickets]);

  const hasActiveFilters = useMemo(() => {
    return (
      searchText.trim().length > 0 ||
      statusFilter !== "ALL" ||
      categoryFilter !== "ALL" ||
      priorityFilter !== "ALL" ||
      slaFilter !== "ALL"
    );
  }, [searchText, statusFilter, categoryFilter, priorityFilter, slaFilter]);

  // Apply search, status, priority, category, SLA, and team-scope filters.
  const filteredTickets = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();

    return teamScopedTickets.filter((ticket) => {
      const matchesStatus =
        statusFilter === "ALL" || ticket.status === statusFilter;
      const matchesPriority =
        priorityFilter === "ALL" || ticket.priority === priorityFilter;
      const matchesCategory =
        categoryFilter === "ALL" || ticket.category === categoryFilter;
      const matchesSla =
        slaFilter === "ALL" ||
        (slaFilter === "ESCALATED" && Boolean(ticket.escalated)) ||
        getSupportSlaState(ticket) === slaFilter;

      const searchableText = [
        ticket.ticketId,
        ticket.userName,
        ticket.userEmail,
        ticket.subject,
        ticket.message,
        ticket.orderId ?? "",
        ticket.status,
        ticket.category,
        ticket.priority,
        ticket.supportReply ?? "",
        ticket.internalNote ?? "",
        ticket.assignedToSupportName ?? "",
        ticket.escalationReason ?? "",
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      const isDedicatedTeamMember = Boolean(currentTeamMember);
      const matchesTeamScope =
        !isDedicatedTeamMember ||
        teamScopedTicketIds.has(ticket.id) ||
        ticket.assignedToSupportId === currentUser?.id;

      return (
        matchesTeamScope &&
        matchesStatus &&
        matchesPriority &&
        matchesCategory &&
        matchesSla &&
        matchesSearch
      );
    });
  }, [
    teamScopedTickets,
    searchText,
    statusFilter,
    priorityFilter,
    categoryFilter,
    slaFilter,
    currentTeamMember,
    teamScopedTicketIds,
    currentUser?.id,
  ]);

  // Normalized options arrays for ResponsiveDropdown filters.
  const statusFilterOptions = useMemo(
    () => [{ label: "All", value: "ALL" }, ...statusOptions],
    [],
  );

  const categoryFilterOptions = useMemo(
    () => [{ label: "All", value: "ALL" }, ...categoryOptions],
    [],
  );

  const priorityFilterOptions = useMemo(
    () => [{ label: "All", value: "ALL" }, ...priorityOptions],
    [],
  );

  const currentSupportTeamCode = useMemo(() => {
    return (
      currentTeamMember?.teamCode ??
      (currentUser as { supportTeamCode?: SupportEscalationTeam } | null)
        ?.supportTeamCode ??
      null
    );
  }, [currentTeamMember, currentUser]);

  const accessPolicy = useMemo(() => {
    return getSupportTicketAccessPolicy({
      currentUser: currentUser
        ? {
            ...currentUser,
            supportTeamCode: currentUser.supportTeamCode as
              | SupportEscalationTeam
              | undefined,
          }
        : null,
      currentTeamMember,
    });
  }, [currentUser, currentTeamMember]);

  const teamTextGuidance = useMemo(() => {
    return getSupportTeamTextGuidance(currentSupportTeamCode);
  }, [currentSupportTeamCode]);

  const canUpdateSelectedTicket = useMemo(() => {
    if (!selectedTicket) {
      return false;
    }

    const statusChanged = selectedTicket.status !== nextStatus;
    const hasReplyContent = accessPolicy.canSendCustomerReply
      ? replyText.trim().length > 0 || replyAttachments.length > 0
      : replyText.trim().length > 0;
    const internalNoteChanged =
      (selectedTicket.internalNote ?? "") !== internalNote.trim();

    return statusChanged || hasReplyContent || internalNoteChanged;
  }, [
    selectedTicket,
    nextStatus,
    replyText,
    replyAttachments,
    internalNote,
    accessPolicy,
  ]);

  const selectedTicketInvestigation = useMemo(() => {
    if (!selectedTicket) {
      return null;
    }

    return buildSupportInvestigation({
      ticket: selectedTicket,
      relatedOrder: investigationOrder,
      paymentTransactions: investigationPaymentTransactions,
      walletTransactions: investigationWalletTransactions,
      rewardTransactions: investigationRewardTransactions,
      couponRedemptions: investigationCouponRedemptions,
    });
  }, [
    selectedTicket,
    investigationOrder,
    investigationPaymentTransactions,
    investigationWalletTransactions,
    investigationRewardTransactions,
    investigationCouponRedemptions,
  ]);

  // Keep selected ticket synced after reloads and clear selection if filtered out.
  useEffect(() => {
    if (!selectedTicket) {
      return;
    }

    const latestSelectedTicket = tickets.find(
      (ticket) => ticket.id === selectedTicket.id,
    );

    if (latestSelectedTicket) {
      setSelectedTicket(latestSelectedTicket);
    }

    const isStillVisible = filteredTickets.some(
      (ticket) => ticket.id === selectedTicket.id,
    );

    if (!isStillVisible) {
      setSelectedTicket(null);
      setReplyText("");
      setReplyAttachments([]);
      setInternalNote("");
      setNextStatus("IN_PROGRESS");
      resetInvestigationDetails();
      resetEscalationDetails();
    }
  }, [
    filteredTickets,
    resetEscalationDetails,
    resetInvestigationDetails,
    selectedTicket,
    tickets,
  ]);

  const handleOpenTicket = (ticket: CustomerSupportTicket): void => {
    setSelectedTicket(ticket);
    setReplyText("");
    setReplyAttachments([]);
    setInternalNote(ticket.internalNote ?? "");

    void loadInvestigationDetails(ticket);
    void loadEscalationDetails(ticket);

    if (ticket.status === "OPEN") {
      setNextStatus("IN_PROGRESS");
      return;
    }

    setNextStatus(ticket.status);
  };

  const handleClosePanel = (): void => {
    setSelectedTicket(null);
    setReplyText("");
    setReplyAttachments([]);
    setInternalNote("");
    setNextStatus("IN_PROGRESS");
    resetInvestigationDetails();
    resetEscalationDetails();
  };

  // Shared helper used by both Browse input and drag-and-drop onto the dropzone.
  const processSupportReplyFiles = async (
    selectedFiles: File[],
  ): Promise<void> => {
    if (!currentUser || selectedFiles.length === 0) {
      return;
    }

    if (
      replyAttachments.length + selectedFiles.length >
      SUPPORT_ATTACHMENT_MAX_COUNT
    ) {
      showToast(
        "Attachment limit reached",
        `You can upload up to ${SUPPORT_ATTACHMENT_MAX_COUNT} files.`,
        "warning",
      );
      return;
    }

    try {
      const convertedAttachments = await Promise.all(
        selectedFiles.map((file) =>
          convertFileToSupportAttachment({
            file,
            uploadedByUserId: currentUser.id,
            uploadedByName: currentUser.name,
            uploadedByRole: "SUPPORT",
          }),
        ),
      );

      setReplyAttachments((previousAttachments) => [
        ...previousAttachments,
        ...convertedAttachments,
      ]);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to attach selected file.";

      showToast("Attachment failed", message, "danger");
    }
  };

  const handleSupportReplyAttachmentChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    if (!event.target.files) {
      return;
    }

    const selectedFiles = Array.from(event.target.files);
    await processSupportReplyFiles(selectedFiles);
    event.target.value = "";
  };

  const handleRemoveSupportReplyAttachment = (attachmentId: string): void => {
    setReplyAttachments((previousAttachments) =>
      previousAttachments.filter(
        (attachment) => attachment.id !== attachmentId,
      ),
    );
  };

  const handleCreateEscalation = async (
    payload: CreateSupportEscalationPayload,
  ): Promise<void> => {
    if (!selectedTicket || !currentUser) {
      return;
    }

    try {
      setIsEscalationSaving(true);

      const createdEscalation =
        await supportEscalationService.createEscalation(payload);

      const updatedTicket = await customerSupportService.updateTicket(
        selectedTicket.id,
        {
          escalated: true,
          escalatedAt: selectedTicket.escalatedAt ?? new Date().toISOString(),
          escalationReason: payload.reason,
        },
      );

      const normalizedUpdatedTicket = normalizeSupportTicketSla(updatedTicket);

      setTicketEscalations((previousEscalations) => [
        createdEscalation,
        ...previousEscalations,
      ]);

      setTickets((previousTickets) =>
        previousTickets.map((ticket) =>
          ticket.id === normalizedUpdatedTicket.id
            ? normalizedUpdatedTicket
            : ticket,
        ),
      );

      setSelectedTicket(normalizedUpdatedTicket);

      showToast(
        "Escalation created",
        `Ticket ${selectedTicket.ticketId} has been escalated successfully.`,
        "success",
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to create escalation.";

      showToast("Escalation failed", message, "danger");
    } finally {
      setIsEscalationSaving(false);
    }
  };

  const handleUpdateEscalationStatus = async ({
    escalation,
    status,
    resolutionNote,
  }: {
    escalation: SupportEscalation;
    status: SupportEscalationStatus;
    resolutionNote?: string;
  }): Promise<void> => {
    if (!currentUser) {
      return;
    }

    if (status === "RESOLVED" && !resolutionNote?.trim()) {
      showToast(
        "Resolution note required",
        "Please add a resolution note before resolving escalation.",
        "warning",
      );
      return;
    }

    try {
      setIsEscalationSaving(true);

      const updatedEscalation =
        await supportEscalationService.updateEscalationStatus({
          escalation,
          status,
          updatedByName: currentUser.name,
          resolutionNote: resolutionNote?.trim(),
        });

      setTicketEscalations((previousEscalations) =>
        previousEscalations.map((currentEscalation) =>
          currentEscalation.id === updatedEscalation.id
            ? updatedEscalation
            : currentEscalation,
        ),
      );

      showToast(
        "Escalation updated",
        `Escalation ${updatedEscalation.escalationId} has been updated.`,
        "success",
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to update escalation.";

      showToast("Escalation update failed", message, "danger");
    } finally {
      setIsEscalationSaving(false);
    }
  };

  const handleAssignEscalationToMember = async ({
    escalation,
    member,
  }: {
    escalation: SupportEscalation;
    member: SupportTeamMember;
  }): Promise<void> => {
    if (!currentUser) {
      return;
    }

    try {
      setIsEscalationSaving(true);

      const updatedEscalation =
        await supportEscalationService.assignEscalationToMember({
          escalation,
          assignedToUserId: member.userId,
          assignedToName: member.name,
          updatedByName: currentUser.name,
        });

      setTicketEscalations((previousEscalations) =>
        previousEscalations.map((currentEscalation) =>
          currentEscalation.id === updatedEscalation.id
            ? updatedEscalation
            : currentEscalation,
        ),
      );

      showToast(
        "Escalation assigned",
        `Escalation ${updatedEscalation.escalationId} has been assigned to ${member.name}.`,
        "success",
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to assign escalation.";

      showToast("Escalation assignment failed", message, "danger");
    } finally {
      setIsEscalationSaving(false);
    }
  };

  const handleUpdateTicket = async (): Promise<void> => {
    if (!selectedTicket) {
      return;
    }

    try {
      setUpdatingTicketId(selectedTicket.id);

      const now = new Date().toISOString();
      const trimmedReply = replyText.trim();
      const hasNewReply =
        accessPolicy.canSendCustomerReply &&
        (trimmedReply.length > 0 || replyAttachments.length > 0);
      const supportReplyMessage =
        trimmedReply || "Support added attachment evidence.";

      const validationMessage = validateSupportTicketUpdate({
        selectedTicket,
        nextStatus,
        replyText: trimmedReply,
        internalNote,
        attachmentCount: replyAttachments.length,
      });

      if (validationMessage) {
        showToast("Ticket validation failed", validationMessage, "warning");
        return;
      }

      if (nextStatus === "CLOSED" && hasActiveEscalation(ticketEscalations)) {
        showToast(
          "Active escalation exists",
          "Resolve or cancel active escalation before closing the ticket.",
          "warning",
        );
        return;
      }

      const existingMessages = getTicketMessages(selectedTicket);
      const existingActivities = getTicketActivities(selectedTicket);

      const nextMessages = hasNewReply
        ? [
            ...existingMessages,
            createSupportTicketMessage({
              authorId: currentUser?.id ?? "support",
              authorName: currentUser?.name ?? "Support Team",
              authorRole: "SUPPORT",
              message: supportReplyMessage,
              attachments: replyAttachments,
            }),
          ]
        : existingMessages;

      const finalStatus = hasNewReply
        ? getNextStatusAfterSupportReply(nextStatus)
        : nextStatus;

      const statusChanged = selectedTicket.status !== finalStatus;

      const nextActivities = [
        ...existingActivities,
        ...(statusChanged
          ? [
              createSupportTicketActivity({
                label: "Ticket Status Updated",
                description: `Ticket status changed from ${formatLabel(
                  selectedTicket.status,
                )} to ${formatLabel(finalStatus)}.`,
                createdByRole: "SUPPORT",
              }),
            ]
          : []),
        ...(hasNewReply
          ? [
              createSupportTicketActivity({
                label: "Support Replied",
                description: "Support added a reply for the customer.",
                createdByRole: "SUPPORT",
              }),
            ]
          : []),
      ];

      const recalculatedSlaDueAt =
        selectedTicket.slaDueAt ??
        calculateSlaDueAt({
          createdAt: selectedTicket.createdAt,
          priority: selectedTicket.priority,
        });

      const ticketForSla: CustomerSupportTicket = {
        ...selectedTicket,
        status: finalStatus,
        slaDueAt: recalculatedSlaDueAt,
      };

      const nextSlaState = getSupportSlaState(ticketForSla);
      const nextEscalated = shouldAutoEscalateTicket(ticketForSla);

      const finalInternalNote =
        accessPolicy.canAddSuggestedCustomerReply && trimmedReply.length > 0
          ? `${internalNote.trim()}

Suggested Customer Reply:
${trimmedReply}`.trim()
          : internalNote.trim();

      const updatedTicket = await customerSupportService.updateTicket(
        selectedTicket.id,
        {
          status: finalStatus,
          supportReply: hasNewReply
            ? supportReplyMessage
            : (selectedTicket.supportReply ?? undefined),
          internalNote: finalInternalNote || undefined,
          assignedToSupportId: currentUser?.id,
          assignedToSupportName: currentUser?.name,
          resolvedAt:
            finalStatus === "RESOLVED" ? now : selectedTicket.resolvedAt,
          closedAt: finalStatus === "CLOSED" ? now : selectedTicket.closedAt,
          messages: nextMessages,
          activities: nextActivities,
          unreadForCustomer: hasNewReply,
          unreadForSupport: false,
          slaDueAt: recalculatedSlaDueAt,
          slaBreached: nextSlaState === "OVERDUE",
          escalated: nextEscalated,
          escalatedAt:
            selectedTicket.escalatedAt ??
            (nextEscalated ? new Date().toISOString() : undefined),
          escalationReason:
            selectedTicket.escalationReason ??
            (nextEscalated
              ? selectedTicket.priority === "URGENT"
                ? "Urgent priority ticket requires immediate attention."
                : "Ticket has breached SLA."
              : undefined),
        },
      );

      const normalizedUpdatedTicket = normalizeSupportTicketSla(updatedTicket);

      if (hasNewReply) {
        await notificationService.createNotification(
          createCustomerSupportReplyNotification(normalizedUpdatedTicket),
        );
      }

      if (selectedTicket.status !== finalStatus) {
        await notificationService.createNotification(
          createCustomerTicketStatusNotification(normalizedUpdatedTicket),
        );
      }

      setTickets((previousTickets) =>
        previousTickets.map((ticket) =>
          ticket.id === normalizedUpdatedTicket.id
            ? normalizedUpdatedTicket
            : ticket,
        ),
      );

      setSelectedTicket(normalizedUpdatedTicket);
      setReplyText("");
      setReplyAttachments([]);
      setInternalNote(normalizedUpdatedTicket.internalNote ?? "");
      setNextStatus(normalizedUpdatedTicket.status);

      showToast(
        "Ticket updated",
        `Ticket ${normalizedUpdatedTicket.ticketId} has been updated successfully.`,
        "success",
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to update support ticket.";

      showToast("Ticket update failed", message, "danger");
    } finally {
      setUpdatingTicketId("");
    }
  };

  if (isLoading) {
    return (
      <main className="myn-sup-tkt-page">
        <Loader message="Loading support tickets..." />
      </main>
    );
  }

  return (
    <main className="myn-sup-tkt-page">
      {/* Page header & refresh trigger */}
      <header className="myn-sup-tkt-header">
        <div>
          <h1 className="myn-sup-tkt-title">Support Tickets</h1>
          <p className="myn-sup-tkt-subtitle">
            Review customer support requests, monitor SLA risk, and update
            ticket status.
          </p>
        </div>

        <button
          type="button"
          className="myn-sup-btn is-outline"
          onClick={() => void loadTickets()}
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

      {/* Row 1: Ticket status KPI summary */}
      <section className="myn-sup-tkt-kpi-grid" aria-label="Ticket summary">
        <div className="myn-sup-tkt-kpi">
          <span>Total</span>
          <strong>{summary.total}</strong>
        </div>
        <div className="myn-sup-tkt-kpi">
          <span>Open</span>
          <strong>{summary.open}</strong>
        </div>
        <div className="myn-sup-tkt-kpi">
          <span>In Progress</span>
          <strong>{summary.inProgress}</strong>
        </div>
        <div className="myn-sup-tkt-kpi">
          <span>On Hold</span>
          <strong>{summary.onHold}</strong>
        </div>
        <div className="myn-sup-tkt-kpi is-success">
          <span>Resolved</span>
          <strong>{summary.resolved}</strong>
        </div>
        <div className="myn-sup-tkt-kpi is-danger">
          <span>Urgent</span>
          <strong>{summary.urgent}</strong>
        </div>
      </section>

      {/* Row 2: SLA risk KPI summary */}
      <section className="myn-sup-tkt-kpi-grid" aria-label="SLA summary">
        <div className="myn-sup-tkt-kpi">
          <span>Active SLA</span>
          <strong>{slaSummary.totalActive}</strong>
        </div>
        <div className="myn-sup-tkt-kpi is-danger">
          <span>Overdue</span>
          <strong>{slaSummary.overdue}</strong>
        </div>
        <div className="myn-sup-tkt-kpi is-warning">
          <span>Due Today</span>
          <strong>{slaSummary.dueToday}</strong>
        </div>
        <div className="myn-sup-tkt-kpi is-info">
          <span>Breach Soon</span>
          <strong>{slaSummary.breachSoon}</strong>
        </div>
        <div className="myn-sup-tkt-kpi is-danger">
          <span>Escalated</span>
          <strong>{slaSummary.escalated}</strong>
        </div>
        <div className="myn-sup-tkt-kpi is-danger">
          <span>SLA Urgent</span>
          <strong>{slaSummary.urgent}</strong>
        </div>
      </section>

      {/* Filter toolbar (Search + 4 ResponsiveDropdown filters + Clear) */}
      <section className="myn-sup-tkt-toolbar" aria-label="Ticket filters">
        <div className="myn-sup-field">
          <label className="myn-sup-field-label">Search</label>
          <div className="myn-sup-tkt-search-wrap">
            <i className="bi bi-search" />
            <input
              className="myn-sup-input is-sm"
              placeholder="Ticket, customer, order or subject"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>
        </div>

        <div className="myn-sup-field">
          <label className="myn-sup-field-label">Status</label>
          <ResponsiveDropdown
            options={statusFilterOptions}
            value={statusFilter}
            onChange={(val) => setStatusFilter(val as TicketStatusFilter)}
          />
        </div>

        <div className="myn-sup-field">
          <label className="myn-sup-field-label">Category</label>
          <ResponsiveDropdown
            options={categoryFilterOptions}
            value={categoryFilter}
            onChange={(val) => setCategoryFilter(val as TicketCategoryFilter)}
          />
        </div>

        <div className="myn-sup-field">
          <label className="myn-sup-field-label">Priority</label>
          <ResponsiveDropdown
            options={priorityFilterOptions}
            value={priorityFilter}
            onChange={(val) => setPriorityFilter(val as TicketPriorityFilter)}
          />
        </div>

        <div className="myn-sup-field">
          <label className="myn-sup-field-label">SLA</label>
          <ResponsiveDropdown
            options={slaFilterOptions}
            value={slaFilter}
            onChange={(val) => setSlaFilter(val as TicketSlaFilter)}
          />
        </div>

        <button
          type="button"
          className="myn-sup-btn is-sm is-outline"
          disabled={!hasActiveFilters}
          onClick={() => {
            setSearchText("");
            setStatusFilter("ALL");
            setCategoryFilter("ALL");
            setPriorityFilter("ALL");
            setSlaFilter("ALL");
          }}
          title={
            hasActiveFilters
              ? "Clear selected filters"
              : "No filters selected"
          }
        >
          Clear
        </button>
      </section>

      {currentTeamMember ? (
        <div className="myn-sup-tkt-banner is-info" role="alert">
          <i className="bi bi-shield-check" />
          <div>
            <strong>Team scoped view enabled.</strong> Viewing tickets linked to{" "}
            <strong>{currentTeamMember.teamCode}</strong> escalations or
            assigned to you.
          </div>
        </div>
      ) : null}

      {filteredTickets.length === 0 ? (
        <EmptyState
          title="No support tickets found"
          message="There are no support tickets matching your current filters."
          iconClassName="bi bi-ticket-detailed"
        />
      ) : (
        <div className="myn-sup-tkt-workspace">
          {/* Left column: Ticket queue list */}
          <div className="myn-sup-tkt-list">
            {filteredTickets.map((ticket) => {
              const slaState = getSupportSlaState(ticket);
              const isSelected = selectedTicket?.id === ticket.id;

              return (
                <button
                  type="button"
                  className={`myn-sup-tkt-card ${isSelected ? "is-active" : ""}`}
                  key={ticket.id}
                  onClick={() => handleOpenTicket(ticket)}
                >
                  <div className="myn-sup-tkt-card-top">
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="myn-sup-tkt-badges">
                        <span className="myn-sup-pill is-neutral">
                          {ticket.ticketId}
                        </span>
                        <span
                          className={`myn-sup-pill ${getStatusPillClass(
                            ticket.status,
                          )}`}
                        >
                          {formatLabel(ticket.status)}
                        </span>
                        <span
                          className={`myn-sup-pill ${getPriorityPillClass(
                            ticket.priority,
                          )}`}
                        >
                          {formatLabel(ticket.priority)}
                        </span>
                        <span className="myn-sup-pill is-neutral">
                          {formatLabel(ticket.category)}
                        </span>
                        <span
                          className={`myn-sup-pill ${getSlaPillClass(slaState)}`}
                        >
                          {getSlaLabel(slaState)}
                        </span>
                        {ticket.escalated ? (
                          <span className="myn-sup-pill is-danger">
                            Escalated
                          </span>
                        ) : null}
                        {ticket.unreadForSupport ? (
                          <span className="myn-sup-pill is-dark">
                            New Reply
                          </span>
                        ) : null}
                      </div>

                      <h5 className="myn-sup-tkt-card-subject">
                        {ticket.subject}
                      </h5>

                      <p className="myn-sup-tkt-card-preview">
                        {ticket.message}
                      </p>

                      <p className="myn-sup-tkt-card-meta">
                        Customer: <strong>{ticket.userName}</strong> ·{" "}
                        {ticket.userEmail}
                      </p>

                      {ticket.orderId ? (
                        <p className="myn-sup-tkt-card-meta">
                          Order ID: <strong>{ticket.orderId}</strong>
                        </p>
                      ) : null}
                    </div>

                    <div className="myn-sup-tkt-card-dates">
                      <div>
                        Created:{" "}
                        {new Date(ticket.createdAt).toLocaleString("en-IN")}
                      </div>
                      <div>
                        Updated:{" "}
                        {new Date(ticket.updatedAt).toLocaleString("en-IN")}
                      </div>
                      <div>
                        SLA Due:{" "}
                        {new Date(getTicketSlaDueAt(ticket)).toLocaleString(
                          "en-IN",
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right column: Selected ticket detail workspace */}
          <div className="myn-sup-tkt-detail">
            {!selectedTicket ? (
              <div className="myn-sup-tkt-empty-detail">
                <i className="bi bi-ticket-detailed" />
                <h5>Select a ticket</h5>
                <p>
                  Choose a support ticket from the list to update status or
                  reply.
                </p>
              </div>
            ) : (
              <>
                {/* Detail header */}
                <div className="myn-sup-tkt-detail-head">
                  <div>
                    <span className="myn-sup-pill is-neutral">
                      {selectedTicket.ticketId}
                    </span>
                    <h5 className="myn-sup-tkt-detail-subject">
                      {selectedTicket.subject}
                    </h5>
                    <p className="myn-sup-tkt-detail-sub">
                      {selectedTicket.userName} · {selectedTicket.userEmail}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="myn-sup-btn is-sm is-outline"
                    onClick={handleClosePanel}
                  >
                    Close
                  </button>
                </div>

                {/* Original customer message */}
                <div className="myn-sup-tkt-box">
                  <h6 className="myn-sup-tkt-box-title">Customer Message</h6>
                  <p className="myn-sup-tkt-box-text">
                    {selectedTicket.message}
                  </p>
                </div>

                {/* SLA tracking box */}
                <div className="myn-sup-tkt-box">
                  <div className="myn-sup-tkt-box-head">
                    <div>
                      <h6 className="myn-sup-tkt-box-title">SLA Tracking</h6>
                      <p className="myn-sup-tkt-box-text">
                        Due by{" "}
                        {new Date(
                          getTicketSlaDueAt(selectedTicket),
                        ).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div className="myn-sup-tkt-sla-pills">
                      <span
                        className={`myn-sup-pill ${getSlaPillClass(
                          getSupportSlaState(selectedTicket),
                        )}`}
                      >
                        {getSlaLabel(getSupportSlaState(selectedTicket))}
                      </span>

                      {selectedTicket.escalated ? (
                        <span className="myn-sup-pill is-danger">
                          Escalated
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {selectedTicket.escalationReason ? (
                    <p className="myn-sup-tkt-box-reason">
                      {selectedTicket.escalationReason}
                    </p>
                  ) : null}
                </div>

                {/* Investigation workspace panel */}
                <SupportInvestigationPanel
                  ticket={selectedTicket}
                  relatedOrder={investigationOrder}
                  paymentTransactions={investigationPaymentTransactions}
                  walletTransactions={investigationWalletTransactions}
                  rewardTransactions={investigationRewardTransactions}
                  couponRedemptions={investigationCouponRedemptions}
                  isLoading={isInvestigationLoading}
                />

                {/* Escalation workflow panel */}
                <SupportEscalationPanel
                  ticket={selectedTicket}
                  escalations={ticketEscalations}
                  suggestedTeam={suggestEscalationTeam({
                    ticket: selectedTicket,
                    issueType: selectedTicketInvestigation?.issueType,
                  })}
                  recommendedAction={
                    selectedTicketInvestigation?.recommendedAction
                  }
                  currentUser={
                    currentUser
                      ? {
                          id: currentUser.id,
                          name: currentUser.name,
                        }
                      : null
                  }
                  relatedOrder={investigationOrder}
                  paymentTransactions={investigationPaymentTransactions}
                  walletTransactions={investigationWalletTransactions}
                  rewardTransactions={investigationRewardTransactions}
                  couponRedemptions={investigationCouponRedemptions}
                  refundRequests={investigationRefundRequests}
                  isEvidenceLoading={isInvestigationLoading}
                  isTeamMemberView={accessPolicy.isSupportTeamMember}
                  isLoading={isEscalationLoading}
                  isSaving={isEscalationSaving}
                  onCreateEscalation={handleCreateEscalation}
                  onUpdateEscalationStatus={handleUpdateEscalationStatus}
                  onAssignEscalationToMember={handleAssignEscalationToMember}
                />

                {/* Conversation thread (restricted for team members) */}
                {accessPolicy.canViewConversationThread ? (
                  <SupportConversationThread
                    messages={getTicketMessages(selectedTicket)}
                    title="Conversation Thread"
                  />
                ) : (
                  <div
                    className="myn-sup-alert is-info"
                    style={{ marginBottom: 14 }}
                  >
                    <strong>Escalation Context Summary:</strong> Full customer
                    conversation thread is restricted for team members. Use the
                    customer message, investigation workspace, evidence panel,
                    and escalation notes to resolve the assigned issue.
                  </div>
                )}

                {/* Ticket activity timeline (.myn-sup-tl-* flat Myntra) */}
                {accessPolicy.canViewTicketActivity ? (
                  <div className="myn-sup-tl-card">
                    <div className="myn-sup-tl-head">
                      <div>
                        <h5>Ticket Activity</h5>
                        <p>
                          Current Status:{" "}
                          <strong>{formatLabel(selectedTicket.status)}</strong>
                        </p>
                      </div>

                      <span
                        className={`myn-sup-pill ${getStatusPillClass(
                          selectedTicket.status,
                        )}`}
                      >
                        {formatLabel(selectedTicket.status)}
                      </span>
                    </div>

                    <div className="myn-sup-tl-list">
                      {getSupportTimelineItems(selectedTicket).map(
                        (timelineItem, index, timelineItems) => (
                          <div
                            className={`myn-sup-tl-step ${getTimelineStepClass(
                              timelineItem.type,
                              index,
                              timelineItems.length,
                            )}`}
                            key={timelineItem.id}
                          >
                            <div className="myn-sup-tl-marker">
                              <span className="myn-sup-tl-icon">
                                <i
                                  className={getTimelineIconClass(
                                    timelineItem.type,
                                  )}
                                />
                              </span>
                            </div>

                            <div className="myn-sup-tl-body">
                              <h6 className="myn-sup-tl-label">
                                {timelineItem.label}
                              </h6>
                              <p className="myn-sup-tl-desc">
                                {getTimelineStepDescription(timelineItem.type)}
                              </p>

                              <div className="myn-sup-tl-event">
                                <strong>{timelineItem.label}</strong>
                                <p>{timelineItem.description}</p>

                                <div className="myn-sup-tl-meta">
                                  <span>
                                    <i className="bi bi-person-badge" />
                                    {timelineItem.actorName}
                                  </span>
                                  <span>
                                    <i className="bi bi-clock" />
                                    {new Date(
                                      timelineItem.createdAt,
                                    ).toLocaleString("en-IN")}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                ) : null}

                {/* Status update dropdown (restricted for team members) */}
                {accessPolicy.canChangeTicketStatus ? (
                  <div className="myn-sup-field myn-sup-tkt-form-block">
                    <label
                      htmlFor="ticketStatus"
                      className="myn-sup-field-label"
                    >
                      Ticket Status
                    </label>
                    <ResponsiveDropdown
                      options={statusOptions}
                      value={nextStatus}
                      onChange={(val) =>
                        setNextStatus(val as SupportTicketStatus)
                      }
                    />
                  </div>
                ) : (
                  <div
                    className="myn-sup-alert is-info"
                    style={{ marginBottom: 14 }}
                  >
                    <strong>
                      Main ticket status is managed by Support Agents.
                    </strong>{" "}
                    Team members should update the escalation status and add a
                    resolution note instead.
                  </div>
                )}

                {/* Customer reply + drag-and-drop attachments */}
                <div className="myn-sup-field myn-sup-tkt-form-block">
                  <label htmlFor="supportReply" className="myn-sup-field-label">
                    Add Support Reply
                  </label>
                  <textarea
                    id="supportReply"
                    className="myn-sup-textarea"
                    rows={5}
                    maxLength={MAX_SUPPORT_REPLY_LENGTH}
                    placeholder="Write a new reply visible to the customer..."
                    value={replyText}
                    onChange={(event) => setReplyText(event.target.value)}
                  />

                  <div className="myn-sup-tkt-upload">
                    <div className="myn-sup-attach-header">
                      <strong>Attachments</strong>
                      <span>(Optional)</span>
                    </div>

                    <label
                      htmlFor="supportAttachments"
                      className={`myn-sup-dropzone ${
                        isDraggingAttachments ? "is-dragging" : ""
                      }`}
                      onDragOver={(event) => {
                        event.preventDefault();
                        setIsDraggingAttachments(true);
                      }}
                      onDragLeave={() => setIsDraggingAttachments(false)}
                      onDrop={(event) => {
                        event.preventDefault();
                        setIsDraggingAttachments(false);
                        const droppedFiles = Array.from(
                          event.dataTransfer.files,
                        );
                        void processSupportReplyFiles(droppedFiles);
                      }}
                    >
                      <input
                        id="supportAttachments"
                        type="file"
                        className="myn-sup-dropzone-input"
                        multiple
                        accept="image/png,image/jpeg,image/jpg,image/webp,application/pdf,text/plain,.doc,.docx"
                        onChange={(event) =>
                          void handleSupportReplyAttachmentChange(event)
                        }
                      />
                      <i className="bi bi-cloud-arrow-up myn-sup-dropzone-icon" />
                      <p className="myn-sup-dropzone-title">
                        Drag &amp; drop files here or{" "}
                        <span className="myn-sup-dropzone-browse">Browse</span>
                      </p>
                      <p className="myn-sup-dropzone-meta">
                        Up to {SUPPORT_ATTACHMENT_MAX_COUNT} files • Max 3 MB
                        each (JPG, PNG, WEBP, PDF, DOC, DOCX, TXT)
                      </p>
                    </label>
                  </div>

                  <SupportAttachmentPreview
                    attachments={replyAttachments}
                    onRemove={handleRemoveSupportReplyAttachment}
                  />
                </div>

                {/* Internal note */}
                <div className="myn-sup-field myn-sup-tkt-form-block">
                  <label htmlFor="internalNote" className="myn-sup-field-label">
                    Internal Note
                  </label>
                  <textarea
                    id="internalNote"
                    className="myn-sup-textarea"
                    rows={4}
                    maxLength={MAX_INTERNAL_NOTE_LENGTH}
                    placeholder={teamTextGuidance.internalNotePlaceholder}
                    value={internalNote}
                    onChange={(event) => setInternalNote(event.target.value)}
                  />
                  <div className="myn-sup-tkt-help is-right">
                    {internalNote.length}/{MAX_INTERNAL_NOTE_LENGTH}
                  </div>
                </div>

                {/* Save button */}
                <button
                  type="button"
                  className="myn-sup-btn is-primary is-full"
                  disabled={
                    updatingTicketId === selectedTicket.id ||
                    !canUpdateSelectedTicket
                  }
                  title={
                    canUpdateSelectedTicket
                      ? "Update ticket"
                      : "Make a status, reply, attachment, or note change before updating"
                  }
                  onClick={() => void handleUpdateTicket()}
                >
                  {updatingTicketId === selectedTicket.id ? (
                    <>
                      <span className="myn-sup-spinner on-dark" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check2-circle" />
                      Update Ticket
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
};

export default SupportTicketsPage;