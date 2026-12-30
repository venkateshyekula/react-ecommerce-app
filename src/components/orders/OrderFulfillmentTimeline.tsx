import type { FulfillmentStatus, TrackingEvent } from "../../types/order";
import {
  fulfillmentTimelineSteps,
  getFulfillmentStatusClass,
  getFulfillmentStatusLabel,
  isCancelledOrderStatus,
} from "../../utils/fulfillmentUtils";
import "./orderCardsFlat.css";

interface OrderFulfillmentTimelineProps {
  fulfillmentStatus?: FulfillmentStatus;
  orderStatus?: string;
  events?: TrackingEvent[];
}

interface TimelineSubEvent {
  title: string;
  description: string;
  location?: string;
  timestamp?: string;
  isFallback: boolean;
}

/* ==========================================================================
   Inline SVG Icons (replaces step.icon Bootstrap classes)
   ========================================================================== */

const BagCheckIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M6 7h12l1 13H5L6 7z" />
    <path d="M9 7a3 3 0 0 1 6 0" />
    <polyline points="9.5 13.5 11.3 15.3 14.8 11.8" />
  </svg>
);

const WarehouseIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 10l9-6 9 6v10H3V10z" />
    <path d="M9 20v-6h6v6" />
  </svg>
);

const BoxIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 8.5l-9-5-9 5v7l9 5 9-5v-7z" />
    <polyline points="3.3 8.7 12 13.5 20.7 8.7" />
    <line x1="12" y1="13.5" x2="12" y2="20.5" />
  </svg>
);

const TruckIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="1" y="4" width="14" height="12" rx="1" />
    <path d="M15 8h4l3 4v4h-7V8z" />
    <circle cx="6" cy="18" r="2" />
    <circle cx="18" cy="18" r="2" />
  </svg>
);

const BikeIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="5.5" cy="17" r="3" />
    <circle cx="18.5" cy="17" r="3" />
    <path d="M5.5 17L9 9h4l3.5 8" />
    <path d="M13 9h3.5" />
  </svg>
);

const CheckIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const CloseCircleIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <line x1="15" y1="9" x2="9" y2="15" />
    <line x1="9" y1="9" x2="15" y2="15" />
  </svg>
);

