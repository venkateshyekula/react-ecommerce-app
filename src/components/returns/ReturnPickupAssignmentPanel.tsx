import { useMemo, useState } from "react";
import ResponsiveCalendar from "../common/ResponsiveCalendar";
import ResponsiveDropdown from "../common/ResponsiveDropdown";
import type { ReturnRequest } from "../../types/returnRequest";
import type {
  ReturnPickupAttempt,
  ReturnPickupPartner,
} from "../../types/returnPickup";
import {
  canAssignPickupPartner,
  canMarkFailedAttempt,
  canMarkOutForPickup,
  canMarkPickedUp,
  canReschedulePickup,
  formatPickupLabel,
  getLatestPickupAttempt,
} from "../../utils/returnPickupUtils";
import { pickupSlotOptions } from "../../utils/returnWorkflowUtils";
import PickupAttemptHistory from "./PickupAttemptHistory";
import "../support/SupportLayout.css";

interface ReturnPickupAssignmentPanelProps {
  request: ReturnRequest;
  partners: ReturnPickupPartner[];
  attempts: ReturnPickupAttempt[];
  isUpdating?: boolean;
  onAssignPartner: ({
    request,
    partner,
    pickupDate,
    pickupSlot,
    remarks,
  }: {
    request: ReturnRequest;
    partner: ReturnPickupPartner;
    pickupDate: string;
    pickupSlot: string;
    remarks?: string;
  }) => Promise<void>;
  onMarkOutForPickup: ({
    request,
    attempt,
    remarks,
  }: {
    request: ReturnRequest;
    attempt: ReturnPickupAttempt;
    remarks?: string;
  }) => Promise<void>;
  onMarkPickedUp: ({
    request,
    attempt,
    partner,
    remarks,
  }: {
    request: ReturnRequest;
    attempt: ReturnPickupAttempt;
    partner?: ReturnPickupPartner | null;
    remarks?: string;
  }) => Promise<void>;
  onMarkFailedAttempt: ({
    request,
    attempt,
    failureReason,
  }: {
    request: ReturnRequest;
    attempt: ReturnPickupAttempt;
    failureReason: string;
  }) => Promise<void>;
  onReschedulePickup: ({
    request,
    previousAttempt,
    partner,
    pickupDate,
    pickupSlot,
    remarks,
  }: {
    request: ReturnRequest;
    previousAttempt?: ReturnPickupAttempt | null;
    partner: ReturnPickupPartner;
    pickupDate: string;
    pickupSlot: string;
    remarks?: string;
  }) => Promise<void>;
}

// Flat Myntra pill mapping for partner availability/status strings.
const getPartnerStatusPillClass = (status?: string): string => {
  switch ((status ?? "").toUpperCase()) {
    case "AVAILABLE":
    case "ACTIVE":
      return "is-success";
    case "BUSY":
    case "CAPACITY_FULL":
      return "is-warning";
    case "INACTIVE":
    case "OFFLINE":
      return "is-danger";
    default:
      return "is-neutral";
  }
};

