import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import "../../components/agent/AgentLayout.css";

interface AgentUserShape {
  name?: string;
  role?: string;
  partnerId?: string;
  pickupPartnerId?: string;
  deliveryPartnerId?: string;
  partnerName?: string;
}

const AgentDashboardPage = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const agentUser = currentUser as AgentUserShape | null;
  const mappedPartnerId =
    agentUser?.pickupPartnerId ??
    agentUser?.deliveryPartnerId ??
    agentUser?.partnerId ??
    "Not mapped";

  return (
    <main>
      <div className="myn-agent-page-head">
        <div>
          <h1 className="myn-agent-page-title">Agent Dashboard</h1>
          <p className="myn-agent-page-sub">
            Welcome {agentUser?.name ?? "Agent"}. View assigned pickup and
            delivery tasks.
          </p>
        </div>
      </div>

      <div className="myn-agent-card-3-grid" style={{ marginBottom: 16 }}>
        <div className="myn-agent-feature-card">
          <div
            className="myn-agent-feature-icon"
            style={{ background: "#fff0f3", color: "#ff3f6c" }}
          >
            <i className="bi bi-arrow-return-left" aria-hidden="true" />
          </div>

          <h2 className="myn-agent-feature-title">My Return Pickups</h2>
          <p className="myn-agent-feature-sub">
            View and update return pickups assigned to your partner ID.
          </p>

          <button
            type="button"
            className="myn-agent-btn myn-agent-btn-primary"
            style={{ marginTop: "auto" }}
            onClick={() => navigate("/agent/returns")}
          >
            Open Return Pickups
          </button>
        </div>

        <div className="myn-agent-feature-card">
          <div
            className="myn-agent-feature-icon"
            style={{ background: "#e6f7f4", color: "#03a685" }}
          >
            <i className="bi bi-truck" aria-hidden="true" />
          </div>

          <h2 className="myn-agent-feature-title">My Deliveries</h2>
          <p className="myn-agent-feature-sub">
            Manage outbound customer deliveries, proof uploads, and failed
            attempt records.
          </p>

          <button
            type="button"
            className="myn-agent-btn myn-agent-btn-teal"
            style={{ marginTop: "auto" }}
            onClick={() => navigate("/agent/deliveries")}
          >
            Open Deliveries
          </button>
        </div>

        <div className="myn-agent-feature-card">
          <div
            className="myn-agent-feature-icon"
            style={{ background: "#fff9eb", color: "#b77900" }}
          >
            <i className="bi bi-person-badge" aria-hidden="true" />
          </div>

          <h2 className="myn-agent-feature-title">Partner ID</h2>
          <p className="myn-agent-feature-sub">
            {agentUser?.partnerName ?? "Mapped field partner"}
          </p>
          <strong style={{ fontSize: 15, color: "#282c3f" }}>
            {mappedPartnerId}
          </strong>
          {agentUser?.role ? (
            <span className="myn-agent-pill is-muted" style={{ marginTop: 4 }}>
              {agentUser.role.replace(/_/g, " ")}
            </span>
          ) : null}
        </div>
      </div>

      <pre className="myn-agent-json-block">
        {JSON.stringify(currentUser, null, 2)}
      </pre>
    </main>
  );
};

export default AgentDashboardPage;