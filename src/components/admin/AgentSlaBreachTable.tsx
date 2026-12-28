import { useEffect, useMemo, useState } from "react";
import type { AgentSlaStatus, AgentSlaTaskRow } from "../../types/agentSla";
import { agentSlaDashboardService } from "../../services/agentSlaDashboardService";
import Pagination from "../common/Pagination";
import "../../styles/adminPortal.css";

type AgentSlaBreachTableProps = {
  tasks: AgentSlaTaskRow[];
  initialPageSize?: number;
};

const formatLabel = (value?: string): string => {
  if (!value) {
    return "Not Available";
  }

  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const getSlaPillClass = (status: AgentSlaStatus): string => {
  if (status === "BREACHED") {
    return "is-danger";
  }

  if (status === "AT_RISK") {
    return "is-warning";
  }

  if (status === "COMPLETED") {
    return "is-success";
  }

  return "is-info";
};

const AgentSlaBreachTable = ({
  tasks,
  initialPageSize = 10,
}: AgentSlaBreachTableProps) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  useEffect(() => {
    setCurrentPage(1);
  }, [tasks]);

  const totalTasks = tasks.length;
  const totalPages = Math.ceil(totalTasks / pageSize) || 1;

  const paginatedTasks = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return tasks.slice(startIndex, startIndex + pageSize);
  }, [tasks, currentPage, pageSize]);

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1);
  };

  return (
    <div className="myn-admin-panel">
      <div style={{ marginBottom: 14 }}>
        <h2 className="myn-admin-panel-title" style={{ marginBottom: 4 }}>
          SLA Breach and Risk Queue
        </h2>
        <p className="myn-admin-page-sub">
          Monitor tasks that are breached, at risk, or nearing SLA deadline.
        </p>
      </div>

      {totalTasks === 0 ? (
        <div className="myn-admin-empty-box">
          No SLA risk tasks found for the selected filters.
        </div>
      ) : (
        <>
          <div className="myn-admin-table-wrap">
            <table className="myn-admin-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Agent</th>
                  <th>Status</th>
                  <th>SLA</th>
                  <th>Due</th>
                  <th>Attempts</th>
                  <th>Location</th>
                </tr>
              </thead>

              <tbody>
                {paginatedTasks.map((task) => (
                  <tr key={task.assignmentDbId}>
                    <td>
                      <div className="myn-admin-cell-main">{task.taskId}</div>
                      <div className="myn-admin-cell-sub">
                        {formatLabel(task.taskType)}
                        {task.orderId ? ` · ${task.orderId}` : ""}
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        {task.agentName ?? "Unassigned"}
                      </div>
                      <div className="myn-admin-cell-sub">
                        {task.agentId ?? "No agent assigned"}
                      </div>
                    </td>

                    <td>
                      <span className="myn-admin-pill is-muted">
                        {formatLabel(task.status)}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`myn-admin-pill ${getSlaPillClass(
                          task.slaStatus,
                        )}`}
                      >
                        {formatLabel(task.slaStatus)}
                      </span>

                      {task.slaStatus === "BREACHED" ? (
                        <div className="myn-admin-overdue">
                          Overdue: {task.hoursOverdue}h
                        </div>
                      ) : null}

                      {task.slaStatus === "AT_RISK" ||
                      task.slaStatus === "ON_TRACK" ? (
                        <div className="myn-admin-remaining">
                          Remaining: {task.hoursRemaining}h
                        </div>
                      ) : null}
                    </td>

                    <td>
                      {agentSlaDashboardService.formatDateTime(task.dueAt)}
                    </td>

                    <td>{task.attemptCount}</td>

                    <td>
                      <div className="myn-admin-cell-main">
                        {task.city ?? "N/A"}
                      </div>
                      <div className="myn-admin-cell-sub">
                        {task.pincode ?? "No pincode"}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="myn-admin-pagination-wrap">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalTasks}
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

export default AgentSlaBreachTable;