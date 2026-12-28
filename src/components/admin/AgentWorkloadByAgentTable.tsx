import { useEffect, useMemo, useState } from "react";
import type {
  AgentSlaSeverity,
  AgentWorkloadRow,
} from "../../types/agentSla";
import Pagination from "../common/Pagination";
import "../../styles/adminPortal.css";

type AgentWorkloadByAgentTableProps = {
  agents: AgentWorkloadRow[];
  initialPageSize?: number;
};

const getRiskPillClass = (riskLevel: AgentSlaSeverity): string => {
  if (riskLevel === "CRITICAL") {
    return "is-danger";
  }

  if (riskLevel === "HIGH") {
    return "is-warning";
  }

  if (riskLevel === "MEDIUM") {
    return "is-info";
  }

  return "is-success";
};

const AgentWorkloadByAgentTable = ({
  agents,
  initialPageSize = 10,
}: AgentWorkloadByAgentTableProps) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  useEffect(() => {
    setCurrentPage(1);
  }, [agents]);

  const totalAgents = agents.length;
  const totalPages = Math.ceil(totalAgents / pageSize) || 1;

  const paginatedAgents = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return agents.slice(startIndex, startIndex + pageSize);
  }, [agents, currentPage, pageSize]);

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1);
  };

  return (
    <div className="myn-admin-panel">
      <div style={{ marginBottom: 14 }}>
        <h2 className="myn-admin-panel-title" style={{ marginBottom: 4 }}>
          Agent Workload
        </h2>
        <p className="myn-admin-page-sub">
          Agent-wise pickup and delivery workload, capacity, SLA breaches, and
          risk level.
        </p>
      </div>

      {totalAgents === 0 ? (
        <div className="myn-admin-empty-box">
          No agent workload data available.
        </div>
      ) : (
        <>
          <div className="myn-admin-table-wrap">
            <table className="myn-admin-table">
              <thead>
                <tr>
                  <th>Agent</th>
                  <th>Total</th>
                  <th>Pickup</th>
                  <th>Delivery</th>
                  <th>Completed</th>
                  <th>At Risk</th>
                  <th>Breached</th>
                  <th>Capacity</th>
                  <th>Risk</th>
                </tr>
              </thead>

              <tbody>
                {paginatedAgents.map((agent) => {
                  const barTone =
                    agent.utilizationPercent >= 100
                      ? "is-danger"
                      : agent.utilizationPercent >= 80
                        ? "is-amber"
                        : "is-teal";

                  return (
                    <tr key={agent.agentId}>
                      <td>
                        <div className="myn-admin-cell-main">
                          {agent.agentName}
                        </div>
                        <div className="myn-admin-cell-sub">
                          {agent.agentId}
                          {agent.agentPhone ? ` · ${agent.agentPhone}` : ""}
                        </div>
                      </td>

                      <td>{agent.totalTasks}</td>
                      <td>{agent.pickupTasks}</td>
                      <td>{agent.deliveryTasks}</td>
                      <td>{agent.completedTasks}</td>
                      <td>{agent.atRiskTasks}</td>
                      <td>{agent.breachedTasks}</td>

                      <td style={{ minWidth: 130 }}>
                        {agent.maxDailyTasks && agent.maxDailyTasks > 0 ? (
                          <>
                            <div
                              className="myn-admin-cell-main"
                              style={{ fontSize: 12, marginBottom: 5 }}
                            >
                              {agent.assignedTasks}/{agent.maxDailyTasks}
                            </div>
                            <div
                              className="myn-admin-bar-track"
                              role="progressbar"
                              aria-label="Agent capacity utilization"
                              aria-valuenow={agent.utilizationPercent}
                              aria-valuemin={0}
                              aria-valuemax={100}
                            >
                              <span
                                className={`myn-admin-bar-fill ${barTone}`}
                                style={{
                                  width: `${Math.min(
                                    agent.utilizationPercent,
                                    100,
                                  )}%`,
                                }}
                              />
                            </div>
                          </>
                        ) : (
                          <span className="myn-admin-cell-sub">Unlimited</span>
                        )}
                      </td>

                      <td>
                        <span
                          className={`myn-admin-pill ${getRiskPillClass(
                            agent.riskLevel,
                          )}`}
                        >
                          {agent.riskLevel}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="myn-admin-pagination-wrap">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalAgents}
              itemsPerPage={pageSize}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={handlePageSizeChange}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default AgentWorkloadByAgentTable;