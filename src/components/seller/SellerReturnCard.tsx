import type { FC } from "react";
import type { ReturnRequest } from "../../types/returnRequest";
import type { SellerReturnDispute } from "../../types/sellerReturnDispute";
import {
  canSellerRaiseReturnDispute,
  formatReturnCurrency,
  formatReturnLabel,
  getRestockDecision,
  getReturnDisplayId,
  getSellerItemsFromReturn,
} from "../../utils/sellerReturnWorkflowUtils";
import SellerReturnQcSummary from "./SellerReturnQcSummary";
import "../../styles/sellerPortal.css";

type SellerReturnCardProps = {
  request: ReturnRequest;
  sellerId: string;
  disputes: SellerReturnDispute[];
  onRaiseDispute: (request: ReturnRequest, productId: string) => void;
};

const getStatusPillClass = (status?: string | null): string => {
  const normalizedStatus = status?.trim().toUpperCase() ?? "";

  if (
    ["PASSED", "APPROVED", "COMPLETED", "REFUND_COMPLETED"].includes(
      normalizedStatus
    )
  ) {
    return "is-success";
  }

  if (
    ["FAILED", "REJECTED", "QUALITY_CHECK_FAILED", "QC_REJECTED"].includes(
      normalizedStatus
    )
  ) {
    return "is-danger";
  }

  if (
    ["IN_PROGRESS", "PENDING", "QUALITY_CHECK_PENDING"].includes(
      normalizedStatus
    )
  ) {
    return "is-warning";
  }

  if (
    ["SCHEDULED", "PICKED_UP", "PICKUP_SCHEDULED", "OUT_FOR_PICKUP"].includes(
      normalizedStatus
    )
  ) {
    return "is-info";
  }

  return "";
};

const SellerReturnCard: FC<SellerReturnCardProps> = ({
  request,
  sellerId,
  disputes,
  onRaiseDispute,
}) => {
  const sellerItems = getSellerItemsFromReturn(request, sellerId);

  return (
    <article className="myn-ret-card">
      <div className="myn-ret-card-top">
        <div>
          <div className="myn-ret-id-row">
            <span className="myn-dispute-id">
              {getReturnDisplayId(request)}
            </span>
            <span className="myn-dispute-id">Order {request.orderId}</span>
          </div>

          <h5 className="myn-dispute-product">
            {sellerItems.length} seller item
            {sellerItems.length === 1 ? "" : "s"} in return
          </h5>

          <p className="myn-seller-cell-meta">
            Customer reason:{" "}
            {request.returnReason ?? request.reason ?? "No reason provided"}
          </p>
        </div>

        <div className="myn-ret-pill-row">
          <span
            className={`myn-seller-pill ${getStatusPillClass(request.status)}`}
          >
            Return: {formatReturnLabel(request.status)}
          </span>

          <span
            className={`myn-seller-pill ${getStatusPillClass(
              request.pickupStatus
            )}`}
          >
            Pickup: {formatReturnLabel(request.pickupStatus)}
          </span>

          <span
            className={`myn-seller-pill ${getStatusPillClass(
              request.qualityCheckStatus
            )}`}
          >
            QC: {formatReturnLabel(request.qualityCheckStatus)}
          </span>

          <span
            className={`myn-seller-pill ${getStatusPillClass(
              request.refundStatus
            )}`}
          >
            Refund: {formatReturnLabel(request.refundStatus)}
          </span>
        </div>
      </div>

      <SellerReturnQcSummary request={request} />

      <div className="myn-ret-items">
        {sellerItems.map((item) => {
          const activeDispute = disputes.find(
            (dispute) =>
              dispute.returnRequestDbId === request.id &&
              dispute.productId === item.productId &&
              dispute.sellerId === sellerId &&
              !["REJECTED", "CANCELLED"].includes(dispute.status)
          );

          const canDispute = canSellerRaiseReturnDispute({
            request,
            productId: item.productId,
            sellerId,
            disputes,
          });

          const restockDecision = getRestockDecision({
            qcStatus: request.qualityCheckStatus,
            conditionGrade:
              request.qualityCheckStatus === "PASSED" ? "A" : undefined,
            hasPendingDispute: Boolean(activeDispute),
          });

          return (
            <div
              className="myn-ret-item"
              key={`${request.id}-${item.productId}`}
            >
              <div className="myn-ret-item-left">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="myn-ret-item-img"
                  />
                ) : (
                  <div className="myn-ret-item-placeholder" aria-hidden="true">
                    <i className="bi bi-box" />
                  </div>
                )}

                <div>
                  <p className="myn-seller-cell-title">{item.name}</p>
                  <p className="myn-seller-cell-meta">
                    Product ID: {item.productId}
                  </p>
                  <p className="myn-seller-cell-meta">
                    Qty: {item.quantity} · Value:{" "}
                    <strong>
                      {formatReturnCurrency(item.price * item.quantity)}
                    </strong>
                  </p>

                  <div className="myn-ret-item-tags">
                    <span className="myn-seller-pill">
                      {restockDecision.label}
                    </span>

                    {activeDispute ? (
                      <span className="myn-seller-pill is-warning">
                        Dispute Raised:{" "}
                        {formatReturnLabel(activeDispute.status)}
                      </span>
                    ) : canDispute ? (
                      <span className="myn-seller-pill is-danger">
                        Dispute Eligible
                      </span>
                    ) : (
                      <span className="myn-seller-pill">
                        Dispute Not Eligible
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="myn-ret-item-right">
                {activeDispute ? (
                  <div className="myn-seller-cell-meta">
                    Dispute ID:
                    <br />
                    <strong>{activeDispute.disputeId}</strong>
                  </div>
                ) : canDispute ? (
                  <button
                    type="button"
                    className="myn-seller-btn-danger-outline"
                    onClick={() => onRaiseDispute(request, item.productId)}
                  >
                    <i className="bi bi-shield-exclamation" aria-hidden="true" />
                    Raise Dispute
                  </button>
                ) : (
                  <button
                    type="button"
                    className="myn-seller-btn-outline myn-seller-btn-sm"
                    disabled
                  >
                    No Action
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
};

export default SellerReturnCard;