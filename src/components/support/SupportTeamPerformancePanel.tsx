import type { SupportEscalation } from "../../types/supportEscalation";
import type { SupportTeamMember } from "../../types/supportTeam";
import {
  buildSupportTeamMemberMetrics,
  buildSupportTeamPerformanceSummary,
} from "../../utils/supportTeamMetricsUtils";
import SupportTeamAvailabilityBadge from "./SupportTeamAvailabilityBadge";

interface SupportTeamPerformancePanelProps {
  members: SupportTeamMember[];
  escalations: SupportEscalation[];
  title?: string;
}

const SupportTeamPerformancePanel = ({
  members,
  escalations,
  title = "Team Performance",
}: SupportTeamPerformancePanelProps) => {
  const metrics = buildSupportTeamMemberMetrics({
    members,
    escalations,
  });

  const summary = buildSupportTeamPerformanceSummary(metrics);

  return (
    <div className="myn-sup-panel">
      <div className="myn-sup-panel-head">
        <div>
          <h2 className="myn-sup-panel-title">{title}</h2>
          <p className="myn-sup-card-sub">
            Availability, workload, and escalation resolution performance.
          </p>
        </div>
      </div>

      <div className="myn-sup-kpi-grid">
        <div className="myn-sup-kpi-card">
          <div className="myn-sup-kpi-body">
            <span className="myn-sup-kpi-label">Total Members</span>
            <span className="myn-sup-kpi-value">{summary.totalMembers}</span>
          </div>
        </div>

        <div className="myn-sup-kpi-card">
          <div className="myn-sup-kpi-body">
            <span className="myn-sup-kpi-label">Available</span>
            <span className="myn-sup-kpi-value myn-sup-kpi-value--teal">
              {summary.availableMembers}
            </span>
          </div>
        </div>

        <div className="myn-sup-kpi-card">
          <div className="myn-sup-kpi-body">
            <span className="myn-sup-kpi-label">Busy</span>
            <span className="myn-sup-kpi-value myn-sup-kpi-value--amber">
              {summary.busyMembers}
            </span>
          </div>
        </div>

        <div className="myn-sup-kpi-card">
          <div className="myn-sup-kpi-body">
            <span className="myn-sup-kpi-label">Active Escalations</span>
            <span className="myn-sup-kpi-value">
              {summary.activeEscalations}
            </span>
          </div>
        </div>
      </div>

      <div className="myn-sup-perf-grid">
        {metrics.map((metric) => (
          <div className="myn-sup-member-card" key={metric.member.id}>
            <div className="myn-sup-member-head">
              <div style={{ minWidth: 0 }}>
                <span className="myn-sup-member-name">
                  {metric.member.name}
                </span>
                <p className="myn-sup-member-role">
                  {metric.member.role} · {metric.member.teamCode}
                </p>
              </div>

              <SupportTeamAvailabilityBadge
                status={metric.derivedAvailability}
              />
            </div>

            <div className="myn-sup-cap-bar">
              <div
                className="myn-sup-cap-fill"
                style={{ width: `${metric.capacityUsagePercent}%` }}
              />
            </div>

            <div className="myn-sup-cap-label">
              Capacity:{" "}
              <strong>
                {metric.activeCount}/
                {metric.member.maxEscalationCapacity ?? 5}
              </strong>
            </div>

            <div className="myn-sup-member-stats">
              <span>Assigned: {metric.assignedCount}</span>
              <span>Resolved: {metric.resolvedCount}</span>
              <span>Avg: {metric.averageResolutionHours}h</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SupportTeamPerformancePanel;