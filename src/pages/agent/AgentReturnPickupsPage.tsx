import { useCallback, useEffect, useMemo, useState } from "react";
import AgentReturnPickupCard from "../../components/agent/AgentReturnPickupCard";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import ReturnPackageTrackingPanel from "../../components/returns/ReturnPackageTrackingPanel";
import { useAuth } from "../../context/useAuth";
import { useToast } from "../../context/useToast";
import { returnPickupService } from "../../services/returnPickupService";
import { returnRequestService } from "../../services/returnRequestService";
import type { ReturnRequest } from "../../types/returnRequest";
import type {
  ReturnPickupAttempt,
  ReturnPickupPartner,
} from "../../types/returnPickup";
import "../../components/agent/AgentLayout.css";

interface AgentUserShape {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  partnerId?: string;
  pickupPartnerId?: string;
  partnerName?: string;
  phone?: string;
  mobile?: string;
}

type AgentPickupFilter =
  | "ALL"
  | "SCHEDULED"
  | "OUT_FOR_PICKUP"
  | "PICKED_UP"
  | "FAILED_ATTEMPT"
  | "RESCHEDULED"
  | "CANCELLED";

interface AgentPickupRecord {
  attempt: ReturnPickupAttempt;
  request: ReturnRequest;
}

const pickupFilterOptions = [
  { value: "ALL", label: "All" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "OUT_FOR_PICKUP", label: "Out For Pickup" },
  { value: "PICKED_UP", label: "Picked Up" },
  { value: "FAILED_ATTEMPT", label: "Failed Attempt" },
  { value: "RESCHEDULED", label: "Rescheduled" },
  { value: "CANCELLED", label: "Cancelled" },
];

const getCurrentPickupPartnerId = (
  currentUser: AgentUserShape | null
): string => {
  return currentUser?.pickupPartnerId ?? currentUser?.partnerId ?? "";
};