const ReturnPickupAssignmentPanel = ({
  request,
  partners,
  attempts,
  isUpdating = false,
  onAssignPartner,
  onMarkOutForPickup,
  onMarkPickedUp,
  onMarkFailedAttempt,
  onReschedulePickup,
}: ReturnPickupAssignmentPanelProps) => {
  const [selectedPartnerId, setSelectedPartnerId] = useState<string>(
    request.pickupPartnerId ?? "",
  );
  const [pickupDate, setPickupDate] = useState<string>(
    request.pickupDate?.slice(0, 10) ?? "",
  );
  const [pickupSlot, setPickupSlot] = useState<string>(
    request.pickupSlot ?? pickupSlotOptions[0],
  );
  const [remarks, setRemarks] = useState<string>("");
  const [failureReason, setFailureReason] = useState<string>("");

  const minSelectableDate = useMemo(() => {
    return new Date().toISOString().slice(0, 10);
  }, []);

  const latestAttempt = useMemo(() => {
    return getLatestPickupAttempt(attempts);
  }, [attempts]);

  const selectedPartner = useMemo(() => {
    return (
      partners.find((partner) => partner.partnerId === selectedPartnerId) ??
      null
    );
  }, [partners, selectedPartnerId]);

  const currentPartner = useMemo(() => {
    return (
      partners.find(
        (partner) => partner.partnerId === request.pickupPartnerId,
      ) ?? selectedPartner
    );
  }, [partners, request.pickupPartnerId, selectedPartner]);

  const partnerDropdownOptions = useMemo(
    () => [
      { value: "", label: "Select partner" },
      ...partners.map((partner) => ({
        value: partner.partnerId,
        label: [
          partner.name,
          partner.city,
          `${partner.activePickupCount}/${partner.maxDailyCapacity}`,
        ]
          .filter(Boolean)
          .join(" · "),
      })),
    ],
    [partners],
  );

  const slotDropdownOptions = useMemo(
    () =>
      pickupSlotOptions.map((slot) => ({
        value: slot,
        label: slot,
      })),
    [],
  );

  const canAssign =
    selectedPartner !== null &&
    canAssignPickupPartner({ partner: selectedPartner }) &&
    pickupDate.trim().length > 0 &&
    (request.status === "APPROVED" ||
      request.pickupStatus === "NOT_SCHEDULED" ||
      request.pickupStatus === "FAILED_ATTEMPT");

  return (
    <div className="myn-sup-ret-panel">
      {/* Header with pickup status pill */}
      <div className="myn-sup-ret-panel-head">
        <div>
          <h6 className="myn-sup-ret-panel-title">Pickup Partner Simulation</h6>
          <p className="myn-sup-ret-panel-sub">
            Assign partner, mark out for pickup, record pickup success, failed
            attempt, or reschedule.
          </p>
        </div>

        <span className="myn-sup-pill is-neutral">
          {formatPickupLabel(request.pickupStatus ?? "NOT_SCHEDULED")}
        </span>
      </div>

      {request.pickupPartnerName && request.pickupStatus !== "NOT_SCHEDULED" ? (
        <div className="myn-sup-alert is-info" style={{ marginBottom: 12 }}>
          Assigned Partner: <strong>{request.pickupPartnerName}</strong>
          {request.pickupPartnerPhone ? (
            <>
              {" "}
              · Phone: <strong>{request.pickupPartnerPhone}</strong>
            </>
          ) : null}
        </div>
      ) : null}

      {/* Partner, date, slot, and remarks controls */}
      <div className="myn-sup-pickup-grid">
        <div className="myn-sup-field">
          <label className="myn-sup-field-label">Pickup Partner</label>
          <ResponsiveDropdown
            options={partnerDropdownOptions}
            value={selectedPartnerId}
            disabled={isUpdating}
            onChange={setSelectedPartnerId}
          />
        </div>

        <div className="myn-sup-field">
          <label className="myn-sup-field-label">Pickup Date</label>
          <ResponsiveCalendar
            value={pickupDate}
            minDate={minSelectableDate}
            disabled={isUpdating}
            onChange={setPickupDate}
          />
        </div>

        <div className="myn-sup-field">
          <label className="myn-sup-field-label">Pickup Slot</label>
          <ResponsiveDropdown
            options={slotDropdownOptions}
            value={pickupSlot}
            disabled={isUpdating}
            onChange={setPickupSlot}
          />
        </div>

        <div className="myn-sup-field myn-sup-pickup-full">
          <label className="myn-sup-field-label">Remarks</label>
          <input
            className="myn-sup-input is-sm"
            placeholder="Pickup assignment or reschedule note"
            value={remarks}
            disabled={isUpdating}
            onChange={(event) => setRemarks(event.target.value)}
          />
        </div>
      </div>

      {/* Selected partner preview card */}
      {selectedPartner ? (
        <div className="myn-sup-pickup-preview">
          <div>
            <strong>{selectedPartner.name}</strong>
            <p>
              {[selectedPartner.phone, selectedPartner.city]
                .filter(Boolean)
                .join(" · ") || "No contact info"}
            </p>
          </div>

          <span
            className={`myn-sup-pill ${getPartnerStatusPillClass(
              selectedPartner.status,
            )}`}
          >
            {selectedPartner.status
              ? formatPickupLabel(selectedPartner.status)
              : "Active"}
          </span>
        </div>
      ) : null}

      {/* Lifecycle action buttons */}
      <div className="myn-sup-pickup-actions">
        <button
          type="button"
          className="myn-sup-btn is-sm is-outline"
          disabled={isUpdating || !canAssign || !selectedPartner}
          onClick={() => {
            if (!selectedPartner) {
              return;
            }

            void onAssignPartner({
              request,
              partner: selectedPartner,
              pickupDate: new Date(pickupDate).toISOString(),
              pickupSlot,
              remarks: remarks.trim() || undefined,
            });
          }}
        >
          Assign Partner
        </button>

        <button
          type="button"
          className="myn-sup-btn is-sm is-primary"
          disabled={
            isUpdating || !latestAttempt || !canMarkOutForPickup(latestAttempt)
          }
          onClick={() => {
            if (!latestAttempt) {
              return;
            }

            void onMarkOutForPickup({
              request,
              attempt: latestAttempt,
              remarks: remarks.trim() || undefined,
            });
          }}
        >
          Mark Out For Pickup
        </button>

        <button
          type="button"
          className="myn-sup-btn is-sm is-success"
          disabled={
            isUpdating || !latestAttempt || !canMarkPickedUp(latestAttempt)
          }
          onClick={() => {
            if (!latestAttempt) {
              return;
            }

            void onMarkPickedUp({
              request,
              attempt: latestAttempt,
              partner: currentPartner,
              remarks: remarks.trim() || undefined,
            });
          }}
        >
          Mark Picked Up
        </button>

        <button
          type="button"
          className="myn-sup-btn is-sm is-outline"
          disabled={
            isUpdating ||
            !latestAttempt ||
            !canReschedulePickup(latestAttempt) ||
            !selectedPartner ||
            !pickupDate
          }
          onClick={() => {
            if (!selectedPartner) {
              return;
            }

            void onReschedulePickup({
              request,
              previousAttempt: latestAttempt,
              partner: selectedPartner,
              pickupDate: new Date(pickupDate).toISOString(),
              pickupSlot,
              remarks: remarks.trim() || undefined,
            });
          }}
        >
          Reschedule Pickup
        </button>
      </div>

      {/* Failed attempt section */}
      <div className="myn-sup-pickup-fail">
        <label className="myn-sup-field-label">Failed Attempt Reason</label>
        <div className="myn-sup-pickup-fail-row">
          <input
            className="myn-sup-input is-sm"
            placeholder="Customer unavailable, address issue, package not ready..."
            value={failureReason}
            disabled={isUpdating}
            onChange={(event) => setFailureReason(event.target.value)}
          />

          <button
            type="button"
            className="myn-sup-btn is-sm is-danger-outline"
            disabled={
              isUpdating ||
              !latestAttempt ||
              !canMarkFailedAttempt(latestAttempt) ||
              failureReason.trim().length === 0
            }
            onClick={() => {
              if (!latestAttempt) {
                return;
              }

              void onMarkFailedAttempt({
                request,
                attempt: latestAttempt,
                failureReason: failureReason.trim(),
              });
            }}
          >
            Mark Failed
          </button>
        </div>
      </div>

      <PickupAttemptHistory attempts={attempts} />
    </div>
  );
};

export default ReturnPickupAssignmentPanel;