import type { ChangeEvent, DragEvent, FC } from "react";
import { useEffect, useMemo, useState } from "react";
import {
  agentMobileExperienceService,
  getCurrentCoordinates,
} from "../../services/agentMobileExperienceService";
import type {
  AgentMobileFailureReason,
  AgentMobileTask,
  AgentMobileTaskPriority,
  AgentMobileTaskStatus,
  AgentMobileTaskUpdatePayload,
} from "../../types/agentMobileExperience";
import { resolveCoordinates } from "../../utils/geocoding";
import ResponsiveDropdown from "../common/ResponsiveDropdown";
import {
  AlertCircleIcon,
  CameraIcon,
  CheckCircleIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  TrashIcon,
  UploadCloudIcon,
  XCircleIcon,
} from "./AgentMobileIcons";

export interface AgentMobileTaskCardProps {
  task: AgentMobileTask;
  onUpdateStatus: (payload: AgentMobileTaskUpdatePayload) => Promise<void>;
  onSelectTask?: (task: AgentMobileTask) => void;
  disabled?: boolean;
}

interface StatusTransitionOptions {
  notes?: string;
  failureReason?: AgentMobileFailureReason;
  proofOtp?: string;
  proofImageUrl?: string;
}

interface FailureReasonOption {
  value: AgentMobileFailureReason;
  label: string;
}

const MAX_PROOF_IMAGE_BYTES = 3 * 1024 * 1024;
const MAX_PROOF_NOTES_LENGTH = 500;
const MAX_FAILURE_NOTES_LENGTH = 500;
const MAX_OTP_LENGTH = 8;

const failureReasonOptions: FailureReasonOption[] = [
  { value: "CUSTOMER_NOT_AVAILABLE", label: "Customer not available" },
  { value: "ADDRESS_NOT_FOUND", label: "Address not found" },
  { value: "CUSTOMER_REFUSED", label: "Customer refused" },
  { value: "PACKAGE_NOT_READY", label: "Package not ready" },
  { value: "AGENT_VEHICLE_ISSUE", label: "Agent vehicle issue" },
  { value: "WEATHER_DELAY", label: "Weather delay" },
  { value: "OTHER", label: "Other" },
];

const failureReasonDropdownOptions = [
  { value: "", label: "Select reason" },
  ...failureReasonOptions,
];

