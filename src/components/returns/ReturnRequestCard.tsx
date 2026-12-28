import { useEffect, useMemo, useState } from "react";
import ReturnStatusBadge from "./ReturnStatusBadge";
import ReturnTimeline from "./ReturnTimeline";
import type { ReturnRequest } from "../../types/returnRequest";
import { formatCurrency } from "../../utils/currencyFormatter";
import {
  canApproveReturn,
  canCancelReturn,
  canFailQualityCheck,
  canMarkReceivedAtWarehouse,
  canPassQualityCheck,
  canRejectReturn,
  canStartQualityCheck,
  formatReturnLabel,
} from "../../utils/returnWorkflowUtils";

export interface ReturnRequestCardProps {
  request: ReturnRequest;
  mode: "SUPPORT" | "CUSTOMER";
  isUpdating?: boolean;

  onApprove?: (
    currentRequest: ReturnRequest,
    remarks?: string,
  ) => Promise<void>;

  onReject?: (
    currentRequest: ReturnRequest,
    remarks: string,
  ) => Promise<void>;

  onReceivedAtWarehouse?: (
    currentRequest: ReturnRequest,
    remarks?: string,
  ) => Promise<void>;

  onStartQualityCheck?: (
    currentRequest: ReturnRequest,
    remarks?: string,
  ) => Promise<void>;

  onQualityCheckPassed?: (
    currentRequest: ReturnRequest,
    remarks?: string,
  ) => Promise<void>;

  onQualityCheckFailed?: (
    currentRequest: ReturnRequest,
    remarks: string,
  ) => Promise<void>;

  onRefundCompleted?: (
    currentRequest: ReturnRequest,
    remarks?: string,
  ) => Promise<void>;

  onClose?: (
    currentRequest: ReturnRequest,
    remarks?: string,
  ) => Promise<void>;

  onCancel?: (
    currentRequest: ReturnRequest,
    remarks?: string,
  ) => Promise<void>;
}

const getRequestDisplayId = (request: ReturnRequest): string => {
  return request.returnRequestId ?? request.requestId ?? "";
};

const isRefundCompletionAllowed = (request: ReturnRequest): boolean => {
  return (
    request.status === "REFUND_INITIATED" ||
    request.refundStatus === "PROCESSING" ||
    request.refundStatus === "INITIATED"
  );
};

const isCloseAllowed = (request: ReturnRequest): boolean => {
  return (
    request.status === "REFUNDED" ||
    request.status === "REFUND_COMPLETED" ||
    request.status === "REJECTED" ||
    request.status === "QUALITY_CHECK_FAILED" ||
    request.status === "CANCELLED"
  );
};

const formatDateTime = (dateValue?: string | null): string => {
  if (!dateValue) {
    return "-";
  }

  const parsedDate = new Date(dateValue);

  if (Number.isNaN(parsedDate.getTime())) {
    return "-";
  }

  return parsedDate.toLocaleString("en-IN");
};

