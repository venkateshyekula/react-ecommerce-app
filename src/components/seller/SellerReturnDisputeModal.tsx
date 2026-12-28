import { useState, type FC, type FormEvent } from "react";
import ResponsiveDropdown, {
  type DropdownOption,
} from "../common/ResponsiveDropdown";
import type { ReturnRequest } from "../../types/returnRequest";
import type {
  CreateSellerReturnDisputePayload,
  SellerReturnDisputePriority,
  SellerReturnDisputeReason,
} from "../../types/sellerReturnDispute";
import type { SellerReturnItem } from "../../utils/sellerReturnWorkflowUtils";
import { getReturnDisplayId } from "../../utils/sellerReturnWorkflowUtils";
import "../../styles/sellerPortal.css";

type SellerReturnDisputeModalProps = {
  request: ReturnRequest;
  item: SellerReturnItem;
  sellerId: string;
  sellerName: string;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateSellerReturnDisputePayload) => Promise<void>;
};

const reasonOptions: DropdownOption<SellerReturnDisputeReason>[] = [
  { label: "Wrong item returned", value: "WRONG_ITEM_RETURNED" },
  { label: "Serial number mismatch", value: "SERIAL_NUMBER_MISMATCH" },
  { label: "Product damaged by customer", value: "PRODUCT_DAMAGED_BY_CUSTOMER" },
  { label: "Missing accessory", value: "MISSING_ACCESSORY" },
  { label: "Packaging missing", value: "PACKAGING_MISSING" },
  { label: "Used product returned", value: "USED_PRODUCT_RETURNED" },
  { label: "Fake product returned", value: "FAKE_PRODUCT_RETURNED" },
  { label: "Different variant returned", value: "DIFFERENT_VARIANT_RETURNED" },
  { label: "Other", value: "OTHER" },
];

const priorityOptions: DropdownOption<SellerReturnDisputePriority>[] = [
  { label: "LOW", value: "LOW" },
  { label: "MEDIUM", value: "MEDIUM" },
  { label: "HIGH", value: "HIGH" },
  { label: "URGENT", value: "URGENT" },
];

const MIN_DESCRIPTION_LENGTH = 10;

const SellerReturnDisputeModal: FC<SellerReturnDisputeModalProps> = ({
  request,
  item,
  sellerId,
  sellerName,
  isSaving,
  onClose,
  onSubmit,
}) => {
  const [reason, setReason] = useState<SellerReturnDisputeReason>(
    "PRODUCT_DAMAGED_BY_CUSTOMER"
  );
  const [priority, setPriority] = useState<SellerReturnDisputePriority>("HIGH");
  const [description, setDescription] = useState<string>("");

  const trimmedDescriptionLength = description.trim().length;
  const isFormValid = trimmedDescriptionLength >= MIN_DESCRIPTION_LENGTH;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isFormValid || isSaving) {
      return;
    }

    await onSubmit({
      returnRequestId: getReturnDisplayId(request),
      returnRequestDbId: request.id,
      orderId: request.orderId,
      sellerId,
      sellerName,
      productId: item.productId,
      productName: item.name,
      disputeReason: reason,
      disputeDescription: description.trim(),
      priority,
      qcStatus: request.qualityCheckStatus,
      qcRemarks: request.qualityCheckRemarks ?? undefined,
      sellerEvidence: [],
    });
  };

  return (
    <>
      <div
        className="myn-seller-modal-backdrop"
        onClick={!isSaving ? onClose : undefined}
      />

      <div
        className="myn-seller-modal-shell"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dispute-modal-title"
      >
        <div className="myn-seller-modal">
          <form onSubmit={(event) => void handleSubmit(event)}>
            <div className="myn-seller-modal-header">
              <div>
                <h2
                  id="dispute-modal-title"
                  className="myn-seller-modal-title"
                >
                  Raise Seller Dispute
                </h2>
                <p className="myn-seller-cell-meta">
                  Return {getReturnDisplayId(request)} · Order {request.orderId}
                </p>
              </div>

              <button
                type="button"
                className="myn-seller-modal-close"
                onClick={onClose}
                disabled={isSaving}
                aria-label="Close"
              >
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            </div>

            <div className="myn-seller-modal-body">
              <div className="myn-dispute-note">
                <strong>{item.name}</strong>
                <div className="myn-seller-cell-meta">
                  Product ID: {item.productId} · Qty: {item.quantity}
                </div>
              </div>

              <div className="myn-seller-modal-grid">
                <div>
                  <label
                    className="myn-seller-label"
                    htmlFor="dispute-reason-dd"
                  >
                    Dispute Reason
                  </label>
                  <ResponsiveDropdown
                    id="dispute-reason-dd"
                    label="Dispute Reason"
                    value={reason}
                    options={reasonOptions}
                    disabled={isSaving}
                    onChange={setReason}
                  />
                </div>

                <div>
                  <label
                    className="myn-seller-label"
                    htmlFor="dispute-priority-dd"
                  >
                    Priority
                  </label>
                  <ResponsiveDropdown
                    id="dispute-priority-dd"
                    label="Priority"
                    value={priority}
                    options={priorityOptions}
                    disabled={isSaving}
                    onChange={setPriority}
                  />
                </div>

                <div className="myn-seller-modal-full">
                  <label
                    className="myn-seller-label"
                    htmlFor="dispute-description"
                  >
                    Dispute Description
                  </label>
                  <textarea
                    id="dispute-description"
                    className="myn-seller-textarea"
                    rows={5}
                    value={description}
                    disabled={isSaving}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Explain why the seller is disputing this return..."
                  />
                  <div className="myn-char-count-row">
                    <span className="myn-seller-help" style={{ marginTop: 0 }}>
                      Minimum {MIN_DESCRIPTION_LENGTH} characters required.
                    </span>
                    <span
                      className={`myn-seller-help${
                        isFormValid ? " myn-char-ok" : ""
                      }`}
                      style={{ marginTop: 0 }}
                    >
                      {trimmedDescriptionLength} / {MIN_DESCRIPTION_LENGTH}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="myn-seller-modal-footer">
              <button
                type="button"
                className="myn-seller-btn-outline"
                onClick={onClose}
                disabled={isSaving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="myn-seller-btn-primary"
                disabled={isSaving || !isFormValid}
              >
                {isSaving ? "Submitting..." : "Submit Dispute"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default SellerReturnDisputeModal;