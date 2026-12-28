import { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import "../../styles/adminPortal.css";

interface AdminNavItem {
  label: string;
  path: string;
  icon: string;
}

interface AdminNavSubGroup {
  label: string;
  icon: string;
  items: AdminNavItem[];
}

interface AdminNavGroup {
  label: string;
  icon: string;
  items?: AdminNavItem[];
  subGroups?: AdminNavSubGroup[];
}

const adminNavGroups: AdminNavGroup[] = [
  {
    label: "Overview",
    icon: "bi bi-speedometer2",
    items: [
      { label: "Dashboard", path: "/admin/dashboard", icon: "bi bi-speedometer2" },
      { label: "Analytics", path: "/admin/analytics", icon: "bi bi-bar-chart-line" },
    ],
  },
  {
    label: "Catalog",
    icon: "bi bi-box-seam",
    items: [
      { label: "Products", path: "/admin/products", icon: "bi bi-box-seam" },
      { label: "Inventory Restock", path: "/admin/inventory-restock", icon: "bi bi-box-arrow-in-down" },
      { label: "Coupons", path: "/admin/coupons", icon: "bi bi-ticket-perforated" },
      { label: "Reviews", path: "/admin/reviews", icon: "bi bi-chat-square-text" },
      { label: "Questions", path: "/admin/questions", icon: "bi bi-question-circle" },
    ],
  },
  {
    label: "Orders",
    icon: "bi bi-receipt",
    items: [
      { label: "Orders", path: "/admin/orders", icon: "bi bi-receipt" },
      { label: "Fulfillment", path: "/admin/order-fulfillment", icon: "bi bi-box-seam" },
      { label: "Seller Fulfillment", path: "/admin/seller-fulfillment", icon: "bi bi-diagram-3" },
    ],
  },
  {
    label: "Returns",
    icon: "bi bi-arrow-return-left",
    subGroups: [
      {
        label: "Return Intelligence",
        icon: "bi bi-radar",
        items: [
          { label: "Return Analytics Risk", path: "/admin/return-analytics-risk-dashboard", icon: "bi bi-shield-exclamation" },
          { label: "Customer Return Abuse", path: "/admin/customer-return-abuse", icon: "bi bi-person-exclamation" },
          { label: "Product Return Quality", path: "/admin/product-return-quality", icon: "bi bi-box-seam" },
          { label: "Return Fraud Patterns", path: "/admin/return-fraud-patterns", icon: "bi bi-activity" },
        ],
      },
      {
        label: "Return Operations",
        icon: "bi bi-sliders",
        items: [
          { label: "Return Automation Rules", path: "/admin/return-automation-rules", icon: "bi bi-sliders" },
          { label: "Return Audit Export", path: "/admin/return-operations-audit", icon: "bi bi-journal-text" },
          { label: "Return Policies", path: "/admin/return-policies", icon: "bi bi-arrow-counterclockwise" },
          { label: "Return Requests", path: "/admin/return-requests", icon: "bi bi-arrow-return-left" },
          { label: "Return Loss Dashboard", path: "/admin/return-loss-dashboard", icon: "bi bi-graph-down-arrow" },
          { label: "Return Disputes", path: "/admin/return-disputes", icon: "bi bi-shield-exclamation" },
          { label: "Refunds", path: "/admin/refunds", icon: "bi bi-cash-coin" },
          { label: "Return SLA Monitoring", path: "/admin/return-sla-monitoring", icon: "bi bi-clock-history" },
          { label: "Return Logistics Automation", path: "/admin/return-logistics-automation-rules", icon: "bi bi-diagram-3" },
        ],
      },
      {
        label: "Seller Operations",
        icon: "bi bi-shop-window",
        items: [
          { label: "Seller Risk Compliance", path: "/admin/seller-risk-compliance", icon: "bi bi-shop-window" },
          { label: "Seller Payout Settlement", path: "/admin/seller-payout-settlement", icon: "bi bi-wallet2" },
        ],
      },
      {
        label: "Compliance",
        icon: "bi bi-journal-text",
        items: [
          { label: "Unified Audit Export", path: "/admin/unified-operations-audit", icon: "bi bi-journal-text" },
        ],
      },
    ],
  },
  {
    label: "Delivery",
    icon: "bi bi-truck",
    items: [
      { label: "Delivery", path: "/admin/delivery", icon: "bi bi-truck" },
      { label: "Delivery SLA", path: "/admin/delivery-sla", icon: "bi bi-speedometer2" },
      { label: "Delivery Analytics", path: "/admin/delivery-analytics", icon: "bi bi-graph-up-arrow" },
    ],
  },
  {
    label: "Agent Ops",
    icon: "bi bi-truck-front",
    items: [
      { label: "Agent Assignments", path: "/admin/agent-assignments", icon: "bi bi-truck" },
      { label: "Agent SLA Dashboard", path: "/admin/agent-workload-dashboard", icon: "bi bi-speedometer2" },
      { label: "Agent Proof Verification", path: "/admin/agent-proof-verification", icon: "bi bi-card-checklist" },
      { label: "Agent Route Planning", path: "/admin/agent-route-planning", icon: "bi bi-diagram-3" },
      { label: "Agent Performance Report", path: "/admin/agent-performance-report", icon: "bi bi-graph-up-arrow" },
      { label: "Agent Payouts", path: "/admin/agent-payouts", icon: "bi bi-wallet2" },
      { label: "Agent Escalation", path: "/admin/agent-escalation-reassignment", icon: "bi bi-diagram-3" },
      { label: "Agent Geo Tracking", path: "/admin/agent-geo-tracking", icon: "bi bi-geo-alt" },
    ],
  },
  {
    label: "Wallet & Rewards",
    icon: "bi bi-wallet2",
    items: [
      { label: "Wallet", path: "/wallet", icon: "bi bi-wallet2" },
      { label: "Wallet Credits", path: "/admin/wallet-credits", icon: "bi bi-wallet2" },
      { label: "Reward Rules", path: "/admin/reward-rules", icon: "bi bi-stars" },
    ],
  },
];

const isItemActive = (pathname: string, item: AdminNavItem): boolean =>
  pathname === item.path || pathname.startsWith(`${item.path}/`);

const isGroupActive = (pathname: string, group: AdminNavGroup): boolean => {
  const directActive = (group.items ?? []).some((item) =>
    isItemActive(pathname, item)
  );
  const subActive = (group.subGroups ?? []).some((sg) =>
    sg.items.some((item) => isItemActive(pathname, item))
  );
  return directActive || subActive;
};

const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const AdminLayout = () => {
  const { currentUser } = useAuth();
  const location = useLocation();

  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    adminNavGroups.forEach((group) => {
      initial[group.label] = isGroupActive(location.pathname, group);
    });
    if (!Object.values(initial).some(Boolean)) {
      initial.Overview = true;
    }
    return initial;
  });

  const [expandedSubGroups, setExpandedSubGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    adminNavGroups.forEach((group) => {
      group.subGroups?.forEach((sg) => {
        const key = `${group.label}-${sg.label}`;
        initial[key] = sg.items.some((item) => isItemActive(location.pathname, item));
      });
    });
    return initial;
  });

  // Auto-expand whichever group/subgroup owns the active route
  useEffect(() => {
    setIsMobileOpen(false);
    adminNavGroups.forEach((group) => {
      if (isGroupActive(location.pathname, group)) {
        setExpandedGroups((prev) => ({ ...prev, [group.label]: true }));
        group.subGroups?.forEach((sg) => {
          if (sg.items.some((item) => isItemActive(location.pathname, item))) {
            const key = `${group.label}-${sg.label}`;
            setExpandedSubGroups((prev) => ({ ...prev, [key]: true }));
          }
        });
      }
    });
  }, [location.pathname]);

  const activeLabel = useMemo(() => {
    for (const group of adminNavGroups) {
      const direct = group.items?.find((i) => isItemActive(location.pathname, i));
      if (direct) return direct.label;
      for (const sg of group.subGroups ?? []) {
        const nested = sg.items.find((i) => isItemActive(location.pathname, i));
        if (nested) return nested.label;
      }
    }
    return "Dashboard";
  }, [location.pathname]);

  const toggleGroup = (label: string) => {
    setExpandedGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const toggleSubGroup = (groupLabel: string, subGroupLabel: string) => {
    const key = `${groupLabel}-${subGroupLabel}`;
    setExpandedSubGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const displayName = currentUser?.name || "Admin";

  return (
    <div className="myn-shell">
      {isMobileOpen ? (
        <div
          className="myn-rail-backdrop"
          onClick={() => setIsMobileOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      <aside
        className={`myn-rail ${isMobileOpen ? "is-open" : ""}`}
        aria-label="Admin sidebar"
      >
        <div className="myn-rail-brand">
          <span className="myn-rail-brand-mark" aria-hidden="true">
            <i className="bi bi-shield-lock" />
          </span>
          <div>
            <p className="myn-rail-brand-title">ShopEase Admin</p>
            <p className="myn-rail-brand-sub">Operations Control</p>
          </div>
        </div>

        <nav aria-label="Admin navigation">
          {adminNavGroups.map((group) => {
            const groupHasActive = isGroupActive(location.pathname, group);
            const isExpanded = expandedGroups[group.label] ?? false;

            return (
              <div key={group.label} style={{ marginBottom: 4 }}>
                <button
                  type="button"
                  className={`myn-admin-group-btn ${groupHasActive ? "has-active" : ""} ${
                    isExpanded ? "is-expanded" : ""
                  }`}
                  onClick={() => toggleGroup(group.label)}
                  aria-expanded={isExpanded}
                >
                  <i className={group.icon} aria-hidden="true" />
                  <span>{group.label}</span>
                  <i
                    className="bi bi-chevron-down myn-group-chevron"
                    aria-hidden="true"
                  />
                </button>

                {isExpanded ? (
                  <div className="myn-admin-subitems">
                    {group.items?.map((item) => (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                          `myn-rail-link myn-admin-sublink ${
                            isActive ? "is-active" : ""
                          }`
                        }
                      >
                        <i className={item.icon} aria-hidden="true" />
                        <span className="myn-rail-label">{item.label}</span>
                      </NavLink>
                    ))}

                    {group.subGroups?.map((subGroup) => {
                      const subKey = `${group.label}-${subGroup.label}`;
                      const isSubExpanded = expandedSubGroups[subKey] ?? false;

                      return (
                        <div key={subGroup.label} style={{ marginTop: 4 }}>
                          <button
                            type="button"
                            className="myn-admin-subgroup-btn"
                            onClick={() =>
                              toggleSubGroup(group.label, subGroup.label)
                            }
                            aria-expanded={isSubExpanded}
                          >
                            <span>{subGroup.label}</span>
                            <i
                              className={`bi ${
                                isSubExpanded ? "bi-dash" : "bi-plus"
                              }`}
                              aria-hidden="true"
                            />
                          </button>

                          {isSubExpanded
                            ? subGroup.items.map((item) => (
                                <NavLink
                                  key={item.path}
                                  to={item.path}
                                  className={({ isActive }) =>
                                    `myn-rail-link myn-admin-sublink ${
                                      isActive ? "is-active" : ""
                                    }`
                                  }
                                >
                                  <i className={item.icon} aria-hidden="true" />
                                  <span className="myn-rail-label">
                                    {item.label}
                                  </span>
                                </NavLink>
                              ))
                            : null}
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>

        <div className="myn-rail-footer">
          <div className="myn-rail-user">
            <span className="myn-avatar">{getInitials(displayName)}</span>
            <div style={{ minWidth: 0 }}>
              <p className="myn-rail-user-name">{displayName}</p>
              <p className="myn-rail-user-role">
                {currentUser?.role || "Administrator"}
              </p>
            </div>
          </div>
        </div>
      </aside>

      <main className="myn-workspace">
        <div className="myn-mobile-bar">
          <button
            type="button"
            className="myn-mobile-toggle"
            aria-label="Open admin menu"
            onClick={() => setIsMobileOpen(true)}
          >
            <i className="bi bi-list" />
          </button>
          <p className="myn-mobile-title">{activeLabel}</p>
        </div>

        <div className="myn-workspace-body">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;