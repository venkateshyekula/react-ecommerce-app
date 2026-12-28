import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent
} from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import CustomDropdown from "../components/common/CustomDropdown";
import { useCustomToast } from "../components/common/useCustomToast";
import SupportAttachmentPreview from "../components/support/SupportAttachmentPreview";
import { useAuth } from "../context/useAuth";
import { customerSupportService } from "../services/customerSupportService";
import { notificationService } from "../services/notificationService";
import "../styles/contactSupport.css";
import type {
  CustomerSupportTicket,
  SupportTicketAttachment,
  SupportTicketCategory,
  SupportTicketIssueType,
  SupportTicketPriority,
  SupportTicketStatus
} from "../types/customerSupport";
import {
  convertFileToSupportAttachment,
  SUPPORT_ATTACHMENT_MAX_COUNT
} from "../utils/supportAttachmentUtils";
import { createSupportTeamNewTicketNotification } from "../utils/supportNotificationUtils";

interface ContactSupportFormValues {
  category: SupportTicketCategory;
  priority: SupportTicketPriority;
  subject: string;
  message: string;
  orderId: string;
  returnRequestId: string;
  issueType: SupportTicketIssueType;
}

const initialValues: ContactSupportFormValues = {
  category: "ORDER",
  priority: "MEDIUM",
  subject: "",
  message: "",
  orderId: "",
  returnRequestId: "",
  issueType: "GENERAL"
};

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
  { label: "Other", value: "OTHER" }
];

const priorityOptions: Array<{
  label: string;
  value: SupportTicketPriority;
}> = [
  { label: "Low", value: "LOW" },
  { label: "Medium", value: "MEDIUM" },
  { label: "High", value: "HIGH" },
  { label: "Urgent", value: "URGENT" }
];

const issueTypeOptions: Array<{
  label: string;
  value: SupportTicketIssueType;
}> = [
  { value: "GENERAL", label: "General return query" },
  { value: "RAISE_RETURN_ISSUE", label: "Raise return issue" },
  { value: "REFUND_DELAY", label: "Refund delay" },
  { value: "QC_REJECTED", label: "QC rejected" },
  { value: "PICKUP_DELAY", label: "Pickup delay" },
  { value: "PICKUP_FAILED", label: "Pickup failed" },
  { value: "RETURN_STATUS_QUERY", label: "Return status query" },
  { value: "OTHER", label: "Other" }
];

const validIssueTypes: SupportTicketIssueType[] = [
  "GENERAL",
  "RAISE_RETURN_ISSUE",
  "REFUND_DELAY",
  "QC_REJECTED",
  "PICKUP_DELAY",
  "PICKUP_FAILED",
  "RETURN_STATUS_QUERY",
  "OTHER"
];

const activeDuplicateStatuses: SupportTicketStatus[] = [
  "OPEN",
  "IN_PROGRESS",
  "ON_HOLD",
  "RESOLVED"
];

const MIN_SUBJECT_LENGTH = 8;
const MAX_SUBJECT_LENGTH = 120;
const MIN_MESSAGE_LENGTH = 20;
const MAX_MESSAGE_LENGTH = 1500;
const MAX_DUPLICATE_REASON_LENGTH = 300;
const ORDER_ID_PATTERN = /^(ORD|ORDER)-[A-Z0-9-]+$/i;

const validCategories = categoryOptions.map((option) => option.value);
const validPriorities = priorityOptions.map((option) => option.value);

const getValidIssueType = (
  value: string | null | undefined
): SupportTicketIssueType => {
  if (value && validIssueTypes.includes(value as SupportTicketIssueType)) {
    return value as SupportTicketIssueType;
  }

  return "GENERAL";
};

const getValidCategory = (
  value: string | null | undefined
): SupportTicketCategory => {
  if (value && validCategories.includes(value as SupportTicketCategory)) {
    return value as SupportTicketCategory;
  }

  return "ORDER";
};

