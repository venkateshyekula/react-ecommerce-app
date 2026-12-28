import { useState, type ChangeEvent, type FormEvent } from "react";
import ResponsiveDropdown from "../common/ResponsiveDropdown";
import type { AgentAssignment } from "../../types/agentAssignment";
import type {
  CreateDeliveryProofPayload,
  DeliveryProofType,
} from "../../types/deliveryAgent";
import "../agent/AgentLayout.css";

type DeliveryProofModalProps = {
  assignment: AgentAssignment;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateDeliveryProofPayload) => Promise<void>;
};

const MAX_PROOF_FILE_SIZE_BYTES = 3 * 1024 * 1024;

const allowedProofFileTypes = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
];

const proofTypeOptions = [
  { value: "PHOTO", label: "Photo Proof" },
  { value: "OTP", label: "OTP Proof" },
  { value: "MANUAL", label: "Manual Confirmation" },
];

const convertFileToDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!allowedProofFileTypes.includes(file.type)) {
      reject(new Error("Please upload PNG, JPG, JPEG, or WEBP image proof."));
      return;
    }

    if (file.size > MAX_PROOF_FILE_SIZE_BYTES) {
      reject(new Error("Delivery proof image should not exceed 3 MB."));
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      resolve(String(reader.result));
    };

    reader.onerror = () => {
      reject(new Error("Unable to read selected delivery proof image."));
    };

    reader.readAsDataURL(file);
  });
};

