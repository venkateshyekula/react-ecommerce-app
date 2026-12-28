import type { ReturnRequest } from "../../types/returnRequest";

type CustomerReturnExperienceTimelineProps = {
  request: ReturnRequest;
};

const getRequestValue = (
  request: ReturnRequest,
  keys: string[]
): string | undefined => {
  const source = request as unknown as Record<string, unknown>;
  for (const key of keys) {
    const value = source[key];
    if (typeof value === "string" && value.trim().length > 0) {
      return value;
    }
  }
  return undefined;
};

const normalizeStatus = (value?: string): string =>
  value ? value.trim().toUpperCase() : "";

const isOneOf = (value: string, statuses: string[]): boolean =>
  statuses.includes(value);

const formatStepTimestamp = (dateValue?: string): string => {
  if (!dateValue) return "";
  const parsedDate = new Date(dateValue);
  if (Number.isNaN(parsedDate.getTime())) return "";
  const datePart = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
  }).format(parsedDate);
  const timePart = new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
    .format(parsedDate)
    .toUpperCase();
  return `${datePart}, ${timePart}`;
};

type StepState = "completed" | "active" | "upcoming" | "stopped";

type HorizontalStep = {
  key: string;
  label: string;
  state: StepState;
  subtitle?: string;
  timestamp?: string;
};