const getValidPriority = (
  value: string | null | undefined
): SupportTicketPriority => {
  if (value && validPriorities.includes(value as SupportTicketPriority)) {
    return value as SupportTicketPriority;
  }

  return "MEDIUM";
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
    return "-";
  }

  const parsedDate = new Date(dateValue);

  if (Number.isNaN(parsedDate.getTime())) {
    return "-";
  }

  return parsedDate.toLocaleString("en-IN");
};

const buildReturnMessageTemplate = ({
  orderId,
  returnRequestId,
  issueType
}: {
  orderId: string;
  returnRequestId: string;
  issueType: SupportTicketIssueType;
}): string => {
  const heading =
    issueType === "RAISE_RETURN_ISSUE"
      ? "I need help with my return request."
      : "I need support for my return/refund.";

  return [
    heading,
    "",
    orderId ? `Order ID: ${orderId}` : "",
    returnRequestId ? `Return Request ID: ${returnRequestId}` : "",
    "",
    "Issue details:"
  ]
    .filter(Boolean)
    .join("\n");
};

const buildSupportTicketsUrl = ({
  orderId,
  returnRequestId,
  ticketId
}: {
  orderId?: string;
  returnRequestId?: string;
  ticketId?: string;
}): string => {
  const params = new URLSearchParams();

  if (orderId) {
    params.set("orderId", orderId);
  }

  if (returnRequestId) {
    params.set("returnRequestId", returnRequestId);
  }

  if (ticketId) {
    params.set("ticketId", ticketId);
  }

  return params.toString()
    ? `/support-tickets?${params.toString()}`
    : "/support-tickets";
};

