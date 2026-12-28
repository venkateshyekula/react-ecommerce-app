import { NavLink, Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import "./AgentLayout.css";

interface AgentNavItem {
  label: string;
  path: string;
  icon: string;
  allowedRoles?: string[];
}

const agentNavItems: AgentNavItem[] = [
  {
    label: "Dashboard",
    path: "/agent/dashboard",
    icon: "bi bi-speedometer2",
  },
  {
    label: "Agent Mobile",
    path: "/agent/mobile",
    icon: "bi bi-phone",
    allowedRoles: ["PICKUP_AGENT", "DELIVERY_AGENT", "ADMIN"],
  },
  {
    label: "Return Pickups",
    path: "/agent/returns",
    icon: "bi bi-arrow-return-left",
    allowedRoles: ["PICKUP_AGENT", "LOGISTICS_AGENT", "ADMIN"],
  },
  {
    label: "Deliveries",
    path: "/agent/deliveries",
    icon: "bi bi-truck",
    allowedRoles: ["DELIVERY_AGENT", "LOGISTICS_AGENT", "ADMIN"],
  },
];

interface AgentUserShape {
  role?: string;
}

const allowedAgentPortalRoles = [
  "PICKUP_AGENT",
  "DELIVERY_AGENT",
  "LOGISTICS_AGENT",
  "ADMIN",
];

const AgentLayout = () => {
  const { currentUser } = useAuth();
  const agentUser = currentUser as AgentUserShape | null;

  const currentRole = agentUser?.role ?? "";

  const canAccessAgentPortal =
    Boolean(currentRole) && allowedAgentPortalRoles.includes(currentRole);

  if (!canAccessAgentPortal) {
    return <Navigate to="/" replace />;
  }

  const visibleNavItems = agentNavItems.filter((item) => {
    if (!item.allowedRoles || item.allowedRoles.length === 0) {
      return true;
    }

    return item.allowedRoles.includes(currentRole);
  });

  return (
    <main className="myn-agent-shell">
      <aside className="myn-agent-sidebar">
        <div className="myn-agent-brand">
          <span className="myn-agent-brand-icon" aria-hidden="true">
            <i className="bi bi-truck" />
          </span>
          <div>
            <h2 className="myn-agent-brand-title">Field Ops</h2>
            <p className="myn-agent-brand-sub">Manage assigned tasks</p>
          </div>
        </div>

        <div className="myn-agent-nav-label">Navigation</div>

        <nav className="myn-agent-nav" aria-label="Agent navigation">
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `myn-agent-nav-link${isActive ? " active" : ""}`
              }
            >
              <i className={item.icon} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="myn-agent-status-box">
          <div className="myn-agent-status-row">
            <span className="myn-agent-status-dot" aria-hidden="true" />
            <span>Active Shift</span>
          </div>
          <p className="myn-agent-status-sub">
            Ready to process assigned tasks.
          </p>
        </div>
      </aside>

      <section className="myn-agent-content">
        <Outlet />
      </section>
    </main>
  );
};

export default AgentLayout;