const CustomerReturnExperienceTimeline = ({
  request,
}: CustomerReturnExperienceTimelineProps) => {
  const returnStatus = normalizeStatus(
    getRequestValue(request, ["status", "returnStatus", "requestStatus"])
  );
  const pickupStatus = normalizeStatus(
    getRequestValue(request, ["pickupStatus", "pickupTrackingStatus"])
  );
  const qcStatus = normalizeStatus(
    getRequestValue(request, [
      "qcStatus",
      "qualityCheckStatus",
      "warehouseQcStatus",
    ])
  );
  const refundStatus = normalizeStatus(
    getRequestValue(request, [
      "refundStatus",
      "settlementStatus",
      "returnRefundStatus",
    ])
  );

  const createdAt = getRequestValue(request, ["createdAt", "requestedAt"]);
  const pickupCompletedAt = getRequestValue(request, [
    "pickupCompletedAt",
    "pickedUpAt",
    "pickupScheduledAt",
    "pickupAssignedAt",
  ]);
  const qcCompletedAt = getRequestValue(request, [
    "qcCompletedAt",
    "qualityCheckCompletedAt",
    "qualityCheckedAt",
    "warehouseReceivedAt",
    "receivedAtWarehouseAt",
  ]);
  const refundCompletedAt = getRequestValue(request, [
    "refundCompletedAt",
    "settlementCompletedAt",
    "refundedAt",
  ]);
  const refundInitiatedAt = getRequestValue(request, [
    "refundInitiatedAt",
    "settlementInitiatedAt",
  ]);

  const isStopped = isOneOf(returnStatus, ["CANCELLED", "REJECTED"]);
  const isQcFailed = isOneOf(returnStatus, [
    "QUALITY_CHECK_FAILED",
    "QC_REJECTED",
  ]) || isOneOf(qcStatus, ["FAILED", "REJECTED"]);

  const pickupCompleted =
    isOneOf(pickupStatus, ["PICKED_UP", "COMPLETED", "WAREHOUSE_RECEIVED"]) ||
    isOneOf(returnStatus, [
      "PICKED_UP",
      "PICKUP_COMPLETED",
      "WAREHOUSE_RECEIVED",
      "RECEIVED_AT_WAREHOUSE",
      "QC_PENDING",
      "QUALITY_CHECK_PENDING",
      "QC_IN_PROGRESS",
      "QC_COMPLETED",
      "QC_APPROVED",
      "QUALITY_CHECK_PASSED",
      "QC_REJECTED",
      "QUALITY_CHECK_FAILED",
      "REFUND_INITIATED",
      "REFUND_PROCESSING",
      "REFUND_COMPLETED",
      "REFUNDED",
      "COMPLETED",
      "CLOSED",
    ]);

  const qcCompleted =
    isOneOf(qcStatus, ["APPROVED", "PASSED", "COMPLETED"]) ||
    isOneOf(returnStatus, [
      "QC_COMPLETED",
      "QC_APPROVED",
      "QUALITY_CHECK_PASSED",
      "REFUND_INITIATED",
      "REFUND_PROCESSING",
      "REFUND_COMPLETED",
      "REFUNDED",
      "COMPLETED",
      "CLOSED",
    ]);

  const refundCompleted =
    isOneOf(refundStatus, ["COMPLETED", "SUCCESS", "SETTLED", "REFUNDED"]) ||
    isOneOf(returnStatus, ["REFUND_COMPLETED", "REFUNDED", "COMPLETED", "CLOSED"]);

  const refundInitiated =
    isOneOf(refundStatus, ["INITIATED", "PROCESSING"]) ||
    isOneOf(returnStatus, ["REFUND_INITIATED", "REFUND_PROCESSING"]);

  let requestedState: StepState = "completed";
  let pickupState: StepState = "upcoming";
  let qcState: StepState = "upcoming";
  let refundState: StepState = "upcoming";

  if (refundCompleted) {
    pickupState = "completed";
    qcState = "completed";
    refundState = "completed";
  } else if (refundInitiated) {
    pickupState = "completed";
    qcState = "completed";
    refundState = "active";
  } else if (isQcFailed) {
    pickupState = "completed";
    qcState = "stopped";
    refundState = "upcoming";
  } else if (qcCompleted) {
    pickupState = "completed";
    qcState = "completed";
    refundState = "active";
  } else if (pickupCompleted) {
    pickupState = "completed";
    qcState = "active";
  } else if (isStopped) {
    requestedState = "stopped";
  } else {
    pickupState = "active";
  }

  const steps: HorizontalStep[] = [
    {
      key: "requested",
      label: isStopped
        ? returnStatus === "CANCELLED"
          ? "Cancelled"
          : "Rejected"
        : "Requested",
      state: requestedState,
      timestamp: formatStepTimestamp(createdAt),
    },
    {
      key: "picked-up",
      label: "Picked Up",
      state: pickupState,
      timestamp: formatStepTimestamp(pickupCompletedAt),
    },
    {
      key: "quality-check",
      label: isQcFailed ? "QC Failed" : "Quality Check",
      state: qcState,
      timestamp: formatStepTimestamp(qcCompletedAt),
    },
    {
      key: "refund",
      label: "Refund",
      state: refundState,
      subtitle: refundCompleted
        ? "Refund completed"
        : refundInitiated
        ? "Refund initiated"
        : undefined,
      timestamp: formatStepTimestamp(refundCompletedAt ?? refundInitiatedAt),
    },
  ];

  return (
    <div className="mr-stepper" role="list" aria-label="Return progress timeline">
      {steps.map((step, index) => {
        const nextStep = steps[index + 1];
        const connectorClass = nextStep
          ? step.state === "completed" && nextStep.state === "completed"
            ? "is-completed"
            : step.state === "completed" && nextStep.state === "active"
            ? "is-to-active"
            : step.state === "completed" && nextStep.state === "stopped"
            ? "is-to-stopped"
            : ""
          : "";

        return (
          <div
            key={step.key}
            role="listitem"
            className={`mr-stepper__step is-${step.state}`}
          >
            <div className="mr-stepper__track">
              <span className={`mr-stepper__node is-${step.state}`}>
                {step.state === "completed" && (
                  <i className="bi bi-check-lg" aria-hidden="true" />
                )}
                {step.state === "active" && (
                  <span className="mr-stepper__dot" aria-hidden="true" />
                )}
                {step.state === "stopped" && (
                  <i className="bi bi-x-lg" aria-hidden="true" />
                )}
              </span>

              {index < steps.length - 1 && (
                <span
                  className={`mr-stepper__line ${connectorClass}`}
                  aria-hidden="true"
                />
              )}
            </div>

            <div className="mr-stepper__meta">
              <span className="mr-stepper__label">{step.label}</span>
              {step.subtitle && (
                <span className="mr-stepper__sub">{step.subtitle}</span>
              )}
              {step.timestamp && (
                <span className="mr-stepper__time">{step.timestamp}</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CustomerReturnExperienceTimeline;
