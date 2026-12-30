import type {
  OrderStatus,
  TrackingEvent,
  TrackingStep,
} from "../../types/order";
import "./orderCardsFlat.css";

interface OrderTrackingTimelineProps {
  steps: TrackingStep[];
  currentStatus: OrderStatus;
  events?: TrackingEvent[];
}

const CheckIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="20 6 9 17 4 12" />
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

const OrderTrackingTimeline = ({
  steps,
  currentStatus,
  events = [],
}: OrderTrackingTimelineProps) => {
  const getEventForStep = (stepLabel: string): TrackingEvent | undefined => {
    return events.find((event) => event.status === stepLabel);
  };

  return (
    <div className="mord-tt-container">
      {steps.map((step, index) => {
        const stepEvent = getEventForStep(step.label);
        const isCurrent = step.label === currentStatus;
        const isLast = index === steps.length - 1;
        const isReached = step.isCompleted || isCurrent;

        return (
          <div key={`${step.label}-${index}`} className="mord-tt-item">
            {!isLast ? (
              <div
                className={`mord-tt-line${
                  step.isCompleted && steps[index + 1]?.isCompleted
                    ? " is-active"
                    : ""
                }`}
              />
            ) : null}

            <div className="mord-tt-icon-box">
              {isCurrent ? (
                <div className="mord-tt-circle mord-tt-circle--current">
                  <span className="mord-tt-dot-current" />
                </div>
              ) : step.isCompleted ? (
                <div className="mord-tt-circle mord-tt-circle--completed">
                  <CheckIcon />
                </div>
              ) : (
                <div className="mord-tt-circle mord-tt-circle--pending">
                  <span className="mord-tt-dot-pending" />
                </div>
              )}
            </div>

            <div className="mord-tt-content">
              <div className="mord-tt-title-row">
                <h6
                  className={`mord-tt-status-title${
                    isReached ? " is-reached" : ""
                  }`}
                >
                  {step.label}
                </h6>

                {isCurrent ? (
                  <span className="mord-pill mord-pill--success">
                    Active Status
                  </span>
                ) : null}
              </div>

              {stepEvent ? (
                <div className="mord-tt-event">
                  <p className="mord-tt-event-title">{stepEvent.title}</p>

                  <p className="mord-tt-event-desc">{stepEvent.description}</p>

                  <div className="mord-tt-event-meta">
                    {stepEvent.location ? (
                      <span>
                        <MapPinIcon />
                        {stepEvent.location}
                      </span>
                    ) : null}

                    {stepEvent.timestamp ? (
                      <span>
                        <ClockIcon />
                        {new Date(stepEvent.timestamp).toLocaleString("en-IN")}
                      </span>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {step.subSteps && step.subSteps.length > 0 ? (
                <div className="mord-tt-logs">
                  {step.subSteps.map((sub, subIdx) => (
                    <div
                      key={`${step.label}-substep-${subIdx}-${sub.title}`}
                      className="mord-tt-log-row"
                    >
                      {subIdx !== step.subSteps!.length - 1 ? (
                        <div className="mord-tt-log-subline" />
                      ) : null}

                      <span
                        className={`mord-tt-log-dot${
                          subIdx === 0 && isCurrent ? " is-latest" : ""
                        }`}
                      />

                      <div>
                        <p
                          className={`mord-tt-log-title${
                            subIdx === 0 ? " is-first" : ""
                          }`}
                        >
                          {sub.title}
                        </p>

                        <span className="mord-tt-log-time">{sub.timestamp}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default OrderTrackingTimeline;