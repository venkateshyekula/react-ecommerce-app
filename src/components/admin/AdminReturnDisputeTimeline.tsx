import type {
  SellerReturnDispute,
  SellerReturnDisputeActivity,
} from "../../types/sellerReturnDispute";
import "../../styles/adminPortal.css";

export type DisputeSubEvent = {
  id: string;
  label: string;
  description?: string;
  createdAt?: string;
};

export type ExtendedDisputeActivity = SellerReturnDisputeActivity & {
  subEvents?: DisputeSubEvent[];
};

type AdminReturnDisputeTimelineProps = {
  dispute: SellerReturnDispute;
};

const buildFallbackActivities = (
  dispute: SellerReturnDispute
): ExtendedDisputeActivity[] => {
  const activities: ExtendedDisputeActivity[] = [
    {
      id: `created-${dispute.id}`,
      label: "Dispute Created",
      description: `${dispute.sellerName || "Seller"} created dispute ${dispute.disputeId}.`,
      createdAt: dispute.createdAt,
      createdByRole: "SELLER",
      createdByName: dispute.sellerName,
    },
  ];

  if (dispute.reviewedAt && dispute.adminRemarks) {
    activities.push({
      id: `admin-review-${dispute.id}`,
      label:
        dispute.status === "NEEDS_MORE_EVIDENCE"
          ? "More Evidence Requested"
          : "Admin Decision Updated",
      description: dispute.adminRemarks,
      createdAt: dispute.reviewedAt,
      createdByRole: "ADMIN",
      createdByName: dispute.reviewedByName,
    });
  }

  if (dispute.sellerRespondedAt && dispute.sellerAdditionalRemarks) {
    activities.push({
      id: `seller-response-${dispute.id}`,
      label: "Seller Evidence Submitted",
      description: dispute.sellerAdditionalRemarks,
      createdAt: dispute.sellerRespondedAt,
      createdByRole: "SELLER",
      createdByName: dispute.sellerName,
      subEvents: (dispute.sellerEvidence ?? []).map((evidence) => ({
        id: evidence.id,
        label: `File Attached: ${evidence.fileName}`,
        description: evidence.fileType,
        createdAt: evidence.uploadedAt,
      })),
    });
  }

  return activities;
};

const getRolePillClass = (role: string): string => {
  if (role === "ADMIN") return "is-pink";
  if (role === "SELLER") return "is-warning";
  return "is-info";
};

const getActivityIcon = (
  role: string,
  label: string
): { className: string; color: string } => {
  const normalizedLabel = label.toLowerCase();

  if (normalizedLabel.includes("created")) {
    return { className: "bi-plus-circle-fill", color: "#03a685" };
  }

  if (normalizedLabel.includes("evidence")) {
    return { className: "bi-file-earmark-arrow-up-fill", color: "#ff3f6c" };
  }

  if (role === "ADMIN") {
    return { className: "bi-shield-check", color: "#282c3f" };
  }

  return { className: "bi-clock-history", color: "#7e818c" };
};

const AdminReturnDisputeTimeline = ({
  dispute,
}: AdminReturnDisputeTimelineProps) => {
  const rawActivities = dispute.activities?.length
    ? (dispute.activities as ExtendedDisputeActivity[])
    : buildFallbackActivities(dispute);

  const activities = [...rawActivities].sort(
    (firstActivity, secondActivity) =>
      new Date(firstActivity.createdAt).getTime() -
      new Date(secondActivity.createdAt).getTime()
  );

  return (
    <div className="myn-subpanel is-white">
      <h3 className="myn-subpanel-title">Dispute Decision Timeline</h3>

      <div className="myn-timeline-list">
        {activities.map((activity, index) => {
          const isLast = index === activities.length - 1;
          const icon = getActivityIcon(activity.createdByRole, activity.label);

          return (
            <div className="myn-timeline-row" key={activity.id}>
              <div className="myn-timeline-rail">
                <i
                  className={`bi ${icon.className} myn-timeline-icon`}
                  style={{ color: icon.color }}
                  aria-hidden="true"
                />
                {!isLast ? <div className="myn-timeline-line" /> : null}
              </div>

              <div style={{ flex: 1, minWidth: 0, paddingBottom: 4 }}>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: 6,
                    marginBottom: 4,
                  }}
                >
                  <strong style={{ fontSize: 12.5, color: "#282c3f" }}>
                    {activity.label}
                  </strong>
                  <span
                    className={`myn-seller-pill ${getRolePillClass(
                      activity.createdByRole
                    )}`}
                    style={{ padding: "2px 8px", fontSize: 10 }}
                  >
                    {activity.createdByRole}
                  </span>
                </div>

                <p className="myn-seller-cell-meta" style={{ marginBottom: 2 }}>
                  {activity.description}
                </p>

                <p className="myn-seller-cell-meta" style={{ fontSize: 11 }}>
                  {activity.createdByName ? `${activity.createdByName} · ` : ""}
                  {new Date(activity.createdAt).toLocaleString("en-IN")}
                </p>

                {activity.subEvents && activity.subEvents.length > 0 ? (
                  <div className="myn-timeline-subevents">
                    {activity.subEvents.map((subEvent) => (
                      <div key={subEvent.id} style={{ fontSize: 12 }}>
                        <strong style={{ color: "#282c3f" }}>
                          <i
                            className="bi bi-arrow-return-right"
                            style={{ marginRight: 5, color: "#7e818c" }}
                            aria-hidden="true"
                          />
                          {subEvent.label}
                        </strong>
                        {subEvent.description ? (
                          <div
                            className="myn-seller-cell-meta"
                            style={{ marginLeft: 18 }}
                          >
                            {subEvent.description}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminReturnDisputeTimeline;