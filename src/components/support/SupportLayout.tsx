import { useMemo } from "react";
import { NavLink, Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import "./SupportLayout.css";

type SupportEscalationTeam =
  | "GENERAL_SUPPORT"
  | "ORDER_SUPPORT"
  | "PAYMENT_FINANCE"
  | "REFUND_TEAM"
  | "RETURN_TEAM"
  | "CUSTOMER_OPERATIONS"
  | "SELLER_FULFILLMENT"
  | "ADMIN_ESCALATION";

interface SupportUserAccessShape {
  id?: string;
  role?: string;
  supportTeamCode?: SupportEscalationTeam;
  supportTeamRole?: string;
  warehouseTeamCode?: string;
  warehouseTeamRole?: string;
}

interface SupportNavItem {
  label: string;
  path: string;
  icon: string;
  exact?: boolean;
  access:
    | "FULL_SUPPORT"
    | "ALL_SUPPORT"
    | "REFUND_ACCESS"
    | "PAYMENT_RECONCILIATION_ACCESS"
    | "RETURN_ACCESS"
    | "REFUND_SETTLEMENT_ACCESS"
    | "WAREHOUSE_AGENT";
}

const refundAllowedTeamCodes: SupportEscalationTeam[] = [
  "REFUND_TEAM",
  "PAYMENT_FINANCE",
];

const reconciliationAllowedTeamCodes: SupportEscalationTeam[] = [
  "PAYMENT_FINANCE",
];

const returnAllowedTeamCodes: SupportEscalationTeam[] = [
  "RETURN_TEAM",
  "CUSTOMER_OPERATIONS",
  "SELLER_FULFILLMENT",
];

const supportNavItems: SupportNavItem[] = [
  {
    label: "Dashboard",
    path: "/support/dashboard",
    icon: "bi bi-speedometer2",
    access: "FULL_SUPPORT",
  },
  {
    label: "Orders",
    path: "/support/orders",
    icon: "bi bi-bag-check",
    access: "FULL_SUPPORT",
  },
  {
    label: "Tickets",
    path: "/support/tickets",
    icon: "bi bi-ticket-detailed",
    access: "ALL_SUPPORT",
  },
  {
    label: "Escalations",
    path: "/support/escalations",
    icon: "bi bi-exclamation-triangle",
    access: "ALL_SUPPORT",
  },
  {
    label: "Refund Queue",
    path: "/support/refunds",
    icon: "bi bi-arrow-counterclockwise",
    access: "REFUND_ACCESS",
  },
  {
    label: "Payment Reconciliation",
    path: "/support/reconciliation",
    icon: "bi bi-receipt-cutoff",
    access: "PAYMENT_RECONCILIATION_ACCESS",
  },
  {
    label: "Returns",
    path: "/support/returns",
    icon: "bi bi-arrow-return-left",
    exact: true,
    access: "RETURN_ACCESS",
  },
  {
    label: "Refund Settlement",
    path: "/support/returns/refund-settlement",
    icon: "bi bi-cash-coin",
    access: "REFUND_SETTLEMENT_ACCESS",
  },
  {
    label: "Warehouse QC",
    path: "/support/returns/qc",
    icon: "bi bi-clipboard-check",
    access: "WAREHOUSE_AGENT",
  },
];

const SupportLayout = () => {
  const { currentUser } = useAuth();
  const location = useLocation();

  const supportUser = currentUser as SupportUserAccessShape | null;

  const isAdmin = supportUser?.role === "ADMIN";
  const isSupport = supportUser?.role === "SUPPORT";
  const isWarehouseAgent = supportUser?.role === "WAREHOUSE_AGENT";

  const resolvedSupportTeamCode = supportUser?.supportTeamCode ?? null;

  const isSupportTeamMember = Boolean(isSupport && resolvedSupportTeamCode);

  const canViewFullSupportNavigation =
    isAdmin || (isSupport && !isSupportTeamMember);

  const canViewRefundNavigation =
    canViewFullSupportNavigation ||
    Boolean(
      resolvedSupportTeamCode &&
        refundAllowedTeamCodes.includes(resolvedSupportTeamCode)
    );

  const canViewPaymentReconciliationNavigation =
    canViewFullSupportNavigation ||
    Boolean(
      resolvedSupportTeamCode &&
        reconciliationAllowedTeamCodes.includes(resolvedSupportTeamCode)
    );

  const canViewReturnNavigation =
    canViewFullSupportNavigation ||
    Boolean(
      resolvedSupportTeamCode &&
        returnAllowedTeamCodes.includes(resolvedSupportTeamCode)
    );

  const canViewWarehouseQcNavigation = isAdmin || isWarehouseAgent;

  const visibleNavItems = useMemo(() => {
    return supportNavItems.filter((item) => {
      if (isWarehouseAgent) {
        return item.access === "WAREHOUSE_AGENT";
      }

      switch (item.access) {
        case "FULL_SUPPORT":
          return canViewFullSupportNavigation;
        case "ALL_SUPPORT":
          return isAdmin || isSupport;
        case "REFUND_ACCESS":
        case "REFUND_SETTLEMENT_ACCESS":
          return canViewRefundNavigation;
        case "PAYMENT_RECONCILIATION_ACCESS":
          return canViewPaymentReconciliationNavigation;
        case "RETURN_ACCESS":
          return canViewReturnNavigation;
        case "WAREHOUSE_AGENT":
          return canViewWarehouseQcNavigation;
        default:
          return canViewFullSupportNavigation;
      }
    });
  }, [
    isWarehouseAgent,
    canViewFullSupportNavigation,
    isAdmin,
    isSupport,
    canViewRefundNavigation,
    canViewPaymentReconciliationNavigation,
    canViewReturnNavigation,
    canViewWarehouseQcNavigation,
  ]);

  const isRestrictedDashboardOrOrders =
    isSupportTeamMember &&
    (location.pathname.startsWith("/support/dashboard") ||
      location.pathname.startsWith("/support/orders")) &&
    !canViewFullSupportNavigation;

  const isRefundPathRestrictedForTeamMember =
    isSupportTeamMember &&
    location.pathname.startsWith("/support/refunds") &&
    !canViewRefundNavigation;

  const isReconciliationPathRestrictedForTeamMember =
    isSupportTeamMember &&
    location.pathname.startsWith("/support/reconciliation") &&
    !canViewPaymentReconciliationNavigation;

  const isReturnPathRestrictedForTeamMember =
    isSupportTeamMember &&
    location.pathname.startsWith("/support/returns") &&
    !location.pathname.startsWith("/support/returns/qc") &&
    !location.pathname.startsWith("/support/returns/refund-settlement") &&
    !canViewReturnNavigation;

  const isRefundSettlementPathRestricted =
    isSupportTeamMember &&
    location.pathname.startsWith("/support/returns/refund-settlement") &&
    !canViewRefundNavigation;

  const isWarehouseQcPathRestricted =
    location.pathname.startsWith("/support/returns/qc") &&
    !canViewWarehouseQcNavigation;

  const isWarehouseAgentOnNonQcSupportPath =
    isWarehouseAgent &&
    location.pathname.startsWith("/support") &&
    !location.pathname.startsWith("/support/returns/qc");

  if (isWarehouseAgentOnNonQcSupportPath) {
    return <Navigate to="/support/returns/qc" replace />;
  }

  if (isWarehouseQcPathRestricted) {
    return <Navigate to="/support/escalations" replace />;
  }

  if (
    isRestrictedDashboardOrOrders ||
    isRefundPathRestrictedForTeamMember ||
    isReconciliationPathRestrictedForTeamMember ||
    isReturnPathRestrictedForTeamMember ||
    isRefundSettlementPathRestricted
  ) {
    return <Navigate to="/support/escalations" replace />;
  }

  return (
    <main className="myn-sup-shell">
      <aside className="myn-sup-sidebar">
        <div className="myn-sup-sidebar-top">
          <div className="myn-sup-brand">
            <span className="myn-sup-brand-icon" aria-hidden="true">
              <i
                className={
                  isWarehouseAgent ? "bi bi-box-seam" : "bi bi-headset"
                }
              />
            </span>

            <div className="myn-sup-brand-meta">
              <h4 className="myn-sup-brand-title">
                {isWarehouseAgent ? "Warehouse" : "Support"}
              </h4>
              <p className="myn-sup-brand-subtitle">
                {isWarehouseAgent
                  ? "Manage return QC"
                  : isSupportTeamMember
                    ? "Assigned escalations"
                    : "Operations dashboard"}
              </p>
            </div>
          </div>

          <div className="myn-sup-nav-label">Navigation</div>

          <nav className="myn-sup-nav" aria-label="Support navigation">
            {visibleNavItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.exact}
                className={({ isActive }) =>
                  `myn-sup-nav-link ${isActive ? "active" : ""}`
                }
              >
                <span className="myn-sup-nav-icon" aria-hidden="true">
                  <i className={item.icon} />
                </span>
                <span className="myn-sup-nav-text">{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="myn-sup-sidebar-footer">
          <div className="myn-sup-status-row">
            <span className="myn-sup-status-dot" aria-hidden="true" />
            <span>{isWarehouseAgent ? "QC Desk Active" : "Desk Active"}</span>
          </div>
          <p className="myn-sup-status-note">
            {resolvedSupportTeamCode
              ? resolvedSupportTeamCode.replace(/_/g, " ")
              : isWarehouseAgent
                ? "Ready for return inspections."
                : "Monitoring tickets and escalations."}
          </p>
        </div>
      </aside>

      <section className="myn-sup-content">
        <Outlet />
      </section>
    </main>
  );
};

export default SupportLayout;