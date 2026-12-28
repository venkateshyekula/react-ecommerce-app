import { useEffect, useMemo, useState } from "react";
import ResponsiveDropdown from "../common/ResponsiveDropdown";
import SupportTeamAssignmentPicker from "./SupportTeamAssignmentPicker";
import SupportEscalationEvidencePanel from "./SupportEscalationEvidencePanel";
import SupportEscalationResolutionGuide from "./SupportEscalationResolutionGuide";
import type { CustomerSupportTicket } from "../../types/customerSupport";
import type { CouponRedemption } from "../../types/couponRedemption";
import type { Order } from "../../types/order";
import type { PaymentTransaction } from "../../types/payment";
import type { RefundRequest } from "../../types/refund";
import type { RewardTransaction } from "../../types/rewards";
import type { WalletTransaction } from "../../types/wallet";
import type {
  CreateSupportEscalationPayload,
  SupportEscalation,
  SupportEscalationPriority,
  SupportEscalationStatus,
  SupportEscalationTeam
} from "../../types/supportEscalation";
import type { SupportTeamMember } from "../../types/supportTeam";
import {
  buildDefaultEscalationReason,
  formatEscalationLabel,
  hasActiveEscalation,
  isActiveEscalation,
  mapTicketPriorityToEscalationPriority,
  supportEscalationPriorityOptions,
  supportEscalationStatusOptions,
  supportEscalationTeamOptions
} from "../../utils/supportEscalationUtils";
import { getSupportTeamTextGuidance } from "../../utils/supportTicketAccessUtils";
import "./SupportLayout.css";

interface SupportEscalationPanelProps {
  ticket: CustomerSupportTicket;
  escalations: SupportEscalation[];
  suggestedTeam: SupportEscalationTeam;
  recommendedAction?: string;
  currentUser: {
    id: string;
    name: string;
  } | null;
  relatedOrder?: Order | null;
  paymentTransactions?: PaymentTransaction[];
  walletTransactions?: WalletTransaction[];
  rewardTransactions?: RewardTransaction[];
  couponRedemptions?: CouponRedemption[];
  refundRequests?: RefundRequest[];
  isEvidenceLoading?: boolean;
  isTeamMemberView?: boolean;
  isLoading?: boolean;
  isSaving?: boolean;
  onCreateEscalation: (payload: CreateSupportEscalationPayload) => Promise<void>;
  onUpdateEscalationStatus: ({
    escalation,
    status,
    resolutionNote
  }: {
    escalation: SupportEscalation;
    status: SupportEscalationStatus;
    resolutionNote?: string;
  }) => Promise<void>;
  onAssignEscalationToMember: ({
    escalation,
    member
  }: {
    escalation: SupportEscalation;
    member: SupportTeamMember;
  }) => Promise<void>;
}

// Strict union mapping for escalation status pills matching src/types/supportEscalation.ts
const getEscalationStatusPillClass = (
  status: SupportEscalationStatus
): string => {
  switch (status) {
    case "RESOLVED":
      return "is-success";
    case "CANCELLED":
      return "is-neutral";
    case "WAITING_FOR_EXTERNAL_TEAM":
      return "is-warning";
    case "IN_PROGRESS":
    case "ASSIGNED":
      return "is-info";
    case "OPEN":
    default:
      return "is-danger";
  }
};

// Strict union mapping for escalation priority pills matching src/types/supportEscalation.ts
const getEscalationPriorityPillClass = (
  priority: SupportEscalationPriority
): string => {
  switch (priority) {
    case "URGENT":
    case "HIGH":
      return "is-danger";
    case "MEDIUM":
      return "is-warning";
    case "LOW":
    default:
      return "is-neutral";
  }
};