const DeliveryProofModal = ({
  assignment,
  isSaving,
  onClose,
  onSubmit,
}: DeliveryProofModalProps) => {
  const [proofType, setProofType] = useState<DeliveryProofType>("PHOTO");
  const [proofUrl, setProofUrl] = useState<string>("");
  const [otpCode, setOtpCode] = useState<string>("");
  const [otpVerified, setOtpVerified] = useState<boolean>(true);
  const [customerRemarks, setCustomerRemarks] = useState<string>("");
  const [agentRemarks, setAgentRemarks] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const isValid =
    proofType === "PHOTO"
      ? proofUrl.trim().length > 0 || agentRemarks.trim().length >= 5
      : proofType === "OTP"
      ? otpCode.trim().length >= 4
      : agentRemarks.trim().length >= 5;

  const handleProofTypeChange = (newType: DeliveryProofType) => {
    setProofType(newType);
    setErrorMessage("");
    if (newType === "OTP") {
      setOtpVerified(true);
    }
  };

  const handleProofFileChange = async (
    event: ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    try {
      setErrorMessage("");
      const dataUrl = await convertFileToDataUrl(selectedFile);
      setProofUrl(dataUrl);
      setProofType("PHOTO");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to upload delivery proof image.";

      setErrorMessage(message);
    } finally {
      event.target.value = "";
    }
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();
    setErrorMessage("");

    if (!isValid) {
      setErrorMessage(
        "Please provide valid delivery proof, OTP, or remarks before completing delivery."
      );
      return;
    }

    const payload: CreateDeliveryProofPayload = {
      assignmentId: assignment.assignmentId ?? assignment.id,
      taskId: assignment.taskId,
      orderId: assignment.orderId ?? assignment.taskId,
      orderDbId: assignment.orderDbId,
      agentId: assignment.agentId ?? "",
      agentName: assignment.agentName ?? "Delivery Agent",
      proofType,
      proofUrl: proofType === "PHOTO" ? proofUrl || undefined : undefined,
      otpCode: proofType === "OTP" ? otpCode.trim() || undefined : undefined,
      otpVerified:
        proofType === "OTP" ? otpCode.trim().length >= 4 : otpVerified,
      customerRemarks: customerRemarks.trim() || undefined,
      agentRemarks: agentRemarks.trim() || undefined,
    };

    try {
      await onSubmit(payload);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to submit delivery proof.";

      setErrorMessage(message);
    }
  };

  return (
    <div
      className="myn-agent-modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={isSaving ? undefined : onClose}
    >
      <div
        className="myn-agent-modal"
        style={{ maxWidth: 640 }}
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={(e) => void handleSubmit(e)}>
          <div className="myn-agent-modal-head">
            <div>
              <h3 className="myn-agent-modal-title">
                Complete Delivery With Proof
              </h3>
              <p className="myn-agent-task-meta" style={{ marginTop: 2 }}>
                Order: {assignment.orderId ?? assignment.taskId} ·{" "}
                {assignment.customerName}
              </p>
            </div>

            <button
              type="button"
              className="myn-agent-modal-close"
              onClick={onClose}
              disabled={isSaving}
              aria-label="Close"
            >
              <i className="bi bi-x-lg" />
            </button>
          </div>

          <div className="myn-agent-modal-body">
            {errorMessage ? (
              <div className="myn-agent-notice is-danger" role="alert">
                {errorMessage}
              </div>
            ) : null}

            <div className="myn-agent-notice">
              <div>
                <strong>Order:</strong>{" "}
                {assignment.orderId ?? assignment.taskId}
              </div>
              {assignment.scheduledSlot ? (
                <div>
                  <strong>Slot:</strong> {assignment.scheduledSlot}
                </div>
              ) : null}
              <div>
                <strong>Address:</strong> {assignment.address}
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label className="myn-agent-label">Proof Type</label>
              <ResponsiveDropdown
                value={proofType}
                options={proofTypeOptions}
                onChange={(value) =>
                  handleProofTypeChange(value as DeliveryProofType)
                }
              />
            </div>

            {proofType === "PHOTO" ? (
              <div style={{ marginBottom: 14 }}>
                <label className="myn-agent-label">
                  Upload Delivery Proof Image
                </label>
                <input
                  type="file"
                  className="myn-agent-input"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  disabled={isSaving}
                  onChange={(event) => void handleProofFileChange(event)}
                />
                <div
                  style={{ fontSize: 11.5, color: "#7e818c", marginTop: 4 }}
                >
                  Supported formats: PNG, JPG, JPEG, WEBP. Max 3 MB.
                </div>
              </div>
            ) : null}

            {proofType === "OTP" ? (
              <div style={{ marginBottom: 14 }}>
                <label className="myn-agent-label">OTP Code</label>
                <input
                  className="myn-agent-input"
                  value={otpCode}
                  disabled={isSaving}
                  onChange={(event) => {
                    setOtpCode(event.target.value);
                    setErrorMessage("");
                  }}
                  placeholder="Enter customer OTP (min 4 characters)"
                />
              </div>
            ) : null}

            {proofType === "PHOTO" && proofUrl ? (
              <div
                style={{
                  border: "1px solid #eaeaec",
                  background: "#fafafa",
                  padding: 12,
                  borderRadius: 2,
                  marginBottom: 14,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 8,
                  }}
                >
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#282c3f",
                      textTransform: "uppercase",
                    }}
                  >
                    Proof Preview
                  </span>

                  <button
                    type="button"
                    className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-danger-outline"
                    disabled={isSaving}
                    onClick={() => setProofUrl("")}
                  >
                    <i className="bi bi-trash" />
                    Remove
                  </button>
                </div>

                <div
                  style={{
                    background: "#ffffff",
                    border: "1px solid #eaeaec",
                    padding: 8,
                    textAlign: "center",
                  }}
                >
                  <img
                    src={proofUrl}
                    alt="Delivery Proof Preview"
                    style={{
                      maxHeight: 220,
                      maxWidth: "100%",
                      objectFit: "contain",
                    }}
                  />
                </div>
              </div>
            ) : null}

            <label
              htmlFor="deliveryOtpVerified"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: 13,
                fontWeight: 600,
                color: "#282c3f",
                marginBottom: 14,
                cursor: "pointer",
              }}
            >
              <input
                id="deliveryOtpVerified"
                type="checkbox"
                checked={otpVerified}
                disabled={isSaving || proofType === "OTP"}
                onChange={(event) => setOtpVerified(event.target.checked)}
              />
              Customer handover verified
            </label>

            <div style={{ marginBottom: 14 }}>
              <label className="myn-agent-label">Customer Remarks</label>
              <textarea
                className="myn-agent-textarea"
                rows={3}
                value={customerRemarks}
                disabled={isSaving}
                onChange={(event) => setCustomerRemarks(event.target.value)}
                placeholder="Example: Customer received package."
              />
            </div>

            <div>
              <label className="myn-agent-label">Agent Remarks</label>
              <textarea
                className="myn-agent-textarea"
                rows={3}
                value={agentRemarks}
                disabled={isSaving}
                onChange={(event) => setAgentRemarks(event.target.value)}
                placeholder="Example: Delivered at customer address."
              />
              <div
                style={{ fontSize: 11.5, color: "#7e818c", marginTop: 4 }}
              >
                {proofType === "MANUAL"
                  ? "Required for manual confirmation (min 5 characters)."
                  : proofType === "PHOTO" && !proofUrl
                  ? "Required if proof image is not uploaded (min 5 characters)."
                  : "Optional additional agent notes."}
              </div>
            </div>
          </div>

          <div className="myn-agent-modal-foot">
            <button
              type="button"
              className="myn-agent-btn myn-agent-btn-outline"
              disabled={isSaving}
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="myn-agent-btn myn-agent-btn-primary"
              disabled={isSaving || !isValid}
            >
              <i className="bi bi-check-circle" />
              {isSaving ? "Completing..." : "Complete Delivery"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DeliveryProofModal;