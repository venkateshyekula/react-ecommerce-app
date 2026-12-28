import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
} from "react";
import ResponsiveDropdown from "../common/ResponsiveDropdown";
import { returnPackageTrackingService } from "../../services/returnPackageTrackingService";
import type {
  ReturnPackageTrackingEvent,
  ReturnPackageTrackingStatus,
  ReturnPickupPackageCondition,
  ReturnPickupProof,
} from "../../types/returnPackageTracking";
import {
  fileToDataUrl,
  formatReturnTrackingStatus,
  getDefaultTrackingDescription,
  getDefaultTrackingTitle,
  getLatestReturnTrackingEvent,
  returnPackageTrackingStatusOptions,
  returnPickupPackageConditionOptions,
} from "../../utils/returnPackageTrackingUtils";
import ReturnPackageTrackingTimeline from "./ReturnPackageTrackingTimeline";
import ReturnPickupProofVerificationPanel from "./ReturnPickupProofVerificationPanel";
import "../support/SupportLayout.css";

export interface TrackableReturnRequest {
  id: string;
  requestId?: string;
  returnRequestId?: string;
  orderId?: string | null;
  pickupPartnerId?: string | null;
  pickupPartnerName?: string | null;
  pickupAgentName?: string | null;
}

interface ReturnPackageTrackingPanelProps {
  request: TrackableReturnRequest;
  currentUser?: {
    id: string;
    name: string;
  } | null;
  canUpdateTracking?: boolean;
  canUploadProof?: boolean;
  canVerifyProof?: boolean;
}