const MapPinIcon = () => (
  <svg
    width="11"
    height="11"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 10c0 6-9 12-9 12S3 16 3 10a9 9 0 1 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const ClockIcon = () => (
  <svg
    width="11"
    height="11"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <polyline points="12 7 12 12 15.5 14" />
  </svg>
);

const renderStepIcon = (stepKey: FulfillmentStatus) => {
  switch (stepKey) {
    case "PENDING":
      return <BagCheckIcon />;
    case "ALLOCATED":
      return <WarehouseIcon />;
    case "PACKED":
      return <BoxIcon />;
    case "SHIPPED":
      return <TruckIcon />;
    case "OUT_FOR_DELIVERY":
      return <BikeIcon />;
    case "DELIVERED":
      return <CheckIcon />;
    case "FAILED":
    default:
      return <CloseCircleIcon />;
  }
};

const getFlatPillModifier = (rawClass: string): string => {
  const normalized = rawClass.toLowerCase();
  if (normalized.includes("deliver") || normalized.includes("success")) {
    return "mord-pill--success";
  }
  if (normalized.includes("fail") || normalized.includes("danger") || normalized.includes("cancel")) {
    return "mord-pill--danger";
  }
  if (normalized.includes("pend") || normalized.includes("warn")) {
    return "mord-pill--warning";
  }
  if (
    normalized.includes("ship") ||
    normalized.includes("allocat") ||
    normalized.includes("pack") ||
    normalized.includes("out") ||
    normalized.includes("info") ||
    normalized.includes("primary")
  ) {
    return "mord-pill--primary";
  }
  return "mord-pill--secondary";
};

const normalWorkflowSteps = fulfillmentTimelineSteps.filter(
  (step) => step.key !== "FAILED",
);

const failedStep = fulfillmentTimelineSteps.find(
  (step) => step.key === "FAILED",
);

const fulfillmentStatusToTrackingStatusMap: Record<FulfillmentStatus, string> =
  {
    PENDING: "Order Placed",
    ALLOCATED: "Warehouse Allocated",
    PACKED: "Packed",
    SHIPPED: "Shipped",
    OUT_FOR_DELIVERY: "Out for Delivery",
    DELIVERED: "Delivered",
    FAILED: "Cancelled",
  };

const trackingStatusToFulfillmentIndexMap: Record<string, number> = {
  "Order Placed": 0,
  "Warehouse Allocated": 1,
  Packed: 2,
  Shipped: 3,
  "Out for Delivery": 4,
  Delivered: 5,
};

const formatEventTimestamp = (timestamp?: string): string => {
  if (!timestamp) {
    return "";
  }

  return new Date(timestamp).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const OrderFulfillmentTimeline = ({
  fulfillmentStatus = "PENDING",
  orderStatus,
  events = [],
}: OrderFulfillmentTimelineProps) => {
  const isCancelledOrder = isCancelledOrderStatus(orderStatus);
  const statusClass = getFulfillmentStatusClass(fulfillmentStatus);
  const pillModifier = getFlatPillModifier(statusClass);

  const normalActiveIndex = Math.max(
    0,
    normalWorkflowSteps.findIndex((step) => step.key === fulfillmentStatus),
  );

  const reachedIndexFromEvents = events.reduce((highestIndex, event) => {
    if (!event.isCompleted) {
      return highestIndex;
    }

    const eventIndex = trackingStatusToFulfillmentIndexMap[event.status];

    if (eventIndex === undefined) {
      return highestIndex;
    }

    return Math.max(highestIndex, eventIndex);
  }, 0);

  const visibleSteps =
    fulfillmentStatus === "FAILED" && failedStep
      ? [
          ...normalWorkflowSteps.slice(0, reachedIndexFromEvents + 1),
          failedStep,
        ]
      : normalWorkflowSteps;

  const getEventForStep = (
    stepStatus: FulfillmentStatus,
  ): TrackingEvent | undefined => {
    const trackingStatus = fulfillmentStatusToTrackingStatusMap[stepStatus];

    if (stepStatus === "FAILED") {
      return events.find((event) => event.status === "Cancelled");
    }

    return events.find((event) => event.status === trackingStatus);
  };

  const getStepState = (
    stepStatus: FulfillmentStatus,
    index: number,
  ): {
    isCompleted: boolean;
    isActive: boolean;
    isFuture: boolean;
    isFailed: boolean;
  } => {
    if (fulfillmentStatus === "FAILED") {
      const isFailed = stepStatus === "FAILED";

      return {
        isCompleted: !isFailed,
        isActive: isFailed,
        isFuture: false,
        isFailed,
      };
    }

    if (fulfillmentStatus === "DELIVERED") {
      return {
        isCompleted: true,
        isActive: false,
        isFuture: false,
        isFailed: false,
      };
    }

    return {
      isCompleted: index < normalActiveIndex,
      isActive: index === normalActiveIndex,
      isFuture: index > normalActiveIndex,
      isFailed: false,
    };
  };

  const getSubEventForStep = (
    stepStatus: FulfillmentStatus,
    index: number,
  ): TimelineSubEvent | null => {
    const { isCompleted, isActive } = getStepState(stepStatus, index);

    const canShowSubEvent = isCompleted || isActive;

    if (!canShowSubEvent) {
      return null;
    }

    const stepEvent = getEventForStep(stepStatus);

    if (stepEvent) {
      return {
        title: stepEvent.title,
        description: stepEvent.description,
        location: stepEvent.location,
        timestamp: stepEvent.timestamp,
        isFallback: false,
      };
    }

    if (stepStatus === "ALLOCATED") {
      return {
        title: "Warehouse allocation completed",
        description: "A fulfillment center has been selected for this order.",
        isFallback: true,
      };
    }

    if (stepStatus === "FAILED") {
      if (isCancelledOrder) {
        return {
          title: "Order cancelled",
          description:
            "This order has been cancelled. Fulfillment steps are stopped.",
          isFallback: true,
        };
      }

      return {
        title: "Delivery issue update pending",
        description:
          "The latest delivery issue details are not yet available.",
        isFallback: true,
      };
    }

    return {
      title: "Update pending from fulfillment system",
      description:
        "This step has been reached, but detailed tracking information is not available yet.",
      isFallback: true,
    };
  };

  return (
    <div className="mord-ft-card">
      <div className="mord-ft-header">
        <div>
          <h6 className="mord-ft-title">Fulfillment Progress</h6>

          <p className="mord-ft-status-text">
            Current Status:{" "}
            <strong>
              {getFulfillmentStatusLabel(fulfillmentStatus, orderStatus)}
            </strong>
          </p>
        </div>

        <span className={`mord-pill ${pillModifier}`}>
          {getFulfillmentStatusLabel(fulfillmentStatus, orderStatus)}
        </span>
      </div>

      <div className="mord-ft-list">
        {visibleSteps.map((step, index) => {
          const { isCompleted, isActive, isFuture, isFailed } = getStepState(
            step.key,
            index,
          );

          const subEvent = getSubEventForStep(step.key, index);

          const stepStateClasses = [
            "mord-ft-step",
            isCompleted ? "is-completed" : "",
            isActive ? "is-active" : "",
            isFuture ? "is-future" : "",
            isFailed ? "is-failed" : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <div className={stepStateClasses} key={step.key}>
              <div className="mord-ft-step-icon">{renderStepIcon(step.key)}</div>

              <div className="mord-ft-step-content">
                <strong className="mord-ft-step-label">
                  {step.key === "FAILED" && isCancelledOrder
                    ? "Order Cancelled"
                    : step.label}
                </strong>

                <p className="mord-ft-step-desc">
                  {step.key === "FAILED" && isCancelledOrder
                    ? "This order has been cancelled by the customer."
                    : step.description}
                </p>

                {subEvent ? (
                  <div
                    className={`mord-ft-sub-event${subEvent.isFallback ? " is-fallback" : ""}`}
                  >
                    <span className="mord-ft-sub-dot" />

                    <div>
                      <p className="mord-ft-sub-title">{subEvent.title}</p>

                      <p className="mord-ft-sub-desc">{subEvent.description}</p>

                      {subEvent.location || subEvent.timestamp ? (
                        <div className="mord-ft-sub-meta">
                          {subEvent.location ? (
                            <span>
                              <MapPinIcon />
                              {subEvent.location}
                            </span>
                          ) : null}

                          {subEvent.timestamp ? (
                            <span>
                              <ClockIcon />
                              {formatEventTimestamp(subEvent.timestamp)}
                            </span>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrderFulfillmentTimeline;