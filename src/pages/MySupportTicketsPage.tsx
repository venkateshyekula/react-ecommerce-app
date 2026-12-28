import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent
} from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import CustomDropdown from "../components/common/CustomDropdown";
import { useCustomToast } from "../components/common/useCustomToast";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import SupportAttachmentPreview from "../components/support/SupportAttachmentPreview";
import SupportConversationThread from "../components/support/SupportConversationThread";
import { useAuth } from "../context/useAuth";
import { customerSupportService } from "../services/customerSupportService";
import { notificationService } from "../services/notificationService";
import "../styles/mySupportTickets.css";
import type {
  CustomerSupportTicket,
  SupportTicketAttachment,
  SupportTicketStatus
} from "../types/customerSupport";
import {
  convertFileToSupportAttachment,
  SUPPORT_ATTACHMENT_MAX_COUNT
} from "../utils/supportAttachmentUtils";
import { createSupportTeamCustomerReplyNotification } from "../utils/supportNotificationUtils";
import {
  createSupportTicketActivity,
  createSupportTicketMessage,
  getNextStatusAfterCustomerReply,
  getTicketActivities,
  getTicketMessages
} from "../utils/supportTicketUtils";

type StatusFilterValue = "ALL" | SupportTicketStatus;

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
  isPending?: boolean;
}

const TICKETS_PER_PAGE = 5;
const MIN_CUSTOMER_REPLY_LENGTH = 2;
const MAX_CUSTOMER_REPLY_LENGTH = 1000;

const formatLabel = (value: string): string => {
  if (!value) {
    return "";
  }

  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const formatDateTime = (dateValue?: string): string => {
  if (!dateValue) {
    return "—";
  }

  const parsedDate = new Date(dateValue);
  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  });
};

const getTicketOptionalValue = (
  ticket: CustomerSupportTicket,
  keys: string[]
): string => {
  const source = ticket as unknown as Record<string, unknown>;

  for (const key of keys) {
    const value = source[key];

    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }

    if (typeof value === "number") {
      return String(value);
    }
  }

  return "";
};

const isMessageLikeActivity = (label: string): boolean => {
  const normalizedLabel = label.toLowerCase();

  return (
    normalizedLabel.includes("support replied") ||
    normalizedLabel.includes("customer replied")
  );
};

const getSupportTimelineItems = (
  ticket: CustomerSupportTicket
): SupportTimelineItem[] => {
  const activityItems: SupportTimelineItem[] = getTicketActivities(ticket)
    .filter((activity) => !isMessageLikeActivity(activity.label))
    .map((activity) => ({
      id: `activity-${activity.id}`,
      label: activity.label,
      description: activity.description,
      actorName:
        activity.createdByRole === "SUPPORT"
          ? ticket.assignedToSupportName ?? "Support Team"
          : activity.createdByRole === "CUSTOMER"
            ? ticket.userName
            : "ShopEase System",
      createdAt: activity.createdAt,
      type: activity.label.toLowerCase().includes("created")
        ? "TICKET_CREATED"
        : activity.label.toLowerCase().includes("status") ||
            activity.label.toLowerCase().includes("updated")
          ? "STATUS_UPDATE"
          : "SYSTEM"
    }));

  const messageItems: SupportTimelineItem[] = getTicketMessages(ticket).map(
    (message) => ({
      id: `message-${message.id}`,
      label:
        message.authorRole === "SUPPORT"
          ? "Response from support"
          : message.authorRole === "CUSTOMER"
            ? "Customer replied"
            : "System update",
      description: message.message,
      actorName: message.authorName,
      createdAt: message.createdAt,
      type:
        message.authorRole === "SUPPORT"
          ? "SUPPORT_MESSAGE"
          : message.authorRole === "CUSTOMER"
            ? "CUSTOMER_MESSAGE"
            : "SYSTEM"
    })
  );

  const timelineItems = [...activityItems, ...messageItems].sort(
    (firstItem, secondItem) =>
      new Date(firstItem.createdAt).getTime() -
      new Date(secondItem.createdAt).getTime()
  );

  const uniqueTimelineItems = new Map<string, SupportTimelineItem>();

  timelineItems.forEach((item) => {
    const uniqueKey = `${item.label}-${item.description}-${item.createdAt}`;
    if (!uniqueTimelineItems.has(uniqueKey)) {
      uniqueTimelineItems.set(uniqueKey, item);
    }
  });

  const resolvedList = Array.from(uniqueTimelineItems.values());

  if (ticket.status !== "RESOLVED" && ticket.status !== "CLOSED") {
    resolvedList.push({
      id: `awaiting-${ticket.id}`,
      label: "Awaiting resolution",
      description: "",
      actorName: "",
      createdAt: "",
      type: "SYSTEM",
      isPending: true
    });
  }

  return resolvedList;
};