const ContactSupportPage = () => {
  const { currentUser } = useAuth();
  const { showToast } = useCustomToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const returnSupportPrefill = useMemo(() => {
    const orderId = searchParams.get("orderId")?.trim() ?? "";
    const returnRequestId = searchParams.get("returnRequestId")?.trim() ?? "";
    const issueType = getValidIssueType(searchParams.get("issueType")?.trim());
    const requestedCategory = searchParams.get("category")?.trim();
    const requestedSubject = searchParams.get("subject")?.trim();

    const category: SupportTicketCategory =
      requestedCategory === "RETURN_REFUND" ? "RETURN_REFUND" : "ORDER";

    const subject =
      requestedSubject ||
      (orderId
        ? `Return / Refund issue for order ${orderId}`
        : "Return / Refund issue");

    const message = buildReturnMessageTemplate({
      orderId,
      returnRequestId,
      issueType
    });

    return {
      category,
      orderId,
      returnRequestId,
      issueType,
      subject,
      message
    };
  }, [searchParams]);

  const [values, setValues] =
    useState<ContactSupportFormValues>(initialValues);
  const [errors, setErrors] = useState<
    Partial<Record<keyof ContactSupportFormValues, string>>
  >({});
  const [serverError, setServerError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [attachments, setAttachments] = useState<SupportTicketAttachment[]>([]);
  const [isDraggingFiles, setIsDraggingFiles] = useState<boolean>(false);
  const [existingReturnTickets, setExistingReturnTickets] = useState<
    CustomerSupportTicket[]
  >([]);
  const [isCheckingExistingTickets, setIsCheckingExistingTickets] =
    useState<boolean>(false);
  const [allowDuplicateCreation, setAllowDuplicateCreation] =
    useState<boolean>(false);
  const [duplicateReason, setDuplicateReason] = useState<string>("");

  const primaryExistingTicket = existingReturnTickets[0] ?? null;
  const hasDuplicateTicket = existingReturnTickets.length > 0;
  const shouldBlockDuplicateSubmit =
    hasDuplicateTicket && !allowDuplicateCreation;

  // Initialize form state once from URL search params
  useEffect(() => {
    if (
      !returnSupportPrefill.orderId &&
      !returnSupportPrefill.returnRequestId &&
      returnSupportPrefill.category !== "RETURN_REFUND"
    ) {
      return;
    }

    setValues((previousValues) => ({
      ...previousValues,
      category: returnSupportPrefill.category,
      orderId: returnSupportPrefill.orderId || previousValues.orderId,
      returnRequestId:
        returnSupportPrefill.returnRequestId ||
        previousValues.returnRequestId,
      issueType: returnSupportPrefill.issueType,
      subject: returnSupportPrefill.subject || previousValues.subject,
      message:
        previousValues.message.trim().length > 0
          ? previousValues.message
          : returnSupportPrefill.message
    }));
  }, [returnSupportPrefill]);

  // Check for duplicate active tickets dynamically based on values.orderId and values.returnRequestId
  useEffect(() => {
    const checkExistingReturnTickets = async (): Promise<void> => {
      if (!currentUser) {
        setExistingReturnTickets([]);
        setAllowDuplicateCreation(false);
        setDuplicateReason("");
        return;
      }

      const orderId = values.orderId.trim();
      const returnRequestId = values.returnRequestId.trim();

      if (!orderId && !returnRequestId) {
        setExistingReturnTickets([]);
        setAllowDuplicateCreation(false);
        setDuplicateReason("");
        return;
      }

      try {
        setIsCheckingExistingTickets(true);

        const userTickets = await customerSupportService.getTicketsByUserId(
          currentUser.id
        );

        const matchingTickets = userTickets.filter((ticket) => {
          const ticketReturnRequestId = getTicketOptionalValue(ticket, [
            "returnRequestId",
            "relatedReturnRequestId",
            "returnId"
          ]);

          const matchesOrder = !orderId || ticket.orderId === orderId;

          const matchesReturn =
            !returnRequestId ||
            ticketReturnRequestId === returnRequestId ||
            ticket.subject.includes(returnRequestId) ||
            ticket.message.includes(returnRequestId);

          return (
            ticket.category === "RETURN_REFUND" &&
            activeDuplicateStatuses.includes(ticket.status) &&
            matchesOrder &&
            matchesReturn
          );
        });

        setExistingReturnTickets(matchingTickets);
        setAllowDuplicateCreation(false);
        setDuplicateReason("");
      } catch {
        setExistingReturnTickets([]);
        setAllowDuplicateCreation(false);
        setDuplicateReason("");
      } finally {
        setIsCheckingExistingTickets(false);
      }
    };

    void checkExistingReturnTickets();
  }, [currentUser, values.orderId, values.returnRequestId]);

  const processAttachmentFiles = async (
    selectedFiles: File[]
  ): Promise<void> => {
    if (!currentUser || selectedFiles.length === 0) {
      return;
    }

    if (
      attachments.length + selectedFiles.length >
      SUPPORT_ATTACHMENT_MAX_COUNT
    ) {
      showToast(
        "Attachment limit reached",
        `You can upload up to ${SUPPORT_ATTACHMENT_MAX_COUNT} files.`,
        "warning"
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
            uploadedByRole: "CUSTOMER"
          })
        )
      );

      setAttachments((previousAttachments) => [
        ...previousAttachments,
        ...convertedAttachments
      ]);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to attach selected file.";

      showToast("Attachment failed", message, "danger");
    }
  };

  const handleAttachmentChange = async (
    event: ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    if (!event.target.files) {
      return;
    }

    const selectedFiles = Array.from(event.target.files);
    await processAttachmentFiles(selectedFiles);
    event.target.value = "";
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    if (!isDraggingFiles) {
      setIsDraggingFiles(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDraggingFiles(false);
    }
  };

  const handleDrop = async (
    event: DragEvent<HTMLDivElement>
  ): Promise<void> => {
    event.preventDefault();
    setIsDraggingFiles(false);

    if (!event.dataTransfer.files || event.dataTransfer.files.length === 0) {
      return;
    }

    const droppedFiles = Array.from(event.dataTransfer.files);
    await processAttachmentFiles(droppedFiles);
  };

  const handleRemoveAttachment = (attachmentId: string): void => {
    setAttachments((previousAttachments) =>
      previousAttachments.filter((attachment) => attachment.id !== attachmentId)
    );
  };

  const updateField = (
    fieldName: keyof ContactSupportFormValues,
    value: string
  ): void => {
    setValues((previousValues) => {
      if (fieldName === "category") {
        return {
          ...previousValues,
          category: getValidCategory(value)
        };
      }

      if (fieldName === "priority") {
        return {
          ...previousValues,
          priority: getValidPriority(value)
        };
      }

      if (fieldName === "issueType") {
        return {
          ...previousValues,
          issueType: getValidIssueType(value)
        };
      }

      return {
        ...previousValues,
        [fieldName]: value
      };
    });

    setErrors((previousErrors) => {
      const nextErrors = { ...previousErrors };
      delete nextErrors[fieldName];
      return nextErrors;
    });

    setServerError("");
  };

  const handleInputChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ): void => {
    const { name, value } = event.target;
    updateField(name as keyof ContactSupportFormValues, value);
  };

  const validateForm = (): boolean => {
    const nextErrors: Partial<
      Record<keyof ContactSupportFormValues, string>
    > = {};

    const normalizedSubject = values.subject.trim();
    const normalizedMessage = values.message.trim();
    const normalizedOrderId = values.orderId.trim();
    const normalizedReturnRequestId = values.returnRequestId.trim();

    if (!values.category || !validCategories.includes(values.category)) {
      nextErrors.category = "Please select a valid support category.";
    }

    if (!values.priority || !validPriorities.includes(values.priority)) {
      nextErrors.priority = "Please select a valid priority.";
    }

    if (!normalizedSubject) {
      nextErrors.subject = "Subject is required.";
    } else if (normalizedSubject.length < MIN_SUBJECT_LENGTH) {
      nextErrors.subject = `Subject should be at least ${MIN_SUBJECT_LENGTH} characters.`;
    } else if (normalizedSubject.length > MAX_SUBJECT_LENGTH) {
      nextErrors.subject = `Subject should not exceed ${MAX_SUBJECT_LENGTH} characters.`;
    }

    if (!normalizedMessage) {
      nextErrors.message = "Message is required.";
    } else if (normalizedMessage.length < MIN_MESSAGE_LENGTH) {
      nextErrors.message = `Please describe the issue in at least ${MIN_MESSAGE_LENGTH} characters.`;
    } else if (normalizedMessage.length > MAX_MESSAGE_LENGTH) {
      nextErrors.message = `Message should not exceed ${MAX_MESSAGE_LENGTH} characters.`;
    }

    if (normalizedOrderId && !ORDER_ID_PATTERN.test(normalizedOrderId)) {
      nextErrors.orderId = "Order ID should start with ORD- or ORDER-.";
    }

    if (
      values.category === "RETURN_REFUND" &&
      normalizedReturnRequestId.length === 0
    ) {
      nextErrors.returnRequestId =
        "Return Request ID is required for return/refund issues.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();

    if (!currentUser) {
      showToast(
        "Login required",
        "Please login to contact support.",
        "warning"
      );
      navigate("/login", { replace: true });
      return;
    }

    const isValid = validateForm();

    if (!isValid) {
      showToast(
        "Please fix the highlighted fields",
        "Complete the required support details before submitting.",
        "warning"
      );
      return;
    }

    if (shouldBlockDuplicateSubmit) {
      showToast(
        "Existing ticket found",
        "Please continue the existing ticket conversation or choose Create New Anyway.",
        "warning"
      );
      return;
    }

    try {
      setIsSubmitting(true);
      setServerError("");

      const normalizedReturnRequestId = values.returnRequestId.trim();
      const normalizedDuplicateReason = duplicateReason.trim();

      const finalMessage =
        allowDuplicateCreation && normalizedDuplicateReason
          ? [
              values.message.trim(),
              "",
              "Duplicate Ticket Reason:",
              normalizedDuplicateReason
            ].join("\n")
          : values.message.trim();

      const createdTicket = await customerSupportService.createTicket({
        userId: currentUser.id,
        userName: currentUser.name,
        userEmail: currentUser.email,
        category: values.category,
        priority: values.priority,
        subject: values.subject.trim(),
        message: finalMessage,
        orderId: values.orderId.trim() || undefined,
        returnRequestId: normalizedReturnRequestId || undefined,
        relatedReturnRequestId: normalizedReturnRequestId || undefined,
        issueType: values.issueType,
        attachments,
        unreadForSupport: true,
        unreadForCustomer: false
      });

      try {
        await notificationService.createNotification(
          createSupportTeamNewTicketNotification(createdTicket)
        );
      } catch {
        showToast(
          "Ticket created",
          "Ticket was created, but support notification sync failed.",
          "warning"
        );
      }

      setAttachments([]);
      setValues(initialValues);
      setAllowDuplicateCreation(false);
      setDuplicateReason("");

      showToast(
        "Support ticket created",
        `Ticket ${createdTicket.ticketId} has been submitted successfully.`,
        "success"
      );

      const createdReturnRequestId = getTicketOptionalValue(createdTicket, [
        "returnRequestId",
        "relatedReturnRequestId",
        "returnId"
      ]);

      navigate(
        buildSupportTicketsUrl({
          orderId: createdTicket.orderId,
          returnRequestId: createdReturnRequestId,
          ticketId: createdTicket.ticketId
        }),
        { replace: true }
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to create support ticket. Please try again.";

      setServerError(message);
      showToast("Support request failed", message, "danger");
    } finally {
      setIsSubmitting(false);
    }
  };

  const existingTicketReturnId = primaryExistingTicket
    ? getTicketOptionalValue(primaryExistingTicket, [
        "returnRequestId",
        "relatedReturnRequestId",
        "returnId"
      ])
    : "";

  return (
    <main className="csp-page">
      <div className="csp-shell">
        <header className="csp-header">
          <h1 className="csp-title">Contact Support</h1>
          <p className="csp-subtitle">
            Get help with orders, returns, refunds, payments and more.
          </p>
        </header>

        <div className="csp-layout">
          {/* Left Column: Create Support Ticket Form Card */}
          <section
            className="csp-card csp-form-card"
            aria-labelledby="create-ticket-heading"
          >
            <h2 id="create-ticket-heading" className="csp-card-title">
              Create Support Ticket
            </h2>

            {serverError ? (
              <div className="csp-alert csp-alert--danger" role="alert">
                {serverError}
              </div>
            ) : null}

            {values.category === "RETURN_REFUND" &&
            (values.orderId || values.returnRequestId) ? (
              <div className="csp-alert csp-alert--info">
                <div className="csp-alert__row">
                  <i className="bi bi-arrow-return-left" aria-hidden="true" />
                  <div>
                    <strong>Return-linked support request</strong>
                    <div className="csp-alert__meta">
                      {values.orderId ? (
                        <>
                          Order ID: <strong>{values.orderId}</strong>{" "}
                        </>
                      ) : null}
                      {values.returnRequestId ? (
                        <>
                          Return ID: <strong>{values.returnRequestId}</strong>
                        </>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {isCheckingExistingTickets ? (
              <div className="csp-alert csp-alert--neutral">
                <span
                  className="csp-spinner csp-spinner--dark"
                  aria-hidden="true"
                />
                <span>Checking existing return support tickets...</span>
              </div>
            ) : null}

            {primaryExistingTicket ? (
              <div className="csp-alert csp-alert--warning">
                <div className="csp-dup-box">
                  <div className="csp-dup-head">
                    <div>
                      <h3 className="csp-dup-title">
                        Existing support ticket found
                      </h3>
                      <p className="csp-dup-desc">
                        You already have an active ticket for this return or
                        order. Continue the existing conversation for faster
                        resolution.
                      </p>

                      <div className="csp-dup-badges">
                        <span className="csp-badge">
                          {primaryExistingTicket.ticketId}
                        </span>
                        <span className="csp-badge csp-badge--info">
                          {formatLabel(primaryExistingTicket.status)}
                        </span>
                        {primaryExistingTicket.orderId ? (
                          <span className="csp-badge">
                            Order: {primaryExistingTicket.orderId}
                          </span>
                        ) : null}
                        {existingTicketReturnId ? (
                          <span className="csp-badge">
                            Return: {existingTicketReturnId}
                          </span>
                        ) : null}
                      </div>

                      <div className="csp-dup-updated">
                        Last updated:{" "}
                        <strong>
                          {formatDateTime(primaryExistingTicket.updatedAt)}
                        </strong>
                      </div>
                    </div>

                    <div className="csp-dup-actions">
                      <Link
                        to={buildSupportTicketsUrl({
                          orderId:
                            primaryExistingTicket.orderId || values.orderId,
                          returnRequestId:
                            existingTicketReturnId || values.returnRequestId,
                          ticketId: primaryExistingTicket.ticketId
                        })}
                        className="csp-btn-sm"
                      >
                        <i
                          className="bi bi-ticket-detailed"
                          aria-hidden="true"
                        />
                        <span>View Existing Ticket</span>
                      </Link>

                      {!allowDuplicateCreation ? (
                        <button
                          type="button"
                          className="csp-btn-sm csp-btn-sm--pink"
                          onClick={() => setAllowDuplicateCreation(true)}
                        >
                          Create New Anyway
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="csp-btn-sm"
                          onClick={() => {
                            setAllowDuplicateCreation(false);
                            setDuplicateReason("");
                          }}
                        >
                          Cancel Duplicate
                        </button>
                      )}
                    </div>
                  </div>

                  {allowDuplicateCreation ? (
                    <div className="csp-dup-reason">
                      <label htmlFor="duplicateReason" className="csp-label">
                        Why do you want to create a new ticket?
                      </label>
                      <div className="csp-textarea-box">
                        <textarea
                          id="duplicateReason"
                          className="csp-textarea"
                          style={{ minHeight: "84px" }}
                          rows={3}
                          maxLength={MAX_DUPLICATE_REASON_LENGTH}
                          placeholder="Example: This is a different issue for the same return."
                          value={duplicateReason}
                          onChange={(event) =>
                            setDuplicateReason(event.target.value)
                          }
                        />
                        <span className="csp-counter">
                          {duplicateReason.length} /{" "}
                          {MAX_DUPLICATE_REASON_LENGTH}
                        </span>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}

            <form className="csp-form" onSubmit={handleSubmit} noValidate>
              {/* Row 1: Category & Priority */}
              <div className="csp-row-2">
                <div className="csp-field">
                  <label htmlFor="category" className="csp-label">
                    Category <span className="csp-req">*</span>
                  </label>
                  <CustomDropdown
                    id="category"
                    value={values.category}
                    options={categoryOptions}
                    invalid={Boolean(errors.category)}
                    iconClassName="bi bi-box"
                    ariaLabel="Category"
                    onChange={(nextVal) => updateField("category", nextVal)}
                  />
                  {errors.category ? (
                    <span className="csp-error">{errors.category}</span>
                  ) : null}
                </div>

                <div className="csp-field csp-field--priority">
                  <label htmlFor="priority" className="csp-label">
                    Priority <span className="csp-req">*</span>
                  </label>
                  <CustomDropdown
                    id="priority"
                    value={values.priority}
                    options={priorityOptions}
                    invalid={Boolean(errors.priority)}
                    iconClassName="bi bi-reception-3"
                    ariaLabel="Priority"
                    onChange={(nextVal) => updateField("priority", nextVal)}
                  />
                  {errors.priority ? (
                    <span className="csp-error">{errors.priority}</span>
                  ) : null}
                </div>
              </div>

              {/* Row 2: Order ID & Return Request ID */}
              <div className="csp-row-2">
                <div className="csp-field">
                  <label htmlFor="orderId" className="csp-label">
                    Order ID <span className="csp-opt">(Optional)</span>
                  </label>
                  <input
                    id="orderId"
                    name="orderId"
                    type="text"
                    className={`csp-input${errors.orderId ? " is-invalid" : ""}`}
                    placeholder="e.g. ORD-2084"
                    value={values.orderId}
                    onChange={handleInputChange}
                  />
                  {errors.orderId ? (
                    <span className="csp-error">{errors.orderId}</span>
                  ) : null}
                </div>

                <div className="csp-field">
                  <label htmlFor="returnRequestId" className="csp-label">
                    Return Request ID{" "}
                    {values.category === "RETURN_REFUND" ? (
                      <span className="csp-req">*</span>
                    ) : (
                      <span className="csp-opt">(Optional)</span>
                    )}
                  </label>
                  <input
                    id="returnRequestId"
                    name="returnRequestId"
                    type="text"
                    className={`csp-input${
                      errors.returnRequestId ? " is-invalid" : ""
                    }`}
                    placeholder="e.g. RET-1042"
                    value={values.returnRequestId}
                    onChange={handleInputChange}
                  />
                  {errors.returnRequestId ? (
                    <span className="csp-error">{errors.returnRequestId}</span>
                  ) : null}
                </div>
              </div>

              {/* Conditional Return Issue Type */}
              {values.category === "RETURN_REFUND" ? (
                <div className="csp-field">
                  <label htmlFor="issueType" className="csp-label">
                    Return Issue Type
                  </label>
                  <CustomDropdown
                    id="issueType"
                    value={values.issueType}
                    options={issueTypeOptions}
                    iconClassName="bi bi-tag"
                    ariaLabel="Return issue type"
                    onChange={(nextVal) => updateField("issueType", nextVal)}
                  />
                </div>
              ) : null}

              {/* Subject */}
              <div className="csp-field">
                <label htmlFor="subject" className="csp-label">
                  Subject <span className="csp-req">*</span>
                </label>
                <input
                  id="subject"
                  name="subject"
                  type="text"
                  maxLength={MAX_SUBJECT_LENGTH}
                  className={`csp-input${errors.subject ? " is-invalid" : ""}`}
                  placeholder="Refund status for my order"
                  value={values.subject}
                  onChange={handleInputChange}
                />
                {errors.subject ? (
                  <span className="csp-error">{errors.subject}</span>
                ) : null}
              </div>

              {/* Message with in-box counter */}
              <div className="csp-field">
                <label htmlFor="message" className="csp-label">
                  Message <span className="csp-req">*</span>
                </label>
                <div
                  className={`csp-textarea-box${
                    errors.message ? " is-invalid" : ""
                  }`}
                >
                  <textarea
                    id="message"
                    name="message"
                    className="csp-textarea"
                    rows={5}
                    maxLength={MAX_MESSAGE_LENGTH}
                    placeholder="Describe your support issue in detail..."
                    value={values.message}
                    onChange={handleInputChange}
                  />
                  <span className="csp-counter" aria-live="polite">
                    {values.message.length} / {MAX_MESSAGE_LENGTH}
                  </span>
                </div>
                {errors.message ? (
                  <span className="csp-error">{errors.message}</span>
                ) : null}
              </div>

              {/* Attachments Drag & Drop Zone */}
              <div className="csp-field">
                <label htmlFor="supportAttachments" className="csp-label">
                  Attachments <span className="csp-opt">(Optional)</span>
                </label>

                <div
                  className={`csp-dropzone${
                    isDraggingFiles ? " is-dragging" : ""
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={(event) => void handleDrop(event)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  aria-label="Upload attachments"
                >
                  <input
                    ref={fileInputRef}
                    id="supportAttachments"
                    type="file"
                    className="csp-dropzone__input"
                    multiple
                    accept="image/png,image/jpeg,image/jpg,image/webp,application/pdf,text/plain,.doc,.docx"
                    onChange={(event) => void handleAttachmentChange(event)}
                    tabIndex={-1}
                  />

                  <i
                    className="bi bi-cloud-arrow-up csp-dropzone__icon"
                    aria-hidden="true"
                  />
                  <p className="csp-dropzone__text">
                    Drag &amp; drop files here or{" "}
                    <span className="csp-dropzone__browse">Browse</span>
                  </p>
                  <p className="csp-dropzone__hint">
                    Up to {SUPPORT_ATTACHMENT_MAX_COUNT} files &bull; Max 3 MB
                    each (JPG, PNG, WEBP, PDF, DOC, DOCX, TXT)
                  </p>
                </div>

                {attachments.length > 0 ? (
                  <div className="csp-attachments-preview">
                    <SupportAttachmentPreview
                      attachments={attachments}
                      onRemove={handleRemoveAttachment}
                    />
                  </div>
                ) : null}
              </div>

              {/* Full-width Primary Submit CTA */}
              <div className="csp-form-actions">
                <Link to="/help-center" className="csp-btn-sm csp-cancel-btn">
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="csp-submit-btn"
                  disabled={
                    isSubmitting ||
                    isCheckingExistingTickets ||
                    shouldBlockDuplicateSubmit
                  }
                >
                  {isSubmitting ? (
                    <>
                      <span className="csp-spinner" aria-hidden="true" />
                      <span>Submitting Ticket...</span>
                    </>
                  ) : shouldBlockDuplicateSubmit ? (
                    <span>Existing Ticket Found</span>
                  ) : (
                    <span className="csp-submit-label">
                      <i className="bi bi-send" aria-hidden="true" />
                      Submit Ticket
                    </span>
                  )}
                </button>
              </div>
            </form>
          </section>

          {/* Right Column: Before Submitting & My Support Tickets */}
          <aside className="csp-sidebar" aria-label="Support guidance">
            <div className="csp-card csp-info-card">
              <div className="csp-info-head">
                <i
                  className="bi bi-info-circle csp-info-head__icon"
                  aria-hidden="true"
                />
                <h2 className="csp-info-head__title">Before Submitting</h2>
              </div>

              <ul className="csp-checklist">
                <li className="csp-checklist__item">
                  <i
                    className="bi bi-check2 csp-checklist__icon"
                    aria-hidden="true"
                  />
                  <span>Use a clear and specific subject.</span>
                </li>
                <li className="csp-checklist__item">
                  <i
                    className="bi bi-check2 csp-checklist__icon"
                    aria-hidden="true"
                  />
                  <span>Include your order ID or return ID.</span>
                </li>
                <li className="csp-checklist__item">
                  <i
                    className="bi bi-check2 csp-checklist__icon"
                    aria-hidden="true"
                  />
                  <span>Add relevant details and screenshots (if any).</span>
                </li>
                <li className="csp-checklist__item">
                  <i
                    className="bi bi-check2 csp-checklist__icon"
                    aria-hidden="true"
                  />
                  <span>We usually respond within 24 hours.</span>
                </li>
              </ul>
            </div>

            <div className="csp-tickets-card">
              <div className="csp-tickets-head">
                <i
                  className="bi bi-ticket-perforated csp-tickets-head__icon"
                  aria-hidden="true"
                />
                <h2 className="csp-tickets-head__title">My Support Tickets</h2>
              </div>

              <p className="csp-tickets-desc">
                View and track the status of your support requests.
              </p>

              <Link to="/support-tickets" className="csp-tickets-link">
                <span>View My Tickets</span>
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </div>

    </main>
  );
};

export default ContactSupportPage;