import { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { sellerService } from "../../services/sellerService";
import "../../styles/sellerPortal.css";

interface SellerNavItem {
  label: string;
  path: string;
  icon: string;
  group: "OVERVIEW" | "COMMERCE" | "RETURNS & SUPPORT";
  badgeKey?: "products" | "orders";
}

const sellerNavItems: SellerNavItem[] = [
  {
    label: "Dashboard",
    path: "/seller/dashboard",
    icon: "bi bi-speedometer2",
    group: "OVERVIEW",
  },
  {
    label: "Products",
    path: "/seller/products",
    icon: "bi bi-box-seam",
    group: "COMMERCE",
    badgeKey: "products",
  },
  {
    label: "Orders",
    path: "/seller/orders",
    icon: "bi bi-receipt",
    group: "COMMERCE",
    badgeKey: "orders",
  },
  {
    label: "Returns",
    path: "/seller/returns",
    icon: "bi bi-arrow-return-left",
    group: "RETURNS & SUPPORT",
  },
  {
    label: "Return Disputes",
    path: "/seller/return-disputes",
    icon: "bi bi-shield-exclamation",
    group: "RETURNS & SUPPORT",
  },
  {
    label: "Questions",
    path: "/seller/questions",
    icon: "bi bi-question-circle",
    group: "RETURNS & SUPPORT",
  },
];

const groupOrder: SellerNavItem["group"][] = [
  "OVERVIEW",
  "COMMERCE",
  "RETURNS & SUPPORT",
];

const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "SL";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const SellerLayout = () => {
  const { currentUser } = useAuth();
  const location = useLocation();

  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);
  const [counts, setCounts] = useState<{ products: number; orders: number }>({
    products: 0,
    orders: 0,
  });

  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!currentUser) {
      return;
    }

    let cancelled = false;

    const loadCounts = async (): Promise<void> => {
      try {
        const [products, orders] = await Promise.all([
          sellerService.getSellerProducts(currentUser.id),
          sellerService.getSellerOrders(currentUser.id),
        ]);

        if (!cancelled) {
          setCounts({ products: products.length, orders: orders.length });
        }
      } catch {
        // Keep badges hidden cleanly if JSON Server is offline
      }
    };

    void loadCounts();

    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  const activeItem = useMemo(() => {
    return (
      sellerNavItems.find((item) => location.pathname.startsWith(item.path)) ??
      sellerNavItems[0]
    );
  }, [location.pathname]);

  const displayName = currentUser?.name || "Seller Account";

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
        aria-label="Seller sidebar"
      >
        <div className="myn-rail-brand">
          <span className="myn-rail-brand-mark" aria-hidden="true">
            <i className="bi bi-shop" />
          </span>
          <div>
            <p className="myn-rail-brand-title">ShopEase Seller</p>
            <p className="myn-rail-brand-sub">Catalog &amp; Orders</p>
          </div>
        </div>

        <nav aria-label="Seller navigation">
          {groupOrder.map((group) => {
            const items = sellerNavItems.filter((item) => item.group === group);

            return (
              <div key={group} className="myn-rail-group">
                <p className="myn-rail-group-label">{group}</p>

                <div className="myn-rail-nav">
                  {items.map((item) => {
                    const badgeValue = item.badgeKey
                      ? counts[item.badgeKey]
                      : 0;

                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                          `myn-rail-link ${isActive ? "is-active" : ""}`
                        }
                      >
                        <i className={item.icon} aria-hidden="true" />
                        <span className="myn-rail-label">{item.label}</span>
                        {badgeValue > 0 ? (
                          <span className="myn-rail-badge">{badgeValue}</span>
                        ) : null}
                      </NavLink>
                    );
                  })}
                </div>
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
                {currentUser?.role || "Seller"}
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
            aria-label="Open seller menu"
            onClick={() => setIsMobileOpen(true)}
          >
            <i className="bi bi-list" />
          </button>
          <p className="myn-mobile-title">{activeItem.label}</p>
        </div>

        <div className="myn-workspace-body">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default SellerLayout;