const getTimelineIconClass = (
  type: SupportTimelineItemType,
  isPending?: boolean
): string => {
  if (isPending) {
    return "bi bi-hourglass-split";
  }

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

const getTimelineStepClass = (
  type: SupportTimelineItemType,
  index: number,
  totalItems: number,
  isPending?: boolean
): string => {
  if (isPending) {
    return "pending system";
  }

  const stateClass = index === totalItems - 1 ? "active" : "completed";

  switch (type) {
    case "SUPPORT_MESSAGE":
      return `${stateClass} support`;
    case "CUSTOMER_MESSAGE":
      return `${stateClass} customer`;
    case "STATUS_UPDATE":
      return `${stateClass} status`;
    case "TICKET_CREATED":
      return `${stateClass} created`;
    case "SYSTEM":
    default:
      return `${stateClass} system`;
  }
};

const getTimelineStepDescription = (
  type: SupportTimelineItemType,
  isPending?: boolean
): string => {
  if (isPending) {
    return "Waiting for our support team to resolve this request.";
  }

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

const validateCustomerReply = ({
  ticket,
  replyText,
  attachmentCount
}: {
  ticket: CustomerSupportTicket;
  replyText: string;
  attachmentCount: number;
}): string | null => {
  const trimmedReply = replyText.trim();

  if (ticket.status === "CLOSED") {
    return "Closed tickets cannot be replied to.";
  }

  if (!trimmedReply && attachmentCount === 0) {
    return "Please enter a message or attach evidence before sending your reply.";
  }

  if (
    trimmedReply.length > 0 &&
    trimmedReply.length < MIN_CUSTOMER_REPLY_LENGTH
  ) {
    return `Reply should be at least ${MIN_CUSTOMER_REPLY_LENGTH} characters.`;
  }

  if (trimmedReply.length > MAX_CUSTOMER_REPLY_LENGTH) {
    return `Reply should not exceed ${MAX_CUSTOMER_REPLY_LENGTH} characters.`;
  }

  return null;
};

const buildContactSupportUrl = ({
  orderId,
  returnRequestId
}: {
  orderId?: string;
  returnRequestId?: string;
}): string => {
  const params = new URLSearchParams();

  if (orderId || returnRequestId) {
    params.set("category", "RETURN_REFUND");
  }

  if (orderId) {
    params.set("orderId", orderId);
  }

  if (returnRequestId) {
    params.set("returnRequestId", returnRequestId);
  }

  if (orderId) {
    params.set("subject", `Return / Refund issue for order ${orderId}`);
  }

  return params.toString()
    ? `/contact-support?${params.toString()}`
    : "/contact-support";
};

const buildPageNumbers = (
  currentPage: number,
  totalPages: number
): Array<number | "ellipsis"> => {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages: Array<number | "ellipsis"> = [1];

  if (currentPage > 3) {
    pages.push("ellipsis");
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }

  if (currentPage < totalPages - 2) {
    pages.push("ellipsis");
  }

  pages.push(totalPages);
  return pages;
};

const MySupportTicketsPage = () => {
  const { currentUser } = useAuth();
  const { showToast } = useCustomToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const orderIdFilter = searchParams.get("orderId")?.trim() ?? "";
  const returnRequestIdFilter =
    searchParams.get("returnRequestId")?.trim() ?? "";
  const supportRequestIdFilter =
    searchParams.get("supportRequestId")?.trim() ??
    searchParams.get("ticketId")?.trim() ??
    "";

  const [tickets, setTickets] = useState<CustomerSupportTicket[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [searchText, setSearchText] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>("ALL");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedTicketId, setSelectedTicketId] = useState<string>("");
  const [replyByTicketId, setReplyByTicketId] = useState<
    Record<string, string>
  >({});
  const [attachmentsByTicketId, setAttachmentsByTicketId] = useState<
    Record<string, SupportTicketAttachment[]>
  >({});
  const [replyingTicketId, setReplyingTicketId] = useState<string>("");

  const detailRef = useRef<HTMLElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadTickets = useCallback(async (): Promise<void> => {
    if (!currentUser) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage("");

      const data = await customerSupportService.getTicketsByUserId(
        currentUser.id
      );

      setTickets(
        [...data].sort(
          (first, second) =>
            new Date(second.createdAt).getTime() -
            new Date(first.createdAt).getTime()
        )
      );
    } catch {
      setErrorMessage(
        "Unable to load support tickets. Please make sure JSON Server is running."
      );
    } finally {
      setIsLoading(false);
    }
  }, [currentUser, navigate]);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const statusCounts = useMemo(() => {
    return {
      ALL: tickets.length,
      OPEN: tickets.filter((ticket) => ticket.status === "OPEN").length,
      IN_PROGRESS: tickets.filter((ticket) => ticket.status === "IN_PROGRESS")
        .length,
      ON_HOLD: tickets.filter((ticket) => ticket.status === "ON_HOLD").length,
      RESOLVED: tickets.filter((ticket) => ticket.status === "RESOLVED").length,
      CLOSED: tickets.filter((ticket) => ticket.status === "CLOSED").length
    };
  }, [tickets]);

  const statusFilterOptions = useMemo(
    () => [
      { value: "ALL", label: `All Tickets (${statusCounts.ALL})` },
      { value: "OPEN", label: `Open (${statusCounts.OPEN})` },
      {
        value: "IN_PROGRESS",
        label: `In Progress (${statusCounts.IN_PROGRESS})`
      },
      { value: "ON_HOLD", label: `On Hold (${statusCounts.ON_HOLD})` },
      { value: "RESOLVED", label: `Resolved (${statusCounts.RESOLVED})` },
      { value: "CLOSED", label: `Closed (${statusCounts.CLOSED})` }
    ],
    [statusCounts]
  );

  const hasContextFilter =
    orderIdFilter.length > 0 ||
    returnRequestIdFilter.length > 0 ||
    supportRequestIdFilter.length > 0;

  const filteredTickets = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return tickets.filter((ticket) => {
      const ticketOrderId = ticket.orderId ?? "";
      const ticketReturnRequestId = getTicketOptionalValue(ticket, [
        "returnRequestId",
        "relatedReturnRequestId",
        "returnId"
      ]);
      const ticketSupportRequestId = getTicketOptionalValue(ticket, [
        "ticketId",
        "supportRequestId",
        "id"
      ]);

      const matchesOrder = !orderIdFilter || ticketOrderId === orderIdFilter;
      const matchesReturnRequest =
        !returnRequestIdFilter ||
        ticketReturnRequestId === returnRequestIdFilter ||
        ticket.message.includes(returnRequestIdFilter) ||
        ticket.subject.includes(returnRequestIdFilter);
      const matchesSupportRequest =
        !supportRequestIdFilter ||
        ticketSupportRequestId === supportRequestIdFilter;

      if (!matchesOrder || !matchesReturnRequest || !matchesSupportRequest) {
        return false;
      }

      if (statusFilter !== "ALL" && ticket.status !== statusFilter) {
        return false;
      }

      if (!query) {
        return true;
      }

      const haystack = [
        ticket.ticketId,
        ticket.subject,
        ticket.message,
        ticket.category,
        formatLabel(ticket.category),
        ticket.status,
        formatLabel(ticket.status),
        ticket.priority,
        ticketOrderId,
        ticketReturnRequestId
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [
    tickets,
    orderIdFilter,
    returnRequestIdFilter,
    supportRequestIdFilter,
    statusFilter,
    searchText
  ]);

  const highlightedTicketId = useMemo(() => {
    if (filteredTickets.length === 0) {
      return "";
    }

    if (supportRequestIdFilter) {
      const matched = filteredTickets.find(
        (ticket) =>
          ticket.ticketId === supportRequestIdFilter ||
          ticket.id === supportRequestIdFilter
      );
      if (matched) {
        return matched.id;
      }
    }

    if (hasContextFilter) {
      return filteredTickets[0].id;
    }

    return "";
  }, [filteredTickets, hasContextFilter, supportRequestIdFilter]);

  // Pagination calculations
  const totalPages = Math.max(
    1,
    Math.ceil(filteredTickets.length / TICKETS_PER_PAGE)
  );
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * TICKETS_PER_PAGE;
  const paginatedTickets = filteredTickets.slice(
    startIndex,
    startIndex + TICKETS_PER_PAGE
  );

  // Sync selected ticket and page when context filter or filtered list updates
  useEffect(() => {
    if (filteredTickets.length === 0) {
      setSelectedTicketId("");
      return;
    }

    if (highlightedTicketId) {
      const targetIndex = filteredTickets.findIndex(
        (ticket) => ticket.id === highlightedTicketId
      );
      if (targetIndex >= 0) {
        setSelectedTicketId(highlightedTicketId);
        setCurrentPage(Math.floor(targetIndex / TICKETS_PER_PAGE) + 1);
        return;
      }
    }

    const stillExists = filteredTickets.some(
      (ticket) => ticket.id === selectedTicketId
    );
    if (!stillExists) {
      setSelectedTicketId(filteredTickets[0].id);
      setCurrentPage(1);
    }
  }, [filteredTickets, highlightedTicketId, selectedTicketId]);

  const selectedTicket =
    filteredTickets.find((ticket) => ticket.id === selectedTicketId) ??
    paginatedTickets[0] ??
    null;

  const handleSelectTicket = (ticketId: string): void => {
    setSelectedTicketId(ticketId);
    if (window.innerWidth <= 960) {
      window.setTimeout(() => {
        detailRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }, 60);
    }
  };

  const handleReplyAttachmentChange = async (
    ticketId: string,
    event: ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    if (!currentUser || !event.target.files) {
      return;
    }

    const existingAttachments = attachmentsByTicketId[ticketId] ?? [];
    const selectedFiles = Array.from(event.target.files);

    if (
      existingAttachments.length + selectedFiles.length >
      SUPPORT_ATTACHMENT_MAX_COUNT
    ) {
      showToast(
        "Attachment limit reached",
        `You can upload up to ${SUPPORT_ATTACHMENT_MAX_COUNT} files.`,
        "warning"
      );
      event.target.value = "";
      return;
    }

    try {
      const convertedAttachments = await Promise.all(
        selectedFiles.map((file) =>
          convertFileToSupportAttachment({
            file,
            uploadedByUserId: currentUser.id,
            uploadedByName: currentUser.name,
            uploadedByRole: "CUSTOMER"
          })
        )
      );

      setAttachmentsByTicketId((previousValues) => ({
        ...previousValues,
        [ticketId]: [...existingAttachments, ...convertedAttachments]
      }));
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to attach selected file.";

      showToast("Attachment failed", message, "danger");
    } finally {
      event.target.value = "";
    }
  };

  const handleRemoveReplyAttachment = (
    ticketId: string,
    attachmentId: string
  ): void => {
    setAttachmentsByTicketId((previousValues) => ({
      ...previousValues,
      [ticketId]: (previousValues[ticketId] ?? []).filter(
        (attachment) => attachment.id !== attachmentId
      )
    }));
  };

  const handleCustomerReply = async (
    ticket: CustomerSupportTicket
  ): Promise<void> => {
    if (!currentUser) {
      return;
    }

    const replyText = replyByTicketId[ticket.id]?.trim() ?? "";
    const replyAttachments = attachmentsByTicketId[ticket.id] ?? [];

    const validationMessage = validateCustomerReply({
      ticket,
      replyText,
      attachmentCount: replyAttachments.length
    });

    if (validationMessage) {
      showToast("Reply validation failed", validationMessage, "warning");
      return;
    }

    try {
      setReplyingTicketId(ticket.id);

      const existingMessages = getTicketMessages(ticket);
      const existingActivities = getTicketActivities(ticket);
      const willReopenTicket = ticket.status === "RESOLVED";
      const replyMessage = replyText || "Customer added attachment evidence.";

      const nextMessage = createSupportTicketMessage({
        authorId: currentUser.id,
        authorName: currentUser.name,
        authorRole: "CUSTOMER",
        message: replyMessage,
        attachments: replyAttachments
      });

      const nextActivity = createSupportTicketActivity({
        label: willReopenTicket ? "Ticket Reopened" : "Customer Replied",
        description: willReopenTicket
          ? `${currentUser.name} reopened the ticket by adding a reply.`
          : `${currentUser.name} added a reply.`,
        createdByRole: "CUSTOMER"
      });

      const updatedTicket = await customerSupportService.updateTicket(
        ticket.id,
        {
          status: getNextStatusAfterCustomerReply(ticket.status),
          messages: [...existingMessages, nextMessage],
          activities: [...existingActivities, nextActivity],
          unreadForSupport: true,
          unreadForCustomer: false
        }
      );

      await notificationService.createNotification(
        createSupportTeamCustomerReplyNotification(updatedTicket)
      );

      setTickets((previousTickets) =>
        previousTickets.map((existingTicket) =>
          existingTicket.id === updatedTicket.id
            ? updatedTicket
            : existingTicket
        )
      );

      setReplyByTicketId((previousValues) => ({
        ...previousValues,
        [ticket.id]: ""
      }));

      setAttachmentsByTicketId((previousValues) => ({
        ...previousValues,
        [ticket.id]: []
      }));

      showToast(
        willReopenTicket ? "Ticket reopened" : "Reply sent",
        willReopenTicket
          ? `Your reply reopened ticket ${updatedTicket.ticketId}.`
          : `Your reply was added to ticket ${updatedTicket.ticketId}.`,
        "success"
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to add reply. Please try again.";

      setErrorMessage(message);
      showToast("Reply failed", message, "danger");
    } finally {
      setReplyingTicketId("");
    }
  };

  if (isLoading) {
    return (
      <main className="mst-page">
        <div className="mst-shell">
          <Loader message="Loading support tickets..." />
        </div>
      </main>
    );
  }

  const pageNumbers = buildPageNumbers(safeCurrentPage, totalPages);

  return (
    <main className="mst-page">
      <div className="mst-shell">
        <header className="mst-header">
          <div>
            <h1 className="mst-title">My Support Tickets</h1>
            <p className="mst-subtitle">
              View, track and manage all your support requests.
            </p>
          </div>

          <Link to="/contact-support" className="mst-new-btn">
            <i className="bi bi-plus-lg" aria-hidden="true" />
            <span>New Ticket</span>
          </Link>
        </header>

        {errorMessage ? (
          <div className="mst-alert mst-alert--danger" role="alert">
            {errorMessage}
          </div>
        ) : null}

        {hasContextFilter ? (
          <div className="mst-alert mst-alert--info">
            <div>
              <strong className="mst-context-title">
                Return support context
              </strong>
              <div className="mst-context-meta">
                {orderIdFilter ? (
                  <>
                    Order ID: <strong>{orderIdFilter}</strong>{" "}
                  </>
                ) : null}
                {returnRequestIdFilter ? (
                  <>
                    Return ID: <strong>{returnRequestIdFilter}</strong>{" "}
                  </>
                ) : null}
                {supportRequestIdFilter ? (
                  <>
                    Ticket ID: <strong>{supportRequestIdFilter}</strong>
                  </>
                ) : null}
              </div>
              <div className="mst-context-note">
                Showing tickets linked to the selected return/order. The matched
                ticket is selected automatically.
              </div>
            </div>

            <div className="mst-context-actions">
              <Link
                to={buildContactSupportUrl({
                  orderId: orderIdFilter,
                  returnRequestId: returnRequestIdFilter
                })}
                className="mst-btn-outline"
              >
                <i className="bi bi-plus-lg" aria-hidden="true" />
                <span>Create Ticket</span>
              </Link>

              <Link
                to="/support-tickets"
                className="mst-btn-outline mst-btn-outline--pink"
              >
                View All Tickets
              </Link>
            </div>
          </div>
        ) : null}

        {tickets.length === 0 ? (
          <div className="mst-card" style={{ padding: "32px 20px" }}>
            <EmptyState
              title="No Support Tickets Found"
              message="You haven't submitted any support requests yet."
              action={
                <Link
                  to={buildContactSupportUrl({
                    orderId: orderIdFilter,
                    returnRequestId: returnRequestIdFilter
                  })}
                  className="mst-new-btn"
                >
                  Create Ticket
                </Link>
              }
            />
          </div>
        ) : (
          <div className="mst-workspace">
            {/* Left Column: Search, Status Dropdown, Paginated Ticket List */}
            <aside
              className="mst-card mst-list-panel"
              aria-label="Support tickets list"
            >
              <div className="mst-toolbar">
                <div className="mst-search" role="search">
                  <i
                    className="bi bi-search mst-search__icon"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    className="mst-search__input"
                    aria-label="Search tickets"
                    placeholder="Search tickets"
                    value={searchText}
                    onChange={(event) => {
                      setSearchText(event.target.value);
                      setCurrentPage(1);
                    }}
                  />
                  {searchText ? (
                    <button
                      type="button"
                      className="mst-search__clear"
                      aria-label="Clear search"
                      onClick={() => {
                        setSearchText("");
                        setCurrentPage(1);
                      }}
                    >
                      <i className="bi bi-x-lg" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>

                <CustomDropdown
                  id="ticketStatusFilter"
                  value={statusFilter}
                  options={statusFilterOptions}
                  ariaLabel="Filter tickets by status"
                  onChange={(nextVal) => {
                    setStatusFilter(nextVal as StatusFilterValue);
                    setCurrentPage(1);
                  }}
                />
              </div>

              {paginatedTickets.length === 0 ? (
                <div className="mst-list-empty">
                  <h2 className="mst-list-empty__title">No matching tickets</h2>
                  <p className="mst-list-empty__desc">
                    Try adjusting your search keyword or status filter.
                  </p>
                  <button
                    type="button"
                    className="mst-btn-outline"
                    onClick={() => {
                      setSearchText("");
                      setStatusFilter("ALL");
                      setCurrentPage(1);
                    }}
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <>
                  <div className="mst-ticket-list" role="listbox">
                    {paginatedTickets.map((ticket) => {
                      const isSelected = selectedTicket?.id === ticket.id;
                      const returnId = getTicketOptionalValue(ticket, [
                        "returnRequestId",
                        "relatedReturnRequestId",
                        "returnId"
                      ]);

                      return (
                        <button
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          key={ticket.id}
                          className={`mst-ticket-row${
                            isSelected ? " is-selected" : ""
                          }`}
                          onClick={() => handleSelectTicket(ticket.id)}
                        >
                          <div className="mst-ticket-row__main">
                            <h2 className="mst-ticket-row__subject">
                              {ticket.subject}
                            </h2>
                            <span className="mst-ticket-row__meta">
                              {ticket.ticketId} &bull;{" "}
                              {formatLabel(ticket.category)}
                            </span>
                            <div className="mst-ticket-row__badges">
                              <span
                                className={`mst-pill mst-pill--status-${ticket.status.toLowerCase()}`}
                              >
                                {formatLabel(ticket.status)}
                              </span>
                              <span
                                className={`mst-pill mst-pill--priority-${ticket.priority.toLowerCase()}`}
                              >
                                {formatLabel(ticket.priority)}
                              </span>
                              {returnId ? (
                                <span className="mst-pill mst-pill--pink">
                                  Return Linked
                                </span>
                              ) : null}
                              {ticket.unreadForCustomer ? (
                                <span className="mst-pill mst-pill--pink">
                                  New Update
                                </span>
                              ) : null}
                            </div>
                          </div>

                          <i
                            className="bi bi-chevron-right mst-ticket-row__chevron"
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>

                  {/* Pagination */}
                  <nav
                    className="mst-pagination"
                    aria-label="Support tickets pagination"
                  >
                    <div className="mst-pagination__info">
                      Showing {startIndex + 1}&ndash;
                      {Math.min(
                        startIndex + TICKETS_PER_PAGE,
                        filteredTickets.length
                      )}{" "}
                      of {filteredTickets.length}{" "}
                      {filteredTickets.length === 1 ? "ticket" : "tickets"}
                    </div>

                    {totalPages > 1 ? (
                      <div className="mst-pagination__controls">
                        <button
                          type="button"
                          className="mst-page-btn"
                          disabled={safeCurrentPage <= 1}
                          onClick={() =>
                            setCurrentPage((page) => Math.max(1, page - 1))
                          }
                          aria-label="Previous page"
                        >
                          <i
                            className="bi bi-chevron-left"
                            aria-hidden="true"
                          />
                        </button>

                        {pageNumbers.map((pageItem, idx) =>
                          pageItem === "ellipsis" ? (
                            <span
                              key={`ellipsis-${idx}`}
                              className="mst-page-ellipsis"
                            >
                              &hellip;
                            </span>
                          ) : (
                            <button
                              type="button"
                              key={pageItem}
                              className={`mst-page-btn${
                                pageItem === safeCurrentPage ? " is-active" : ""
                              }`}
                              aria-current={
                                pageItem === safeCurrentPage
                                  ? "page"
                                  : undefined
                              }
                              onClick={() => setCurrentPage(pageItem)}
                            >
                              {pageItem}
                            </button>
                          )
                        )}

                        <button
                          type="button"
                          className="mst-page-btn"
                          disabled={safeCurrentPage >= totalPages}
                          onClick={() =>
                            setCurrentPage((page) =>
                              Math.min(totalPages, page + 1)
                            )
                          }
                          aria-label="Next page"
                        >
                          <i
                            className="bi bi-chevron-right"
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    ) : null}
                  </nav>
                </>
              )}
            </aside>

            {/* Right Column: Selected Ticket Detail */}
            <section
              ref={detailRef}
              className="mst-card mst-detail-card"
              aria-label="Selected support ticket details"
            >
              {selectedTicket ? (
                (() => {
                  const ticketMessages = getTicketMessages(selectedTicket);
                  const timelineItems = getSupportTimelineItems(selectedTicket);
                  const isClosed = selectedTicket.status === "CLOSED";
                  const isHighlighted =
                    highlightedTicketId === selectedTicket.id;
                  const returnRequestId = getTicketOptionalValue(
                    selectedTicket,
                    ["returnRequestId", "relatedReturnRequestId", "returnId"]
                  );
                  const currentReply = replyByTicketId[selectedTicket.id] ?? "";
                  const currentAttachments =
                    attachmentsByTicketId[selectedTicket.id] ?? [];
                  const isSendingReply = replyingTicketId === selectedTicket.id;

                  return (
                    <>
                      {/* Ticket Summary Header */}
                      <div className="mst-detail-section">
                        {isHighlighted ? (
                          <div className="mst-linked-banner">
                            <i
                              className="bi bi-link-45deg"
                              aria-hidden="true"
                            />
                            <span>
                              You are viewing the related support ticket for the
                              selected order or return.
                            </span>
                          </div>
                        ) : null}

                        <h2 className="mst-detail-title">
                          {selectedTicket.subject}
                        </h2>
                        <p className="mst-detail-id">
                          Ticket ID: {selectedTicket.ticketId}
                        </p>

                        <div className="mst-detail-badges">
                          <span
                            className={`mst-pill mst-pill--status-${selectedTicket.status.toLowerCase()}`}
                          >
                            {formatLabel(selectedTicket.status)}
                          </span>
                          <span
                            className={`mst-pill mst-pill--priority-${selectedTicket.priority.toLowerCase()}`}
                          >
                            {formatLabel(selectedTicket.priority)}
                          </span>
                          {returnRequestId ? (
                            <span className="mst-pill mst-pill--pink">
                              Return Linked
                            </span>
                          ) : null}
                        </div>

                        <div className="mst-detail-meta-grid">
                          <span>
                            Category:{" "}
                            <strong>
                              {formatLabel(selectedTicket.category)}
                            </strong>
                          </span>
                          <span>
                            Created:{" "}
                            <strong>
                              {formatDateTime(selectedTicket.createdAt)}
                            </strong>
                          </span>
                          {selectedTicket.orderId ? (
                            <span>
                              Order ID:{" "}
                              <strong>{selectedTicket.orderId}</strong>
                            </span>
                          ) : null}
                          {returnRequestId ? (
                            <span>
                              Return ID: <strong>{returnRequestId}</strong>
                            </span>
                          ) : null}
                        </div>

                        {selectedTicket.message ? (
                          <p className="mst-initial-msg">
                            {selectedTicket.message}
                          </p>
                        ) : null}
                      </div>

                      {/* Conversation Section */}
                      <div className="mst-detail-section">
                        <SupportConversationThread
                          messages={ticketMessages}
                          title="Conversation"
                          emptyMessage="No replies yet. Add a message below if you have additional details to share."
                        />
                      </div>

                      {/* Reply Composer */}
                      <div className="mst-detail-section">
                        <h3 className="mst-section-title">
                          Reply to this Ticket
                        </h3>

                        {isClosed ? (
                          <div className="mst-closed-notice">
                            <i className="bi bi-lock" aria-hidden="true" />
                            <span>
                              This ticket is closed and no longer accepts new
                              replies. Create a new ticket if you need further
                              help.
                            </span>
                          </div>
                        ) : (
                          <>
                            <div className="mst-reply-box">
                              <textarea
                                className="mst-reply-textarea"
                                rows={3}
                                maxLength={MAX_CUSTOMER_REPLY_LENGTH}
                                placeholder="Type your message..."
                                value={currentReply}
                                onChange={(event) =>
                                  setReplyByTicketId((previousValues) => ({
                                    ...previousValues,
                                    [selectedTicket.id]: event.target.value
                                  }))
                                }
                              />
                              <span
                                className="mst-reply-counter"
                                aria-live="polite"
                              >
                                {currentReply.length} /{" "}
                                {MAX_CUSTOMER_REPLY_LENGTH}
                              </span>
                            </div>

                            {currentAttachments.length > 0 ? (
                              <div className="mst-reply-preview">
                                <SupportAttachmentPreview
                                  attachments={currentAttachments}
                                  onRemove={(attachmentId) =>
                                    handleRemoveReplyAttachment(
                                      selectedTicket.id,
                                      attachmentId
                                    )
                                  }
                                />
                              </div>
                            ) : null}

                            <div className="mst-reply-actions">
                              <div className="mst-attach-wrap">
                                <input
                                  ref={fileInputRef}
                                  id={`supportAttachments-${selectedTicket.id}`}
                                  type="file"
                                  className="mst-file-input-hidden"
                                  multiple
                                  accept="image/png,image/jpeg,image/jpg,image/webp,application/pdf,text/plain,.doc,.docx"
                                  onChange={(event) =>
                                    void handleReplyAttachmentChange(
                                      selectedTicket.id,
                                      event
                                    )
                                  }
                                />
                                <button
                                  type="button"
                                  className="mst-attach-btn"
                                  onClick={() => fileInputRef.current?.click()}
                                >
                                  <i
                                    className="bi bi-paperclip"
                                    aria-hidden="true"
                                  />
                                  <span>Attach File</span>
                                </button>
                                <span className="mst-attach-hint">
                                  Up to {SUPPORT_ATTACHMENT_MAX_COUNT} files
                                </span>
                              </div>

                              <button
                                type="button"
                                className="mst-send-btn"
                                disabled={
                                  isSendingReply ||
                                  (!currentReply.trim() &&
                                    currentAttachments.length === 0)
                                }
                                onClick={() =>
                                  void handleCustomerReply(selectedTicket)
                                }
                              >
                                {isSendingReply ? (
                                  <>
                                    <span
                                      className="mst-spinner"
                                      aria-hidden="true"
                                    />
                                    <span>Sending...</span>
                                  </>
                                ) : (
                                  <span>Send Reply</span>
                                )}
                              </button>
                            </div>
                          </>
                        )}
                      </div>

                      {/* Activity Timeline */}
                      <div className="mst-detail-section">
                        <div className="support-ticket-progress-card">
                          <div className="support-ticket-progress-header">
                            <div>
                              <h5>Ticket Activity</h5>
                              <p>
                                Current Status:{" "}
                                <strong>
                                  {formatLabel(selectedTicket.status)}
                                </strong>
                              </p>
                            </div>

                            <span
                              className={`support-ticket-status-pill ${selectedTicket.status.toLowerCase()}`}
                            >
                              {formatLabel(selectedTicket.status)}
                            </span>
                          </div>

                          <div className="support-ticket-progress-timeline">
                            {timelineItems.map((timelineItem, index) => (
                              <div
                                className={`support-ticket-progress-step ${getTimelineStepClass(
                                  timelineItem.type,
                                  index,
                                  timelineItems.length,
                                  timelineItem.isPending
                                )}`}
                                key={timelineItem.id}
                              >
                                <div className="support-ticket-progress-marker">
                                  <span
                                    className="support-ticket-progress-icon"
                                    aria-hidden="true"
                                  >
                                    <i
                                      className={getTimelineIconClass(
                                        timelineItem.type,
                                        timelineItem.isPending
                                      )}
                                    />
                                  </span>
                                </div>

                                <div className="support-ticket-progress-content">
                                  <h6>{timelineItem.label}</h6>
                                  <p className="support-ticket-progress-description">
                                    {getTimelineStepDescription(
                                      timelineItem.type,
                                      timelineItem.isPending
                                    )}
                                  </p>

                                  {!timelineItem.isPending ? (
                                    <div className="support-ticket-progress-event">
                                      <span
                                        className="support-ticket-event-dot"
                                        aria-hidden="true"
                                      />
                                      <div className="support-ticket-event-card">
                                        <strong>{timelineItem.label}</strong>
                                        {timelineItem.description ? (
                                          <p>{timelineItem.description}</p>
                                        ) : null}
                                        <div className="support-ticket-event-meta">
                                          {timelineItem.actorName ? (
                                            <span>
                                              <i
                                                className="bi bi-person-badge"
                                                aria-hidden="true"
                                              />
                                              {timelineItem.actorName}
                                            </span>
                                          ) : null}
                                          <span>
                                            <i
                                              className="bi bi-clock"
                                              aria-hidden="true"
                                            />
                                            {formatDateTime(
                                              timelineItem.createdAt
                                            )}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  ) : null}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </>
                  );
                })()
              ) : (
                <div className="mst-detail-section">
                  <div className="mst-list-empty">
                    <h2 className="mst-list-empty__title">Select a ticket</h2>
                    <p className="mst-list-empty__desc">
                      Choose a ticket from the list to view its conversation and
                      activity timeline.
                    </p>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </div>

    </main>
  );
};

export default MySupportTicketsPage;