const formatEnumLabel = (value: string): string => {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const formatAmount = (amount?: number): string => {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    return "N/A";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
};

const formatDistance = (distance?: number): string => {
  if (typeof distance !== "number" || !Number.isFinite(distance)) {
    return "N/A";
  }

  return `${distance.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })} km`;
};

const formatTravelTime = (minutes?: number): string => {
  if (typeof minutes !== "number" || !Number.isFinite(minutes)) {
    return "N/A";
  }

  if (minutes < 60) {
    return `${Math.max(0, Math.round(minutes))} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = Math.round(minutes % 60);

  return remainingMinutes > 0
    ? `${hours} hr ${remainingMinutes} min`
    : `${hours} hr`;
};

const getPriorityPillClass = (priority: AgentMobileTaskPriority): string => {
  switch (priority) {
    case "CRITICAL":
      return "is-danger";
    case "HIGH":
      return "is-warning";
    case "MEDIUM":
      return "is-info";
    case "LOW":
    default:
      return "is-muted";
  }
};

const getStatusPillClass = (status: AgentMobileTaskStatus): string => {
  switch (status) {
    case "COMPLETED":
    case "DELIVERED":
    case "PICKED_UP":
      return "is-success";
    case "IN_PROGRESS":
    case "REACHED_LOCATION":
    case "ACCEPTED":
      return "is-info";
    case "RESCHEDULED":
      return "is-warning";
    case "FAILED":
    case "CANCELLED":
      return "is-danger";
    case "ASSIGNED":
    default:
      return "is-muted";
  }
};

const getProofStatusPillClass = (
  proofStatus: AgentMobileTask["proofStatus"],
): string => {
  switch (proofStatus) {
    case "VERIFIED":
      return "is-success";
    case "SUBMITTED":
      return "is-info";
    case "REJECTED":
      return "is-danger";
    case "PENDING":
      return "is-warning";
    case "NOT_REQUIRED":
    default:
      return "is-muted";
  }
};

const convertFileToDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("The selected proof image could not be processed."));
        return;
      }
      resolve(reader.result);
    };

    reader.onerror = () => {
      reject(new Error("The selected proof image could not be read."));
    };

    reader.readAsDataURL(file);
  });
};

const isSupportedImageFile = (file: File): boolean => {
  return ["image/jpeg", "image/png", "image/webp"].includes(file.type);
};

const getSuccessfulStatus = (
  taskType: AgentMobileTask["taskType"],
): AgentMobileTaskStatus => {
  switch (taskType) {
    case "RETURN_PICKUP":
      return "PICKED_UP";
    case "DELIVERY":
      return "DELIVERED";
    case "PROOF_VERIFICATION":
    case "SUPPORT_VISIT":
    default:
      return "COMPLETED";
  }
};

const getSuccessfulButtonLabel = (
  taskType: AgentMobileTask["taskType"],
): string => {
  switch (taskType) {
    case "RETURN_PICKUP":
      return "Confirm Pickup";
    case "DELIVERY":
      return "Confirm Delivery";
    case "PROOF_VERIFICATION":
      return "Complete Verification";
    case "SUPPORT_VISIT":
      return "Complete Visit";
    default:
      return "Mark Completed";
  }
};

const requiresLiveCoordinates = (
  nextStatus: AgentMobileTaskStatus,
): boolean => {
  return ["REACHED_LOCATION", "PICKED_UP", "DELIVERED"].includes(nextStatus);
};

export const AgentMobileTaskCard: FC<AgentMobileTaskCardProps> = ({
  task,
  onUpdateStatus,
  onSelectTask,
  disabled = false,
}) => {
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [showProofForm, setShowProofForm] = useState<boolean>(false);
  const [showFailureForm, setShowFailureForm] = useState<boolean>(false);
  const [proofOtp, setProofOtp] = useState<string>("");
  const [proofNotes, setProofNotes] = useState<string>("");
  const [proofImageUrl, setProofImageUrl] = useState<string>("");
  const [proofFileName, setProofFileName] = useState<string>("");
  const [failureReason, setFailureReason] = useState<
    AgentMobileFailureReason | ""
  >("");
  const [failureNotes, setFailureNotes] = useState<string>("");

  const fullAddress = useMemo(() => {
    const addressParts = [
      task.address.addressLine1,
      task.address.addressLine2,
      task.address.landmark,
      task.address.city,
      task.address.state,
      task.address.pincode,
    ].filter(
      (value): value is string =>
        typeof value === "string" && value.trim().length > 0,
    );

    return Array.from(new Set(addressParts)).join(", ");
  }, [task.address]);

  const mapUrl = useMemo(() => {
    return resolveCoordinates(
      task.address.latitude,
      task.address.longitude,
      fullAddress,
    );
  }, [fullAddress, task.address.latitude, task.address.longitude]);

  const phoneLink = task.customer.customerPhone
    ? `tel:${task.customer.customerPhone}`
    : undefined;

  const emailLink = task.customer.customerEmail
    ? `mailto:${task.customer.customerEmail}`
    : undefined;

  const hasNewProof = Boolean(proofImageUrl) || Boolean(proofOtp.trim());

  const hasExistingAcceptableProof =
    task.proofStatus === "SUBMITTED" || task.proofStatus === "VERIFIED";

  const canFinishProofRequiredTask = hasNewProof || hasExistingAcceptableProof;

  const isActionDisabled = disabled || isSaving;

  const resetProofForm = (): void => {
    setShowProofForm(false);
    setProofOtp("");
    setProofNotes("");
    setProofImageUrl("");
    setProofFileName("");
    setIsDragOver(false);
  };

  const resetFailureForm = (): void => {
    setShowFailureForm(false);
    setFailureReason("");
    setFailureNotes("");
  };

  const resetActionForms = (): void => {
    resetProofForm();
    resetFailureForm();
  };

  const captureCoordinates = async (
    required: boolean,
  ): Promise<{ latitude: number; longitude: number } | undefined> => {
    try {
      return await getCurrentCoordinates();
    } catch (caughtError) {
      if (!required) {
        return undefined;
      }

      throw new Error(
        caughtError instanceof Error
          ? caughtError.message
          : "Live location is required for this action. Enable location permission and try again.",
      );
    }
  };

  const handleStatusTransition = async (
    nextStatus: AgentMobileTaskStatus,
    options?: StatusTransitionOptions,
  ): Promise<void> => {
    if (isActionDisabled) {
      return;
    }

    setIsSaving(true);
    setErrorMessage("");

    try {
      const coordinates = await captureCoordinates(
        requiresLiveCoordinates(nextStatus),
      );

      await onUpdateStatus({
        task,
        nextStatus,
        notes: options?.notes?.trim() || undefined,
        failureReason: options?.failureReason,
        proofOtp: options?.proofOtp?.trim() || undefined,
        proofImageUrl: options?.proofImageUrl || undefined,
        coordinates,
      });

      resetActionForms();
    } catch (caughtError) {
      setErrorMessage(
        caughtError instanceof Error
          ? caughtError.message
          : "Failed to update the task status.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const processProofFile = async (file: File): Promise<boolean> => {
    if (!isSupportedImageFile(file)) {
      setErrorMessage("Select a JPG, PNG, or WEBP image.");
      return false;
    }

    if (file.size > MAX_PROOF_IMAGE_BYTES) {
      setErrorMessage("Proof image must not exceed 3 MB.");
      return false;
    }

    try {
      const dataUrl = await convertFileToDataUrl(file);
      setProofImageUrl(dataUrl);
      setProofFileName(file.name);
      return true;
    } catch (caughtError) {
      setErrorMessage(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to process the selected proof image.",
      );
      return false;
    }
  };

  const handleProofImageChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    setErrorMessage("");
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const ok = await processProofFile(file);
    if (!ok) {
      event.target.value = "";
    }
  };

  const handleProofDragOver = (event: DragEvent<HTMLLabelElement>): void => {
    event.preventDefault();
    if (!isActionDisabled) {
      setIsDragOver(true);
    }
  };

  const handleProofDragLeave = (): void => {
    setIsDragOver(false);
  };

  const handleProofDrop = (event: DragEvent<HTMLLabelElement>): void => {
    event.preventDefault();
    setIsDragOver(false);
    if (isActionDisabled) {
      return;
    }

    setErrorMessage("");
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void processProofFile(file);
    }
  };

  const handleRemoveProofImage = (): void => {
    setProofImageUrl("");
    setProofFileName("");
    setErrorMessage("");
  };

  const handleSuccessfulCompletion = async (): Promise<void> => {
    if (task.proofRequired && !canFinishProofRequiredTask) {
      setShowProofForm(true);
      setErrorMessage(
        "Upload a proof image or enter the customer OTP before completing this task.",
      );
      return;
    }

    await handleStatusTransition(getSuccessfulStatus(task.taskType), {
      notes: proofNotes,
      proofOtp,
      proofImageUrl,
    });
  };

  const handleProofSubmission = async (): Promise<void> => {
    if (!hasNewProof) {
      setErrorMessage("Upload a proof image or enter the customer OTP.");
      return;
    }

    await handleSuccessfulCompletion();
  };

  const handleFailureSubmit = async (): Promise<void> => {
    if (!failureReason) {
      setErrorMessage("Select a failure reason.");
      return;
    }

    if (failureReason === "OTHER" && !failureNotes.trim()) {
      setErrorMessage("Enter failure notes when Other is selected.");
      return;
    }

    await handleStatusTransition("FAILED", {
      failureReason,
      notes: failureNotes,
    });
  };

  const handleToggleProofForm = (): void => {
    setShowProofForm((currentValue) => !currentValue);
    setShowFailureForm(false);
    setErrorMessage("");
  };

  const handleToggleFailureForm = (): void => {
    setShowFailureForm((currentValue) => !currentValue);
    setShowProofForm(false);
    setErrorMessage("");
  };

  const [hasSubmittedProofError, setHasSubmittedProofError] =
    useState<boolean>(false);

  useEffect(() => {
    setHasSubmittedProofError(false);
  }, [task.proofImageUrl]);

  return (
    <article
      className={`myn-agent-mcard${disabled ? " is-disabled" : ""}`}
      onClick={() => onSelectTask?.(task)}
    >
      <header className="myn-agent-mcard-head">
        <div className="myn-agent-mcard-pills">
          <span
            className={`myn-agent-pill ${getPriorityPillClass(task.priority)}`}
          >
            {formatEnumLabel(task.priority)}
          </span>

          <span className={`myn-agent-pill ${getStatusPillClass(task.status)}`}>
            {formatEnumLabel(task.status)}
          </span>

          <span className="myn-agent-pill is-muted">
            {formatEnumLabel(task.taskType)}
          </span>
        </div>

        <span className="myn-agent-mcard-id myn-agent-mono">{task.taskId}</span>
      </header>

      <section>
        <h2 className="myn-agent-mcard-title">
          {task.productName || "General Pickup or Delivery"}
        </h2>

        <div className="myn-agent-mcard-refs">
          {task.trackingId ? (
            <span>
              AWB: <strong className="myn-agent-mono">{task.trackingId}</strong>
            </span>
          ) : null}

          {task.returnRequestId ? (
            <span>
              Return:{" "}
              <strong className="myn-agent-mono">{task.returnRequestId}</strong>
            </span>
          ) : null}

          {task.orderId ? (
            <span>
              Order: <strong className="myn-agent-mono">{task.orderId}</strong>
            </span>
          ) : null}
        </div>
      </section>

      <section className="myn-agent-mcard-box">
        <div className="myn-agent-mcard-box-head">
          <div>
            <div className="myn-agent-text-strong">
              {task.customer.customerName || "Customer"}
            </div>
            {task.customer.customerPhone ? (
              <div className="myn-agent-text-muted myn-agent-mt-2">
                {task.customer.customerPhone}
              </div>
            ) : null}
          </div>

          <div
            className="myn-agent-mcard-link-row"
            onClick={(event) => event.stopPropagation()}
          >
            {phoneLink ? (
              <a
                href={phoneLink}
                className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-outline"
              >
                <PhoneIcon size={12} />
                Call
              </a>
            ) : null}

            {emailLink ? (
              <a
                href={emailLink}
                className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-outline"
              >
                <MailIcon size={12} />
                Email
              </a>
            ) : null}
          </div>
        </div>

        <p className="myn-agent-m-0 myn-agent-text-soft">
          {fullAddress || "Address unavailable"}
        </p>

        <div className="myn-agent-mcard-box-foot">
          <div className="myn-agent-mcard-refs">
            <span>
              Distance: <strong>{formatDistance(task.routeDistanceKm)}</strong>
            </span>
            <span>
              ETA:{" "}
              <strong>{formatTravelTime(task.estimatedTravelMinutes)}</strong>
            </span>
          </div>

          {mapUrl ? (
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-outline"
              onClick={(event) => event.stopPropagation()}
            >
              <MapPinIcon size={12} className="myn-agent-pin-icon" />
              Navigate
            </a>
          ) : null}
        </div>
      </section>

      <section className="myn-agent-mcard-meta-grid">
        <div>
          <span className="myn-agent-mcard-meta-label">Scheduled</span>
          <strong className="myn-agent-mcard-meta-val">
            {task.scheduledAt
              ? agentMobileExperienceService.formatDateTime(task.scheduledAt)
              : "N/A"}
          </strong>
        </div>

        <div>
          <span className="myn-agent-mcard-meta-label">Collect Amount</span>
          <strong className="myn-agent-mcard-meta-val">
            {formatAmount(task.amountToCollect)}
          </strong>
        </div>

        <div>
          <span className="myn-agent-mcard-meta-label">Packages</span>
          <strong className="myn-agent-mcard-meta-val">
            {task.packageCount}
          </strong>
        </div>

        <div>
          <span className="myn-agent-mcard-meta-label">Proof</span>
          <span
            className={`myn-agent-pill ${getProofStatusPillClass(
              task.proofStatus,
            )}`}
          >
            {formatEnumLabel(task.proofStatus)}
          </span>
        </div>
      </section>

      {task.attemptCount > 0 || task.failureReason ? (
        <section className="myn-agent-mcard-box is-plain">
          <div className="myn-agent-mcard-refs">
            <span>
              Attempts: <strong>{task.attemptCount}</strong>
            </span>
            {task.failureReason ? (
              <span>
                Last Failure:{" "}
                <strong className="myn-agent-text-danger">
                  {formatEnumLabel(task.failureReason)}
                </strong>
              </span>
            ) : null}
          </div>

          {task.failureNotes ? (
            <p className="myn-agent-m-0 myn-agent-mt-8 myn-agent-text-soft">
              {task.failureNotes}
            </p>
          ) : null}
        </section>
      ) : null}

      {task.customerInstructions ? (
        <div
          className="myn-agent-notice is-warning myn-agent-mb-12"
          role="note"
        >
          <span>
            <strong>Customer instructions:</strong> {task.customerInstructions}
          </span>
        </div>
      ) : null}

      {task.proofImageUrl ? (
        <section className="myn-agent-mcard-box is-plain">
          <div className="myn-agent-mcard-box-head">
            <h3 className="myn-agent-mcard-subtitle is-flush">
              Submitted Proof
            </h3>
            <span
              className={`myn-agent-pill ${getProofStatusPillClass(
                task.proofStatus,
              )}`}
            >
              {formatEnumLabel(task.proofStatus)}
            </span>
          </div>

          {hasSubmittedProofError ? (
            <div
              className="myn-agent-mcard-proof-fallback"
              role="img"
              aria-label="Submitted proof image unavailable"
            >
              <CameraIcon size={15} />
              <span>Proof image unavailable</span>
            </div>
          ) : (
            <img
              src={task.proofImageUrl}
              alt="Submitted Proof"
              className="myn-agent-mcard-proof-img"
              loading="lazy"
              onError={() => setHasSubmittedProofError(true)}
            />
          )}

          {task.proofNotes ? (
            <p className="myn-agent-m-0 myn-agent-mt-6 myn-agent-text-soft">
              {task.proofNotes}
            </p>
          ) : null}
        </section>
      ) : null}

      {task.proofRequired && (task.canSubmitProof || task.canComplete) ? (
        <div
          className="myn-agent-mb-12"
          onClick={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-outline myn-agent-mcard-full"
            disabled={isActionDisabled}
            aria-expanded={showProofForm}
            onClick={handleToggleProofForm}
          >
            <CameraIcon size={13} />
            {showProofForm
              ? "Hide Proof Form"
              : hasExistingAcceptableProof
                ? "Replace or Update Proof"
                : "Add Photo or OTP Proof"}
          </button>
        </div>
      ) : null}

      {showProofForm ? (
        <section
          className="myn-agent-mcard-box"
          onClick={(event) => event.stopPropagation()}
        >
          <h3 className="myn-agent-mcard-subtitle">Completion Proof</h3>

          <div className="myn-agent-mcard-field">
            <span className="myn-agent-label">Capture or upload image</span>

            <label
              htmlFor={`proof-image-${task.id}`}
              className={`myn-agent-dropzone${
                isDragOver ? " is-dragover" : ""
              }${isActionDisabled ? " is-disabled" : ""}`}
              onDragOver={handleProofDragOver}
              onDragLeave={handleProofDragLeave}
              onDrop={handleProofDrop}
            >
              <UploadCloudIcon size={22} className="myn-agent-pin-icon" />
              <span className="myn-agent-dropzone-title">
                {proofFileName
                  ? "Replace Proof Photo"
                  : "Tap or Drag & Drop Proof Photo"}
              </span>
              <span className="myn-agent-dropzone-sub">
                JPG, PNG, or WEBP up to 3 MB
              </span>

              <input
                id={`proof-image-${task.id}`}
                className="myn-agent-dropzone-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                disabled={isActionDisabled}
                onChange={(event) => void handleProofImageChange(event)}
              />
            </label>
          </div>

          {proofImageUrl ? (
            <div className="myn-agent-mcard-field">
              <img
                src={proofImageUrl}
                alt="Proof preview"
                className="myn-agent-mcard-proof-img"
              />

              <div className="myn-agent-mcard-box-head is-flush">
                <small className="myn-agent-text-muted">{proofFileName}</small>

                <button
                  type="button"
                  className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-danger-outline"
                  disabled={isActionDisabled}
                  onClick={handleRemoveProofImage}
                >
                  <TrashIcon size={12} />
                  Remove
                </button>
              </div>
            </div>
          ) : null}

          <div className="myn-agent-mcard-field">
            <label htmlFor={`proof-otp-${task.id}`} className="myn-agent-label">
              Customer OTP
            </label>

            <input
              id={`proof-otp-${task.id}`}
              className="myn-agent-input"
              type="text"
              value={proofOtp}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={MAX_OTP_LENGTH}
              placeholder="Enter customer OTP"
              disabled={isActionDisabled}
              onChange={(event) =>
                setProofOtp(
                  event.target.value
                    .replace(/\D/g, "")
                    .slice(0, MAX_OTP_LENGTH),
                )
              }
            />
          </div>

          <div className="myn-agent-mcard-field">
            <label
              htmlFor={`proof-notes-${task.id}`}
              className="myn-agent-label"
            >
              Proof notes
            </label>

            <textarea
              id={`proof-notes-${task.id}`}
              className="myn-agent-textarea"
              rows={3}
              value={proofNotes}
              maxLength={MAX_PROOF_NOTES_LENGTH}
              placeholder="Add package condition or customer confirmation notes"
              disabled={isActionDisabled}
              onChange={(event) => setProofNotes(event.target.value)}
            />

            <div className="myn-agent-mcard-counter">
              {proofNotes.length}/{MAX_PROOF_NOTES_LENGTH}
            </div>
          </div>

          <div className="myn-agent-actions-row">
            <button
              type="button"
              className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-teal myn-agent-mcard-fill"
              disabled={
                isActionDisabled ||
                (!hasNewProof && !hasExistingAcceptableProof)
              }
              onClick={() => void handleProofSubmission()}
            >
              {isSaving ? (
                <>
                  <span className="myn-agent-spinner" aria-hidden="true" />
                  Submitting
                </>
              ) : (
                <>
                  <CheckCircleIcon size={13} />
                  {getSuccessfulButtonLabel(task.taskType)}
                </>
              )}
            </button>

            <button
              type="button"
              className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-outline"
              disabled={isActionDisabled}
              onClick={resetProofForm}
            >
              Cancel
            </button>
          </div>
        </section>
      ) : null}

      {showFailureForm ? (
        <section
          className="myn-agent-mcard-box is-danger"
          onClick={(event) => event.stopPropagation()}
        >
          <h3 className="myn-agent-mcard-subtitle is-danger">
            Report Failed Attempt
          </h3>

          <div className="myn-agent-mcard-field">
            <label
              htmlFor={`failure-reason-${task.id}`}
              className="myn-agent-label"
            >
              Failure reason
            </label>

            <ResponsiveDropdown
              id={`failure-reason-${task.id}`}
              value={failureReason}
              options={failureReasonDropdownOptions}
              disabled={isActionDisabled}
              onChange={(value) =>
                setFailureReason(value as AgentMobileFailureReason | "")
              }
            />
          </div>

          <div className="myn-agent-mcard-field">
            <label
              htmlFor={`failure-notes-${task.id}`}
              className="myn-agent-label"
            >
              Failure notes
            </label>

            <textarea
              id={`failure-notes-${task.id}`}
              className="myn-agent-textarea"
              rows={3}
              value={failureNotes}
              maxLength={MAX_FAILURE_NOTES_LENGTH}
              placeholder="Describe the failed attempt"
              disabled={isActionDisabled}
              onChange={(event) => setFailureNotes(event.target.value)}
            />

            <div className="myn-agent-mcard-counter">
              {failureNotes.length}/{MAX_FAILURE_NOTES_LENGTH}
            </div>
          </div>

          <div className="myn-agent-actions-row">
            <button
              type="button"
              className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-primary myn-agent-mcard-fill"
              disabled={isActionDisabled || !failureReason}
              onClick={() => void handleFailureSubmit()}
            >
              {isSaving ? (
                <>
                  <span className="myn-agent-spinner" aria-hidden="true" />
                  Submitting
                </>
              ) : (
                <>
                  <AlertCircleIcon size={13} />
                  Confirm Failure
                </>
              )}
            </button>

            <button
              type="button"
              className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-outline"
              disabled={isActionDisabled}
              onClick={resetFailureForm}
            >
              Cancel
            </button>
          </div>
        </section>
      ) : null}

      {errorMessage ? (
        <div
          className="myn-agent-notice is-danger myn-agent-mb-12"
          role="alert"
        >
          <AlertCircleIcon size={14} />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      <footer
        className="myn-agent-mcard-footer"
        onClick={(event) => event.stopPropagation()}
      >
        {task.canAccept ? (
          <button
            type="button"
            className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-primary myn-agent-mcard-fill"
            disabled={isActionDisabled}
            onClick={() => void handleStatusTransition("ACCEPTED")}
          >
            {isSaving ? "Processing..." : "Accept Task"}
          </button>
        ) : null}

        {task.canStart ? (
          <button
            type="button"
            className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-charcoal myn-agent-mcard-fill"
            disabled={isActionDisabled}
            onClick={() => void handleStatusTransition("IN_PROGRESS")}
          >
            {isSaving ? "Processing..." : "Start Journey"}
          </button>
        ) : null}

        {task.canMarkReached ? (
          <button
            type="button"
            className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-primary myn-agent-mcard-fill"
            disabled={isActionDisabled}
            onClick={() => void handleStatusTransition("REACHED_LOCATION")}
          >
            {isSaving ? "Capturing Location..." : "Reached Location"}
          </button>
        ) : null}

        {task.canComplete && !task.proofRequired ? (
          <button
            type="button"
            className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-teal myn-agent-mcard-fill"
            disabled={isActionDisabled}
            onClick={() => void handleSuccessfulCompletion()}
          >
            {isSaving
              ? "Processing..."
              : getSuccessfulButtonLabel(task.taskType)}
          </button>
        ) : null}

        {task.canComplete &&
        task.proofRequired &&
        hasExistingAcceptableProof ? (
          <button
            type="button"
            className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-teal myn-agent-mcard-fill"
            disabled={isActionDisabled}
            onClick={() => void handleSuccessfulCompletion()}
          >
            {isSaving
              ? "Processing..."
              : getSuccessfulButtonLabel(task.taskType)}
          </button>
        ) : null}

        {task.canFail ? (
          <button
            type="button"
            className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-danger-outline"
            disabled={isActionDisabled}
            aria-expanded={showFailureForm}
            onClick={handleToggleFailureForm}
          >
            <XCircleIcon size={13} />
            Mark Failed
          </button>
        ) : null}
      </footer>
    </article>
  );
};

export default AgentMobileTaskCard;