const ReturnRequestCard = ({
  request,
  isUpdating = false,
  mode,
  onApprove,
  onReject,
  onReceivedAtWarehouse,
  onStartQualityCheck,
  onQualityCheckPassed,
  onQualityCheckFailed,
  onRefundCompleted,
  onClose,
  onCancel,
}: ReturnRequestCardProps) => {
  const [remarks, setRemarks] = useState<string>(
    request.adminRemarks ?? request.qualityCheckRemarks ?? "",
  );

  useEffect(() => {
    setRemarks(request.adminRemarks ?? request.qualityCheckRemarks ?? "");
  }, [request]);

  const requestDisplayId = getRequestDisplayId(request);

  const totalItems = useMemo(() => {
    return request.items.reduce((total, item) => total + item.quantity, 0);
  }, [request.items]);

  const refundAmount = useMemo(() => {
    return (
      request.refundAmount ??
      request.items.reduce(
        (total, item) => total + item.price * item.quantity,
        0,
      )
    );
  }, [request]);

  const pickupSummary = useMemo(() => {
    if (!request.pickupDate && !request.pickupSlot) {
      return "Not scheduled";
    }

    const pickupDateText = request.pickupDate
      ? new Date(request.pickupDate).toLocaleDateString("en-IN")
      : "Date pending";

    return `${pickupDateText} · ${request.pickupSlot ?? "Slot pending"}`;
  }, [request.pickupDate, request.pickupSlot]);

  const getCleanRemarks = (): string | undefined => {
    const trimmedRemarks = remarks.trim();

    return trimmedRemarks.length > 0 ? trimmedRemarks : undefined;
  };

  const getRequiredRemarks = (): string => {
    return remarks.trim();
  };

  return (
    <div className="mr-req-card">
      <div>
        <div className="mr-req-header">
          <div className="mr-req-header__left">
            <span className="mr-badge mr-badge--neutral">
              {requestDisplayId}
            </span>

            <h5 className="mr-req-title">
              Return for order {request.orderId}
            </h5>

            <p className="mr-req-meta">
              Customer: <strong>{request.userName ?? request.userId}</strong>
            </p>

            <p className="mr-req-meta">
              Requested:{" "}
              <strong>
                {formatDateTime(request.createdAt ?? request.requestedAt)}
              </strong>
            </p>
          </div>

          <div className="mr-req-badges">
            <ReturnStatusBadge type="RETURN" status={request.status} />

            <ReturnStatusBadge
              type="PICKUP"
              status={request.pickupStatus ?? "NOT_SCHEDULED"}
            />

            <ReturnStatusBadge
              type="QC"
              status={request.qualityCheckStatus ?? "NOT_STARTED"}
            />
          </div>
        </div>

        {request.pickupPartnerName &&
        request.pickupStatus !== "NOT_SCHEDULED" ? (
          <div className="mr-alert mr-alert--neutral mr-alert--mb">
            <i className="bi bi-person-badge" />
            <div>
              Assigned Partner: <strong>{request.pickupPartnerName}</strong>
              {request.pickupPartnerPhone ? (
                <>
                  {" "}
                  · Phone: <strong>{request.pickupPartnerPhone}</strong>
                </>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="mr-items">
          {request.items.map((item, index) => (
            <div
              className="mr-item"
              key={`${item.productId}-${item.selectedSize ?? "no-size"}-${index}`}
            >
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  className="mr-item__img"
                />
              ) : (
                <div className="mr-item__placeholder">
                  <i className="bi bi-box" />
                </div>
              )}

              <div className="mr-item__body">
                <strong className="mr-item__name">{item.name}</strong>

                <p className="mr-item__sub">
                  Qty {item.quantity}
                  {item.selectedSize ? ` · Size ${item.selectedSize}` : ""}
                  {item.category ? ` · ${item.category}` : ""}
                </p>

                <p className="mr-item__sub">
                  Reason:{" "}
                  <span className="mr-item__reason">
                    {formatReturnLabel(request.returnReason ?? request.reason)}
                  </span>
                </p>
              </div>

              <strong className="mr-item__price">
                {formatCurrency(item.price * item.quantity)}
              </strong>
            </div>
          ))}
        </div>

        <div className="mr-req-meta-grid">
          <div className="mr-req-meta-cell">
            <span>Total Items</span>
            <strong>{totalItems}</strong>
          </div>

          <div className="mr-req-meta-cell">
            <span>Refund Amount</span>
            <strong>{formatCurrency(refundAmount)}</strong>
          </div>

          <div className="mr-req-meta-cell">
            <span>Refund Preference</span>
            <strong>{formatReturnLabel(request.refundPreference)}</strong>
          </div>

          <div className="mr-req-meta-cell">
            <span>Refund Status</span>
            <strong>{formatReturnLabel(request.refundStatus)}</strong>
          </div>

          <div className="mr-req-meta-cell">
            <span>Pickup Summary</span>
            <strong>{pickupSummary}</strong>
          </div>

          <div className="mr-req-meta-cell">
            <span>Refund Transaction ID</span>
            <strong>{request.refundId ?? "Not created"}</strong>
          </div>

          <div className="mr-req-meta-cell">
            <span>Order DB ID</span>
            <strong>{request.orderDbId}</strong>
          </div>

          <div className="mr-req-meta-cell">
            <span>Status Label</span>
            <strong>{formatReturnLabel(request.status)}</strong>
          </div>
        </div>

        <div className="mr-alert mr-alert--neutral mr-alert--mb">
          <i className="bi bi-card-text" />
          <div>
            <strong>Return Reason Summary:</strong>{" "}
            {request.returnReason ?? request.reason}

            {request.customerComment ?? request.comments ? (
              <>
                <br />
                <strong>Customer Comment:</strong>{" "}
                {request.customerComment ?? request.comments}
              </>
            ) : null}

            {request.pickupAddress ? (
              <>
                <br />
                <strong>Pickup Full Address:</strong> {request.pickupAddress}
              </>
            ) : null}
          </div>
        </div>

        {request.adminRemarks ? (
          <div className="mr-alert mr-alert--info mr-alert--mb">
            <i className="bi bi-info-circle-fill" />
            <div>
              <strong>Admin Remarks Log:</strong> {request.adminRemarks}
            </div>
          </div>
        ) : null}

        {request.qualityCheckRemarks ? (
          <div className="mr-alert mr-alert--warning mr-alert--mb">
            <i className="bi bi-exclamation-triangle-fill" />
            <div>
              <strong>Quality Inspection Remarks:</strong>{" "}
              {request.qualityCheckRemarks}
            </div>
          </div>
        ) : null}

        <ReturnTimeline request={request} />
      </div>

      <div>
        {mode === "SUPPORT" ? (
          <div className="mr-req-actions">
            <label
              htmlFor={`return-remarks-${request.id}`}
              className="mr-form-label"
            >
              Admin / QC / Refund Action Remarks
            </label>

            <textarea
              id={`return-remarks-${request.id}`}
              className="mr-form-control"
              rows={2}
              value={remarks}
              disabled={isUpdating}
              placeholder="Add remarks for approval, rejection, quality check, refund settlement, or closure..."
              onChange={(event) => setRemarks(event.target.value)}
            />

            <div className="mr-req-btn-row">
              {canApproveReturn(request) && onApprove ? (
                <button
                  type="button"
                  className="mr-btn mr-btn--primary"
                  disabled={isUpdating}
                  onClick={() => void onApprove(request, getCleanRemarks())}
                >
                  Approve
                </button>
              ) : null}

              {canRejectReturn(request) && onReject ? (
                <button
                  type="button"
                  className="mr-btn mr-btn--outline-danger"
                  disabled={isUpdating || remarks.trim().length === 0}
                  onClick={() => void onReject(request, getRequiredRemarks())}
                >
                  Reject
                </button>
              ) : null}

              {canMarkReceivedAtWarehouse(request) &&
              onReceivedAtWarehouse ? (
                <button
                  type="button"
                  className="mr-btn mr-btn--outline-primary"
                  disabled={isUpdating}
                  onClick={() =>
                    void onReceivedAtWarehouse(request, getCleanRemarks())
                  }
                >
                  Received at Warehouse
                </button>
              ) : null}

              {canStartQualityCheck(request) && onStartQualityCheck ? (
                <button
                  type="button"
                  className="mr-btn mr-btn--outline-primary"
                  disabled={isUpdating}
                  onClick={() =>
                    void onStartQualityCheck(request, getCleanRemarks())
                  }
                >
                  Start QC
                </button>
              ) : null}

              {canPassQualityCheck(request) && onQualityCheckPassed ? (
                <button
                  type="button"
                  className="mr-btn mr-btn--success"
                  disabled={isUpdating}
                  onClick={() =>
                    void onQualityCheckPassed(request, getCleanRemarks())
                  }
                >
                  QC Passed + Create Refund
                </button>
              ) : null}

              {canFailQualityCheck(request) && onQualityCheckFailed ? (
                <button
                  type="button"
                  className="mr-btn mr-btn--outline-danger"
                  disabled={isUpdating || remarks.trim().length === 0}
                  onClick={() =>
                    void onQualityCheckFailed(request, getRequiredRemarks())
                  }
                >
                  QC Failed
                </button>
              ) : null}

              {isRefundCompletionAllowed(request) && onRefundCompleted ? (
                <button
                  type="button"
                  className="mr-btn mr-btn--success"
                  disabled={isUpdating}
                  onClick={() =>
                    void onRefundCompleted(request, getCleanRemarks())
                  }
                >
                  Mark Refund Completed
                </button>
              ) : null}

              {isCloseAllowed(request) && onClose ? (
                <button
                  type="button"
                  className="mr-btn mr-btn--outline-secondary"
                  disabled={isUpdating}
                  onClick={() => void onClose(request, getCleanRemarks())}
                >
                  Close Return
                </button>
              ) : null}

              {onCancel && canCancelReturn(request) ? (
                <button
                  type="button"
                  className="mr-btn mr-btn--outline-secondary"
                  disabled={isUpdating || remarks.trim().length === 0}
                  onClick={() => void onCancel(request, getRequiredRemarks())}
                >
                  Cancel Request
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        {mode === "CUSTOMER" && canCancelReturn(request) ? (
          <div className="mr-req-cancel-wrap">
            <button
              type="button"
              className="mr-btn mr-btn--outline-danger mr-btn--full"
              disabled={isUpdating}
              onClick={() => void onCancel?.(request, "Cancelled by customer.")}
            >
              Cancel Return Request
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default ReturnRequestCard;
