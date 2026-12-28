import type { ReturnPackageTrackingEvent } from "../../types/returnPackageTracking";
import { formatReturnTrackingStatus } from "../../utils/returnPackageTrackingUtils";
import "../support/SupportLayout.css";

interface ReturnPackageTrackingTimelineProps {
  events: ReturnPackageTrackingEvent[];
}

// Flat Myntra pill mapping for return package tracking statuses.
const getTrackingStatusPillClass = (status: string): string => {
  switch (status.toUpperCase()) {
    case "DELIVERED_TO_RETURN_WAREHOUSE":
    case "RECEIVED_AT_WAREHOUSE":
    case "QC_COMPLETED":
      return "is-success";
    case "PICKUP_FAILED":
    case "DAMAGED_IN_TRANSIT":
    case "LOST_IN_TRANSIT":
      return "is-danger";
    case "PICKUP_ATTEMPTED":
    case "DELAYED":
      return "is-warning";
    case "PICKUP_COMPLETED":
    case "IN_TRANSIT_TO_HUB":
    case "IN_TRANSIT_TO_WAREHOUSE":
      return "is-info";
    default:
      return "is-neutral";
  }
};

const ReturnPackageTrackingTimeline = ({
  events,
}: ReturnPackageTrackingTimelineProps) => {
  if (events.length === 0) {
    return (
      <div className="myn-sup-alert is-info">
        No package tracking events have been added yet.
      </div>
    );
  }

  // Reverse so the newest tracking update sits at the top of the feed.
  const visibleEvents = [...events].reverse();

  // Consistent Indian locale timestamp formatter.
  const formatTimestamp = (dateString: string): string => {
    try {
      return new Date(dateString).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="myn-sup-ptl-list">
      {visibleEvents.map((event, index) => {
        const isLatest = index === 0;
        const isDelivered =
          event.status.toUpperCase() === "DELIVERED_TO_RETURN_WAREHOUSE" ||
          event.status.toUpperCase() === "RECEIVED_AT_WAREHOUSE";

        return (
          <div
            className={`myn-sup-ptl-row ${isLatest ? "is-latest" : ""} ${
              isDelivered ? "is-delivered" : ""
            }`}
            key={event.id}
          >
            {/* Left icon marker + vertical connector rail */}
            <div className="myn-sup-ptl-marker">
              <span className="myn-sup-ptl-icon">
                <i className="bi bi-box-seam" />
              </span>

              {index < visibleEvents.length - 1 ? (
                <span className="myn-sup-ptl-line" />
              ) : null}
            </div>

            {/* Right event card */}
            <div className="myn-sup-ptl-card">
              <div className="myn-sup-ptl-top">
                <div style={{ minWidth: 0, flex: 1 }}>
                  <h6 className="myn-sup-ptl-title">{event.title}</h6>
                  <p className="myn-sup-ptl-desc">{event.description}</p>
                </div>

                <span
                  className={`myn-sup-pill ${getTrackingStatusPillClass(
                    event.status,
                  )}`}
                >
                  {formatReturnTrackingStatus(event.status)}
                </span>
              </div>

              <div className="myn-sup-ptl-meta">
                {event.location ? (
                  <span>
                    <i className="bi bi-geo-alt" />
                    {event.location}
                  </span>
                ) : null}

                {event.handledByName ? (
                  <span>
                    <i className="bi bi-person-check" />
                    {event.handledByName}
                  </span>
                ) : null}

                <span>
                  <i className="bi bi-clock" />
                  {formatTimestamp(event.createdAt)}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ReturnPackageTrackingTimeline;