const SupportEscalationPanel = ({
  ticket,
  escalations,
  suggestedTeam,
  recommendedAction,
  currentUser,
  relatedOrder,
  paymentTransactions = [],
  walletTransactions = [],
  rewardTransactions = [],
  couponRedemptions = [],
  refundRequests = [],
  isEvidenceLoading = false,
  isTeamMemberView = false,
  isLoading = false,
  isSaving = false,
  onCreateEscalation,
  onUpdateEscalationStatus,
  onAssignEscalationToMember
}: SupportEscalationPanelProps) => {
  const [team, setTeam] = useState<SupportEscalationTeam>(suggestedTeam);
  const [priority, setPriority] = useState<SupportEscalationPriority>(
    mapTicketPriorityToEscalationPriority(ticket)
  );
  const [reason, setReason] = useState<string>(
    buildDefaultEscalationReason({ ticket, recommendedAction })
  );

  // Local staged edits keyed by escalation ID so dropdown/note changes only persist on Save Status click.
  const [localStatusById, setLocalStatusById] = useState<
    Record<string, SupportEscalationStatus>
  >({});
  const [resolutionNoteById, setResolutionNoteById] = useState<
    Record<string, string>
  >({});

  const { id: ticketId, priority: ticketPriority } = ticket;

  // Reset form defaults when switching to a different ticket or when recommended team/action changes.
  useEffect(() => {
    setTeam(suggestedTeam);
    setPriority(mapTicketPriorityToEscalationPriority(ticket));
    setReason(buildDefaultEscalationReason({ ticket, recommendedAction }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticketId, ticketPriority, suggestedTeam, recommendedAction]);

  const activeEscalationExists = useMemo(() => {
    return hasActiveEscalation(escalations);
  }, [escalations]);

  // Normalized options arrays for ResponsiveDropdown components.
  const statusDropdownOptions = useMemo(
    () =>
      supportEscalationStatusOptions.map((option) => ({
        value: option.value,
        label: option.label
      })),
    []
  );

  const teamDropdownOptions = useMemo(
    () =>
      supportEscalationTeamOptions.map((option) => ({
        value: option.value,
        label: option.label
      })),
    []
  );

  const priorityDropdownOptions = useMemo(
    () =>
      supportEscalationPriorityOptions.map((option) => ({
        value: option.value,
        label: option.label
      })),
    []
  );

  const getResolutionPlaceholder = (teamCode: SupportEscalationTeam): string => {
    return getSupportTeamTextGuidance(teamCode).resolutionNotePlaceholder;
  };

  // Submits a new escalation routed to the selected team and priority.
  const handleCreateEscalation = async (): Promise<void> => {
    if (!currentUser || !reason.trim()) return;

    await onCreateEscalation({
      ticketDbId: ticket.id,
      ticketNumber: ticket.ticketId,
      orderId: ticket.orderId,
      userId: ticket.userId,
      userName: ticket.userName,
      team,
      priority,
      reason: reason.trim(),
      createdByUserId: currentUser.id,
      createdByName: currentUser.name
    });
  };

  return (
    <div className="myn-sup-esc-panel">
      {/* Section header with active escalation badge */}
      <div className="myn-sup-esc-panel-head">
        <div>
          <h6 className="myn-sup-esc-panel-title">Escalation Workflow</h6>
          <p className="myn-sup-esc-panel-sub">
            Route unresolved issues to the correct internal team.
          </p>
        </div>

        {activeEscalationExists ? (
          <span className="myn-sup-pill is-danger">Active Escalation</span>
        ) : (
          <span className="myn-sup-pill is-neutral">No Active Escalation</span>
        )}
      </div>

      {isLoading ? (
        <div className="myn-sup-loading-inline">
          <span className="myn-sup-spinner" />
          <span>Loading escalation details...</span>
        </div>
      ) : (
        <>
          {/* Existing escalation cards */}
          {escalations.length > 0 ? (
            <div className="myn-sup-esc-list">
              {escalations.map((escalation) => {
                const resolutionNote = resolutionNoteById[escalation.id] ?? "";
                const currentStatus =
                  localStatusById[escalation.id] ?? escalation.status;

                return (
                  <div className="myn-sup-esc-item" key={escalation.id}>
                    <div className="myn-sup-esc-item-head">
                      <div>
                        <strong className="myn-sup-esc-item-id">
                          {escalation.escalationId}
                        </strong>
                        <p className="myn-sup-esc-item-meta">
                          {formatEscalationLabel(escalation.team)} ·{" "}
                          {new Date(escalation.createdAt).toLocaleString("en-IN")}
                        </p>
                      </div>

                      <div className="myn-sup-esc-item-badges">
                        <span
                          className={`myn-sup-pill ${getEscalationStatusPillClass(
                            escalation.status
                          )}`}
                        >
                          {formatEscalationLabel(escalation.status)}
                        </span>

                        <span
                          className={`myn-sup-pill ${getEscalationPriorityPillClass(
                            escalation.priority
                          )}`}
                        >
                          {formatEscalationLabel(escalation.priority)}
                        </span>
                      </div>
                    </div>

                    <p className="myn-sup-esc-item-reason">{escalation.reason}</p>

                    {/* Linked evidence snapshot (order, payment, wallet, rewards, coupons, refunds) */}
                    <SupportEscalationEvidencePanel
                      escalation={escalation}
                      ticket={ticket}
                      relatedOrder={relatedOrder}
                      paymentTransactions={paymentTransactions}
                      walletTransactions={walletTransactions}
                      rewardTransactions={rewardTransactions}
                      couponRedemptions={couponRedemptions}
                      refundRequests={refundRequests}
                      isLoading={isEvidenceLoading}
                    />

                    {/* Team-specific checklist and resolution guidance */}
                    <SupportEscalationResolutionGuide team={escalation.team} />

                    {escalation.assignedToName ? (
                      <p className="myn-sup-esc-assigned">
                        Assigned To: <strong>{escalation.assignedToName}</strong>
                      </p>
                    ) : null}

                    {escalation.resolutionNote ? (
                      <div className="myn-sup-alert is-success">
                        <strong>Resolution:</strong> {escalation.resolutionNote}
                      </div>
                    ) : null}

                    {/* Active escalation controls: team assignment + staged status update */}
                    {isActiveEscalation(escalation) ? (
                      <>
                        {isTeamMemberView ? (
                          <div className="myn-sup-alert is-info" style={{ marginTop: 10 }}>
                            <strong>Team member workspace:</strong> Update
                            escalation status and add resolution notes. Main ticket
                            status and final customer-facing replies are managed by
                            Support Agents.
                          </div>
                        ) : null}

                        <div className="myn-sup-esc-picker-wrap">
                          <SupportTeamAssignmentPicker
                            teamCode={escalation.team}
                            selectedUserId={escalation.assignedToUserId}
                            disabled={isSaving}
                            onSelectMember={(member) => {
                              if (!member) return;
                              void onAssignEscalationToMember({
                                escalation,
                                member
                              });
                            }}
                          />
                        </div>

                        <div className="myn-sup-esc-update-grid">
                          <div className="myn-sup-field">
                            <label className="myn-sup-field-label">
                              Update Status
                            </label>
                            <ResponsiveDropdown
                              options={statusDropdownOptions}
                              value={currentStatus}
                              disabled={isSaving}
                              onChange={(val) =>
                                setLocalStatusById((prev) => ({
                                  ...prev,
                                  [escalation.id]: val as SupportEscalationStatus
                                }))
                              }
                            />
                          </div>

                          <div className="myn-sup-field">
                            <label className="myn-sup-field-label">
                              Resolution Note
                            </label>
                            <input
                              className="myn-sup-input is-sm"
                              placeholder={getResolutionPlaceholder(
                                escalation.team
                              )}
                              value={resolutionNote}
                              disabled={isSaving}
                              onChange={(event) =>
                                setResolutionNoteById((previousValues) => ({
                                  ...previousValues,
                                  [escalation.id]: event.target.value
                                }))
                              }
                            />
                          </div>

                          <button
                            type="button"
                            className="myn-sup-btn is-sm is-primary is-full"
                            disabled={
                              isSaving ||
                              (currentStatus === "RESOLVED" &&
                                !resolutionNote.trim())
                            }
                            onClick={() =>
                              void onUpdateEscalationStatus({
                                escalation,
                                status: currentStatus,
                                resolutionNote: resolutionNote.trim()
                              })
                            }
                          >
                            Save Status
                          </button>
                        </div>
                      </>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ) : null}

          {/* Create Escalation form (shown only when no active escalation exists) */}
          {!activeEscalationExists ? (
            <div className="myn-sup-esc-create-box">
              <h6
                className="myn-sup-esc-panel-title"
                style={{ marginBottom: 12 }}
              >
                Create Escalation
              </h6>

              <div className="myn-sup-esc-create-grid">
                <div className="myn-sup-field">
                  <label className="myn-sup-field-label">Team</label>
                  <ResponsiveDropdown
                    options={teamDropdownOptions}
                    value={team}
                    disabled={isSaving}
                    onChange={(val) => setTeam(val as SupportEscalationTeam)}
                  />
                </div>

                <div className="myn-sup-field">
                  <label className="myn-sup-field-label">Priority</label>
                  <ResponsiveDropdown
                    options={priorityDropdownOptions}
                    value={priority}
                    disabled={isSaving}
                    onChange={(val) =>
                      setPriority(val as SupportEscalationPriority)
                    }
                  />
                </div>

                <div className="myn-sup-field myn-sup-esc-create-full">
                  <label className="myn-sup-field-label">Reason</label>
                  <textarea
                    className="myn-sup-textarea"
                    rows={3}
                    disabled={isSaving}
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                  />
                </div>
              </div>

              <button
                type="button"
                className="myn-sup-btn is-danger-outline is-full"
                disabled={!reason.trim() || isSaving || !currentUser}
                onClick={() => void handleCreateEscalation()}
              >
                {isSaving ? (
                  <>
                    <span className="myn-sup-spinner" />
                    Creating Escalation...
                  </>
                ) : (
                  <>
                    <i className="bi bi-exclamation-triangle" />
                    Create Escalation
                  </>
                )}
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
};

export default SupportEscalationPanel;