const AgentReturnPickupsPage = () => {
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const agentUser = currentUser as AgentUserShape | null;
  const mappedPartnerId = getCurrentPickupPartnerId(agentUser);

  const [records, setRecords] = useState<AgentPickupRecord[]>([]);
  const [partner, setPartner] = useState<ReturnPickupPartner | null>(null);
  const [resolvedPartnerId, setResolvedPartnerId] = useState<string>("");
  const [isPartnerLookupCompleted, setIsPartnerLookupCompleted] =
    useState<boolean>(false);

  const [selectedAttemptId, setSelectedAttemptId] = useState<string>("");
  const [failureReasonByAttemptId, setFailureReasonByAttemptId] = useState<
    Record<string, string>
  >({});

  const [filter, setFilter] = useState<AgentPickupFilter>("ALL");
  const [searchText, setSearchText] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [updatingAttemptId, setUpdatingAttemptId] = useState<string>("");

  const loadAssignedPickups = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      setIsPartnerLookupCompleted(false);

      const currentPartner = await returnPickupService.getPickupPartnerByUser({
        partnerId: mappedPartnerId,
        email: agentUser?.email,
        phone: agentUser?.phone ?? agentUser?.mobile,
        name: agentUser?.name,
      });

      const finalPartnerId = currentPartner?.partnerId ?? mappedPartnerId;

      setPartner(currentPartner);
      setResolvedPartnerId(finalPartnerId);

      if (!finalPartnerId) {
        setRecords([]);
        setSelectedAttemptId("");
        return;
      }

      const [attempts, allReturns] = await Promise.all([
        returnPickupService.getAttemptsByPartnerId(finalPartnerId),
        returnRequestService.getReturnRequests(),
      ]);

      const mappedRecords = attempts
        .map((attempt) => {
          const matchingRequest = allReturns.find(
            (request) =>
              request.returnRequestId === attempt.returnRequestId ||
              request.requestId === attempt.requestId
          );

          if (!matchingRequest) {
            return null;
          }

          return {
            attempt,
            request: matchingRequest,
          };
        })
        .filter((record): record is AgentPickupRecord => Boolean(record));

      setRecords(mappedRecords);

      setSelectedAttemptId((previousSelectedAttemptId) => {
        if (
          previousSelectedAttemptId &&
          mappedRecords.some(
            (record) => record.attempt.id === previousSelectedAttemptId
          )
        ) {
          return previousSelectedAttemptId;
        }

        return mappedRecords[0]?.attempt.id ?? "";
      });
    } catch {
      showToast(
        "Assigned pickups load failed",
        "Unable to load assigned return pickup tasks.",
        "danger"
      );

      setRecords([]);
      setPartner(null);
      setResolvedPartnerId("");
      setSelectedAttemptId("");
    } finally {
      setIsPartnerLookupCompleted(true);
      setIsLoading(false);
    }
  }, [
    agentUser?.email,
    agentUser?.mobile,
    agentUser?.name,
    agentUser?.phone,
    mappedPartnerId,
    showToast,
  ]);

  useEffect(() => {
    void loadAssignedPickups();
  }, [loadAssignedPickups]);

  const summary = useMemo(() => {
    return {
      total: records.length,
      scheduled: records.filter(
        (record) => record.attempt.status === "SCHEDULED"
      ).length,
      outForPickup: records.filter(
        (record) => record.attempt.status === "OUT_FOR_PICKUP"
      ).length,
      pickedUp: records.filter(
        (record) => record.attempt.status === "PICKED_UP"
      ).length,
      failed: records.filter(
        (record) => record.attempt.status === "FAILED_ATTEMPT"
      ).length,
    };
  }, [records]);

  const filteredRecords = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();

    return records.filter((record) => {
      if (filter !== "ALL" && record.attempt.status !== filter) {
        return false;
      }

      if (!normalizedSearch) {
        return true;
      }

      const searchableText = [
        record.attempt.attemptId,
        record.attempt.returnRequestId,
        record.attempt.orderId,
        record.request.userName ?? "",
        record.request.pickupAddress ?? "",
        record.request.returnReason ?? record.request.reason,
        record.attempt.status,
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedSearch);
    });
  }, [records, filter, searchText]);

  const selectedRecord = useMemo(() => {
    if (filteredRecords.length === 0) {
      return null;
    }

    if (!selectedAttemptId) {
      return filteredRecords[0];
    }

    return (
      filteredRecords.find(
        (record) => record.attempt.id === selectedAttemptId
      ) ?? filteredRecords[0]
    );
  }, [filteredRecords, selectedAttemptId]);

  useEffect(() => {
    if (filteredRecords.length === 0) {
      setSelectedAttemptId("");
      return;
    }

    const selectedStillExists = filteredRecords.some(
      (record) => record.attempt.id === selectedAttemptId
    );

    if (!selectedAttemptId || !selectedStillExists) {
      setSelectedAttemptId(filteredRecords[0].attempt.id);
    }
  }, [filteredRecords, selectedAttemptId]);

  const isFilterActive = useMemo(() => {
    return Boolean(searchText.trim()) || filter !== "ALL";
  }, [searchText, filter]);

  const updateAttemptInState = (
    updatedAttempt: ReturnPickupAttempt,
    updatedRequest: ReturnRequest
  ): void => {
    setRecords((previousRecords) =>
      previousRecords.map((record) =>
        record.attempt.id === updatedAttempt.id
          ? {
              attempt: updatedAttempt,
              request: updatedRequest,
            }
          : record
      )
    );

    setSelectedAttemptId(updatedAttempt.id);
  };

  const handleSelectRecord = (record: AgentPickupRecord): void => {
    setSelectedAttemptId(record.attempt.id);

    const sidePanelElement = document.querySelector(".agent-proof-side-panel");

    if (sidePanelElement) {
      sidePanelElement.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const handleMarkOutForPickup = async (
    request: ReturnRequest,
    attempt: ReturnPickupAttempt
  ): Promise<void> => {
    try {
      setUpdatingAttemptId(attempt.id);

      const result = await returnPickupService.markOutForPickup({
        request,
        attempt,
        remarks: "Pickup agent is out for pickup.",
      });

      updateAttemptInState(result.attempt, result.request);
      showToast("Pickup updated", "Marked as out for pickup.", "success");
    } catch {
      showToast("Update failed", "Unable to mark out for pickup.", "danger");
    } finally {
      setUpdatingAttemptId("");
    }
  };

  const handleMarkPickedUp = async (
    request: ReturnRequest,
    attempt: ReturnPickupAttempt,
    currentPartner?: ReturnPickupPartner | null
  ): Promise<void> => {
    try {
      setUpdatingAttemptId(attempt.id);

      const result = await returnPickupService.markPickedUp({
        request,
        attempt,
        partner: currentPartner,
        remarks: "Return package picked up by pickup agent.",
      });

      updateAttemptInState(result.attempt, result.request);
      showToast(
        "Pickup completed",
        "Return package marked picked up.",
        "success"
      );
    } catch {
      showToast("Update failed", "Unable to mark picked up.", "danger");
    } finally {
      setUpdatingAttemptId("");
    }
  };

  const handleMarkFailedAttempt = async (
    request: ReturnRequest,
    attempt: ReturnPickupAttempt,
    failureReason: string
  ): Promise<void> => {
    try {
      setUpdatingAttemptId(attempt.id);

      const result = await returnPickupService.markFailedAttempt({
        request,
        attempt,
        failureReason,
      });

      updateAttemptInState(result.attempt, result.request);
      showToast(
        "Pickup failed",
        "Failed attempt has been recorded.",
        "warning"
      );
    } catch {
      showToast("Update failed", "Unable to record failed attempt.", "danger");
    } finally {
      setUpdatingAttemptId("");
    }
  };

  const handleFailureReasonChange = (
    attemptDbId: string,
    value: string
  ): void => {
    setFailureReasonByAttemptId((previousValues) => ({
      ...previousValues,
      [attemptDbId]: value,
    }));
  };

  if (isLoading) {
    return (
      <main className="myn-agent-panel" style={{ padding: "48px 16px" }}>
        <Loader message="Loading assigned return pickups..." />
      </main>
    );
  }

  if (!isLoading && isPartnerLookupCompleted && !resolvedPartnerId) {
    return (
      <main>
        <div className="myn-agent-notice is-warning" role="alert">
          Your user account is not mapped to a pickup partner ID.
        </div>
      </main>
    );
  }

  return (
    <main>
      <div className="myn-agent-page-head">
        <div>
          <h1 className="myn-agent-page-title">Assigned Return Pickups</h1>
          <p className="myn-agent-page-sub">
            View and update return pickup tasks assigned to{" "}
            <strong style={{ color: "#282c3f" }}>
              {partner?.name ?? resolvedPartnerId ?? mappedPartnerId}
            </strong>
            .
          </p>
        </div>

        <button
          type="button"
          className="myn-agent-btn myn-agent-btn-outline"
          onClick={() => void loadAssignedPickups()}
        >
          <i className="bi bi-arrow-clockwise" />
          Refresh
        </button>
      </div>

      <div className="myn-agent-kpi-5-grid">
        <div className="myn-agent-kpi">
          <span className="myn-agent-kpi-label">Total</span>
          <strong className="myn-agent-kpi-value">{summary.total}</strong>
        </div>

        <div className="myn-agent-kpi">
          <span className="myn-agent-kpi-label">Scheduled</span>
          <strong className="myn-agent-kpi-value">{summary.scheduled}</strong>
        </div>

        <div className="myn-agent-kpi">
          <span className="myn-agent-kpi-label">Out For Pickup</span>
          <strong className="myn-agent-kpi-value" style={{ color: "#b77900" }}>
            {summary.outForPickup}
          </strong>
        </div>

        <div className="myn-agent-kpi">
          <span className="myn-agent-kpi-label">Picked Up</span>
          <strong className="myn-agent-kpi-value" style={{ color: "#03a685" }}>
            {summary.pickedUp}
          </strong>
        </div>

        <div className="myn-agent-kpi">
          <span className="myn-agent-kpi-label">Failed</span>
          <strong className="myn-agent-kpi-value" style={{ color: "#ff3f6c" }}>
            {summary.failed}
          </strong>
        </div>
      </div>

      <div className="myn-agent-toolbar">
        <div>
          <label className="myn-agent-label">Search</label>
          <input
            className="myn-agent-input"
            placeholder="Search return, order, customer, address..."
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
        </div>

        <div>
          <label className="myn-agent-label">Status</label>
          <ResponsiveDropdown
            value={filter}
            options={pickupFilterOptions}
            onChange={(value) => setFilter(value as AgentPickupFilter)}
          />
        </div>

        <button
          type="button"
          className="myn-agent-btn myn-agent-btn-outline"
          disabled={!isFilterActive}
          onClick={() => {
            setSearchText("");
            setFilter("ALL");
          }}
        >
          Clear Filters
        </button>
      </div>

      {filteredRecords.length === 0 ? (
        <div className="myn-agent-panel" style={{ padding: "32px 16px" }}>
          <EmptyState
            title="No assigned return pickups"
            message="No return pickup tasks match the selected filters."
            iconClassName="bi bi-truck"
          />
        </div>
      ) : (
        <div className="myn-agent-split">
          <div className="myn-agent-task-list">
            {filteredRecords.map((record) => {
              const isSelected =
                selectedRecord?.attempt.id === record.attempt.id;

              return (
                <AgentReturnPickupCard
                  key={record.attempt.id}
                  request={record.request}
                  attempt={record.attempt}
                  partner={partner}
                  isSelected={isSelected}
                  isUpdating={updatingAttemptId === record.attempt.id}
                  failureReason={
                    failureReasonByAttemptId[record.attempt.id] ?? ""
                  }
                  onFailureReasonChange={handleFailureReasonChange}
                  onMarkOutForPickup={handleMarkOutForPickup}
                  onMarkPickedUp={handleMarkPickedUp}
                  onMarkFailedAttempt={handleMarkFailedAttempt}
                  onSelectForProof={() => handleSelectRecord(record)}
                />
              );
            })}
          </div>

          <div className="agent-proof-side-panel">
            {selectedRecord ? (
              <ReturnPackageTrackingPanel
                key={
                  selectedRecord.request.id ??
                  selectedRecord.request.returnRequestId
                }
                request={{
                  id: selectedRecord.request.id,
                  requestId: selectedRecord.request.requestId,
                  returnRequestId: selectedRecord.request.returnRequestId,
                  orderId: selectedRecord.request.orderId,
                  pickupPartnerId: selectedRecord.request.pickupPartnerId,
                  pickupPartnerName: selectedRecord.request.pickupPartnerName,
                }}
                currentUser={
                  currentUser
                    ? {
                        id: currentUser.id,
                        name: currentUser.name,
                      }
                    : null
                }
                canUpdateTracking={false}
                canUploadProof
                canVerifyProof={false}
              />
            ) : (
              <div
                className="myn-agent-panel"
                style={{ padding: 20, color: "#7e818c", fontSize: 13.5 }}
              >
                Select a pickup task to upload or view pickup proof.
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
};

export default AgentReturnPickupsPage;