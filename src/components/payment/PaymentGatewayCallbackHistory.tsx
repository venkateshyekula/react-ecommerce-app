import type { PaymentGatewayCallback } from "../../types/paymentGateway";

import "./paymentGateway.css";

interface PaymentGatewayCallbackHistoryProps {
  callbacks: PaymentGatewayCallback[];
}

const getStatusPillClass = (status: string): string => {
  switch (status) {
    case "CAPTURED":
      return "myn-pg-pill myn-pg-pill-success";
    case "PENDING_GATEWAY_CONFIRMATION":
      return "myn-pg-pill myn-pg-pill-warning";
    case "FAILED":
    case "TIMEOUT":
      return "myn-pg-pill myn-pg-pill-danger";
    case "REFUND_REQUESTED":
    case "REFUND_PROCESSED":
      return "myn-pg-pill myn-pg-pill-info";
    default:
      return "myn-pg-pill";
  }
};

const PaymentGatewayCallbackHistory = ({
  callbacks,
}: PaymentGatewayCallbackHistoryProps) => {
  return (
    <section className="myn-pg-card" aria-label="Gateway callback history">
      <div className="myn-pg-header">
        <div>
          <h5 className="myn-pg-title">Gateway Callback History</h5>
          <p className="myn-pg-subtitle">
            Real-time callback events received from the mock gateway.
          </p>
        </div>

        <span className="myn-pg-pill">
          {callbacks.length} {callbacks.length === 1 ? "event" : "events"}
        </span>
      </div>

      {callbacks.length === 0 ? (
        <div className="myn-pg-empty">
          <i className="bi bi-activity" aria-hidden="true" />
          <span>No gateway callbacks received yet.</span>
        </div>
      ) : (
        <div className="myn-pg-history-list">
          {callbacks.map((callback) => (
            <div className="myn-pg-history-row" key={callback.id}>
              <div className="myn-pg-history-main">
                <div className="myn-pg-history-badges">
                  <span className={getStatusPillClass(callback.gatewayStatus)}>
                    {callback.gatewayStatus}
                  </span>

                  {callback.forceOrderFailure ? (
                    <span className="myn-pg-pill myn-pg-pill-danger">
                      <i
                        className="bi bi-exclamation-triangle-fill"
                        aria-hidden="true"
                      />
                      Simulated Order Failure
                    </span>
                  ) : null}

                  <span className="myn-pg-history-id">
                    ID: {callback.callbackId}
                  </span>
                </div>

                <p className="myn-pg-history-message">
                  {callback.gatewayMessage}
                </p>

                {callback.failureReason ? (
                  <div className="myn-pg-history-error">
                    <i className="bi bi-x-circle-fill" aria-hidden="true" />
                    <span>{callback.failureReason}</span>
                  </div>
                ) : null}
              </div>

              <div className="myn-pg-history-side">
                <span
                  className={`myn-pg-pill ${
                    callback.processed
                      ? "myn-pg-pill-success"
                      : "myn-pg-pill-warning"
                  }`}
                >
                  <i
                    className={`bi ${
                      callback.processed
                        ? "bi-check-circle"
                        : "bi-hourglass-split"
                    }`}
                    aria-hidden="true"
                  />
                  {callback.processed ? "Processed" : "Pending"}
                </span>

                <p className="myn-pg-history-time">
                  {new Date(callback.receivedAt).toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default PaymentGatewayCallbackHistory;