const ReturnPackageTrackingPanel = ({
  request,
  currentUser = null,
  canUpdateTracking = false,
  canUploadProof = false,
  canVerifyProof = false,
}: ReturnPackageTrackingPanelProps) => {
  const returnRequestId =
    request.returnRequestId ?? request.requestId ?? request.id;

  // Tracking events & pickup proof records
  const [events, setEvents] = useState<ReturnPackageTrackingEvent[]>([]);
  const [proofs, setProofs] = useState<ReturnPickupProof[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Add tracking event form state
  const [trackingStatus, setTrackingStatus] =
    useState<ReturnPackageTrackingStatus>("PICKUP_COMPLETED");
  const [trackingLocation, setTrackingLocation] = useState<string>("");
  const [trackingDescription, setTrackingDescription] = useState<string>("");

  // Upload pickup proof form state
  const [packageCondition, setPackageCondition] =
    useState<ReturnPickupPackageCondition>("SEALED");
  const [otpVerified, setOtpVerified] = useState<boolean>(true);
  const [signatureCaptured, setSignatureCaptured] = useState<boolean>(true);
  const [customerRemarks, setCustomerRemarks] = useState<string>("");
  const [agentRemarks, setAgentRemarks] = useState<string>("");
  const [pickupLocation, setPickupLocation] = useState<string>("");
  const [proofFileName, setProofFileName] = useState<string | null>(null);
  const [proofImageDataUrl, setProofImageDataUrl] = useState<string | null>(
    null,
  );
  const [fileInputKey, setFileInputKey] = useState<number>(0);
  const [isDraggingProof, setIsDraggingProof] = useState<boolean>(false);

  // Normalized options arrays for ResponsiveDropdown controls.
  const trackingStatusDropdownOptions = useMemo(
    () =>
      returnPackageTrackingStatusOptions.map((option) => ({
        value: option.value,
        label: option.label,
      })),
    [],
  );

  const packageConditionDropdownOptions = useMemo(
    () =>
      returnPickupPackageConditionOptions.map((option) => ({
        value: option.value,
        label: option.label,
      })),
    [],
  );

  // Load tracking timeline events and uploaded pickup proofs in parallel.
  const loadTrackingDetails = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const [trackingEvents, pickupProofs] = await Promise.all([
        returnPackageTrackingService.getTrackingEventsByReturnRequestId(
          returnRequestId,
        ),
        returnPackageTrackingService.getPickupProofsByReturnRequestId(
          returnRequestId,
        ),
      ]);

      setEvents(trackingEvents);
      setProofs(pickupProofs);
    } catch {
      setErrorMessage(
        "Unable to load return package tracking details. Please make sure JSON Server is running.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [returnRequestId]);

  useEffect(() => {
    void loadTrackingDetails();
  }, [loadTrackingDetails]);

  useEffect(() => {
    setTrackingDescription(getDefaultTrackingDescription(trackingStatus));
  }, [trackingStatus]);

  const latestEvent = getLatestReturnTrackingEvent(events);

  const resetProofFileInput = (): void => {
    setProofFileName(null);
    setProofImageDataUrl(null);
    setFileInputKey((previousKey) => previousKey + 1);
  };

  // Shared validator/reader used by both Browse input and drag-and-drop dropzone.
  const processProofFile = async (file?: File): Promise<void> => {
    if (!file) {
      resetProofFileInput();
      return;
    }

    if (!file.type.startsWith("image/")) {
      resetProofFileInput();
      setErrorMessage("Please upload only image files for pickup proof.");
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      resetProofFileInput();
      setErrorMessage("Pickup proof image should be less than 3 MB.");
      return;
    }

    try {
      const dataUrl = await fileToDataUrl(file);
      setProofFileName(file.name);
      setProofImageDataUrl(dataUrl);
      setErrorMessage("");
    } catch {
      resetProofFileInput();
      setErrorMessage("Unable to read selected pickup proof image.");
    }
  };

  const handleProofFileChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    await processProofFile(event.target.files?.[0]);
  };

  const handleAddTrackingEvent = async (): Promise<void> => {
    if (!currentUser) {
      setErrorMessage("Login is required to update return package tracking.");
      return;
    }

    try {
      setIsUpdating(true);
      setErrorMessage("");

      const title = getDefaultTrackingTitle(trackingStatus);

      const createdEvent =
        await returnPackageTrackingService.createTrackingEvent({
          returnRequestId,
          orderId: request.orderId ?? null,
          status: trackingStatus,
          title,
          description:
            trackingDescription.trim() ||
            getDefaultTrackingDescription(trackingStatus),
          location: trackingLocation.trim() || null,
          handledByUserId: currentUser.id,
          handledByName: currentUser.name,
        });

      setEvents((previousEvents) => [...previousEvents, createdEvent]);
      setTrackingLocation("");
      setTrackingDescription(getDefaultTrackingDescription(trackingStatus));
    } catch {
      setErrorMessage("Unable to add tracking event.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleUploadPickupProof = async (): Promise<void> => {
    if (!currentUser) {
      setErrorMessage("Login is required to upload pickup proof.");
      return;
    }

    try {
      setIsUpdating(true);
      setErrorMessage("");

      const createdProof = await returnPackageTrackingService.createPickupProof(
        {
          returnRequestId,
          orderId: request.orderId ?? null,
          pickupPartnerId: request.pickupPartnerId ?? null,
          pickupPartnerName: request.pickupPartnerName ?? null,
          pickupAgentName: request.pickupAgentName ?? currentUser.name,
          packageCondition,
          packagePhotoDataUrl: proofImageDataUrl,
          packagePhotoFileName: proofFileName,
          otpVerified,
          customerSignatureCaptured: signatureCaptured,
          customerRemarks: customerRemarks.trim() || null,
          agentRemarks: agentRemarks.trim() || null,
          pickupLocation: pickupLocation.trim() || null,
          uploadedByUserId: currentUser.id,
          uploadedByName: currentUser.name,
        },
      );

      const trackingEvent =
        await returnPackageTrackingService.createTrackingEvent({
          returnRequestId,
          orderId: request.orderId ?? null,
          status: "PICKUP_COMPLETED",
          title: "Pickup Proof Uploaded",
          description: "Pickup proof was uploaded and is pending verification.",
          location: pickupLocation.trim() || null,
          handledByUserId: currentUser.id,
          handledByName: currentUser.name,
        });

      setProofs((previousProofs) => [createdProof, ...previousProofs]);
      setEvents((previousEvents) => [...previousEvents, trackingEvent]);

      setPackageCondition("SEALED");
      setOtpVerified(true);
      setSignatureCaptured(true);
      setCustomerRemarks("");
      setAgentRemarks("");
      setPickupLocation("");
      resetProofFileInput();
    } catch {
      setErrorMessage("Unable to upload pickup proof.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleVerifyProof = async (proof: ReturnPickupProof): Promise<void> => {
    if (!currentUser) {
      setErrorMessage("Login is required to verify pickup proof.");
      return;
    }

    try {
      setIsUpdating(true);
      setErrorMessage("");

      const updatedProof = await returnPackageTrackingService.verifyPickupProof(
        proof.id,
        {
          verifiedByUserId: currentUser.id,
          verifiedByName: currentUser.name,
        },
      );

      const trackingEvent =
        await returnPackageTrackingService.createTrackingEvent({
          returnRequestId,
          orderId: request.orderId ?? null,
          status: "IN_TRANSIT_TO_HUB",
          title: "Pickup Proof Verified",
          description:
            "Pickup proof was verified. Return package is ready for transit.",
          location: proof.pickupLocation ?? null,
          handledByUserId: currentUser.id,
          handledByName: currentUser.name,
        });

      setProofs((previousProofs) =>
        previousProofs.map((currentProof) =>
          currentProof.id === updatedProof.id ? updatedProof : currentProof,
        ),
      );
      setEvents((previousEvents) => [...previousEvents, trackingEvent]);
    } catch {
      setErrorMessage("Unable to verify pickup proof.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRejectProof = async (
    proof: ReturnPickupProof,
    rejectionReason: string,
  ): Promise<void> => {
    if (!currentUser) {
      setErrorMessage("Login is required to reject pickup proof.");
      return;
    }

    try {
      setIsUpdating(true);
      setErrorMessage("");

      const updatedProof = await returnPackageTrackingService.rejectPickupProof(
        proof.id,
        {
          verifiedByUserId: currentUser.id,
          verifiedByName: currentUser.name,
          rejectionReason,
        },
      );

      const trackingEvent =
        await returnPackageTrackingService.createTrackingEvent({
          returnRequestId,
          orderId: request.orderId ?? null,
          status: "PICKUP_ATTEMPTED",
          title: "Pickup Proof Rejected",
          description: `Pickup proof rejected: ${rejectionReason}`,
          location: proof.pickupLocation ?? null,
          handledByUserId: currentUser.id,
          handledByName: currentUser.name,
        });

      setProofs((previousProofs) =>
        previousProofs.map((currentProof) =>
          currentProof.id === updatedProof.id ? updatedProof : currentProof,
        ),
      );
      setEvents((previousEvents) => [...previousEvents, trackingEvent]);
    } catch {
      setErrorMessage("Unable to reject pickup proof.");
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="myn-sup-ret-panel">
        <div className="myn-sup-loading-inline">
          <span className="myn-sup-spinner" />
          <span>Loading return package tracking...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="myn-sup-ret-panel">
      {/* Header with latest tracking status badge */}
      <div className="myn-sup-ret-panel-head">
        <div>
          <h6 className="myn-sup-ret-panel-title">Return Package Tracking</h6>
          <p className="myn-sup-ret-panel-sub">
            Track pickup proof, package movement, and warehouse delivery.
          </p>
        </div>

        {latestEvent ? (
          <span className="myn-sup-pill is-neutral">
            Latest: {formatReturnTrackingStatus(latestEvent.status)}
          </span>
        ) : null}
      </div>

      {errorMessage ? (
        <div
          className="myn-sup-alert is-primary"
          role="alert"
          style={{ marginBottom: 12 }}
        >
          {errorMessage}
        </div>
      ) : null}

      {/* Package timeline */}
      <div className="myn-sup-trk-section">
        <h6 className="myn-sup-trk-section-title">Package Tracking Timeline</h6>
        <ReturnPackageTrackingTimeline events={events} />
      </div>

      {/* Pickup proof verification list */}
      <div className="myn-sup-trk-section">
        <h6 className="myn-sup-trk-section-title">Pickup Proof Verification</h6>
        <ReturnPickupProofVerificationPanel
          proofs={proofs}
          canVerifyProof={canVerifyProof}
          isUpdating={isUpdating}
          onVerifyProof={handleVerifyProof}
          onRejectProof={handleRejectProof}
        />
      </div>

      {/* Add tracking event form */}
      {canUpdateTracking ? (
        <div className="myn-sup-trk-section">
          <h6 className="myn-sup-trk-section-title">Add Tracking Update</h6>

          <div className="myn-sup-trk-stack">
            <div className="myn-sup-field">
              <label className="myn-sup-field-label">Tracking Status</label>
              <ResponsiveDropdown
                options={trackingStatusDropdownOptions}
                value={trackingStatus}
                disabled={isUpdating}
                onChange={(val) =>
                  setTrackingStatus(val as ReturnPackageTrackingStatus)
                }
              />
            </div>

            <div className="myn-sup-field">
              <label className="myn-sup-field-label">Location</label>
              <input
                className="myn-sup-input is-sm"
                value={trackingLocation}
                disabled={isUpdating}
                placeholder="Hub, warehouse, city"
                onChange={(event) => setTrackingLocation(event.target.value)}
              />
            </div>

            <div className="myn-sup-field">
              <label className="myn-sup-field-label">Description</label>
              <textarea
                className="myn-sup-textarea"
                rows={3}
                value={trackingDescription}
                disabled={isUpdating}
                placeholder="Describe package movement or return status"
                onChange={(event) => setTrackingDescription(event.target.value)}
              />
            </div>

            <button
              type="button"
              className="myn-sup-btn is-sm is-outline is-full"
              disabled={isUpdating}
              onClick={() => void handleAddTrackingEvent()}
            >
              <i className="bi bi-plus-circle" />
              Add Tracking Event
            </button>
          </div>
        </div>
      ) : null}

      {/* Upload pickup proof form with drag-and-drop image dropzone */}
      {canUploadProof ? (
        <div className="myn-sup-trk-section">
          <h6 className="myn-sup-trk-section-title">Upload Pickup Proof</h6>

          <div className="myn-sup-trk-stack">
            <div className="myn-sup-field">
              <label className="myn-sup-field-label">Package Condition</label>
              <ResponsiveDropdown
                options={packageConditionDropdownOptions}
                value={packageCondition}
                disabled={isUpdating}
                onChange={(val) =>
                  setPackageCondition(val as ReturnPickupPackageCondition)
                }
              />
            </div>

            <div className="myn-sup-field">
              <label className="myn-sup-field-label">Pickup Location</label>
              <input
                className="myn-sup-input is-sm"
                value={pickupLocation}
                disabled={isUpdating}
                placeholder="Customer address / pickup location"
                onChange={(event) => setPickupLocation(event.target.value)}
              />
            </div>

            <div className="myn-sup-field">
              <div className="myn-sup-attach-header">
                <strong>Package Photo</strong>
                <span>(Optional)</span>
              </div>

              <label
                htmlFor={`pickupProofFile-${returnRequestId}`}
                className={`myn-sup-dropzone ${
                  isDraggingProof ? "is-dragging" : ""
                }`}
                onDragOver={(event) => {
                  event.preventDefault();
                  if (!isUpdating) {
                    setIsDraggingProof(true);
                  }
                }}
                onDragLeave={() => setIsDraggingProof(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setIsDraggingProof(false);
                  if (!isUpdating) {
                    void processProofFile(event.dataTransfer.files?.[0]);
                  }
                }}
              >
                <input
                  key={fileInputKey}
                  id={`pickupProofFile-${returnRequestId}`}
                  type="file"
                  className="myn-sup-dropzone-input"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  disabled={isUpdating}
                  onChange={(event) => void handleProofFileChange(event)}
                />
                <i className="bi bi-cloud-arrow-up myn-sup-dropzone-icon" />
                <p className="myn-sup-dropzone-title">
                  Drag &amp; drop image here or{" "}
                  <span className="myn-sup-dropzone-browse">Browse</span>
                </p>
                <p className="myn-sup-dropzone-meta">
                  1 image file • Max 3 MB (JPG, PNG, WEBP)
                </p>
              </label>
            </div>

            <div className="myn-sup-trk-check-grid">
              <label
                className="myn-sup-trk-check"
                htmlFor={`otpVerified-${returnRequestId}`}
              >
                <input
                  id={`otpVerified-${returnRequestId}`}
                  type="checkbox"
                  checked={otpVerified}
                  disabled={isUpdating}
                  onChange={(event) => setOtpVerified(event.target.checked)}
                />
                <span>OTP verified with customer</span>
              </label>

              <label
                className="myn-sup-trk-check"
                htmlFor={`signatureCaptured-${returnRequestId}`}
              >
                <input
                  id={`signatureCaptured-${returnRequestId}`}
                  type="checkbox"
                  checked={signatureCaptured}
                  disabled={isUpdating}
                  onChange={(event) =>
                    setSignatureCaptured(event.target.checked)
                  }
                />
                <span>Customer signature captured</span>
              </label>
            </div>

            <div className="myn-sup-field">
              <label className="myn-sup-field-label">Customer Remarks</label>
              <textarea
                className="myn-sup-textarea"
                rows={3}
                value={customerRemarks}
                disabled={isUpdating}
                placeholder="Customer remarks during pickup"
                onChange={(event) => setCustomerRemarks(event.target.value)}
              />
            </div>

            <div className="myn-sup-field">
              <label className="myn-sup-field-label">Agent Remarks</label>
              <textarea
                className="myn-sup-textarea"
                rows={3}
                value={agentRemarks}
                disabled={isUpdating}
                placeholder="Pickup agent remarks"
                onChange={(event) => setAgentRemarks(event.target.value)}
              />
            </div>

            {proofImageDataUrl ? (
              <div className="myn-sup-trk-proof-preview">
                <img
                  src={proofImageDataUrl}
                  alt="Selected pickup proof preview"
                />
                <span>{proofFileName}</span>
              </div>
            ) : null}

            <button
              type="button"
              className="myn-sup-btn is-sm is-primary is-full"
              disabled={isUpdating}
              onClick={() => void handleUploadPickupProof()}
            >
              <i className="bi bi-cloud-upload" />
              Upload Pickup Proof
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default ReturnPackageTrackingPanel;