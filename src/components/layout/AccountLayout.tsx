import type { ReactNode } from "react";
import { NavLink, Navigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import "../../styles/account.css";

interface AccountLayoutProps {
  children: ReactNode;
}

interface SidebarLinkItem {
  label: string;
  to: string;
}

interface SidebarSegment {
  heading?: string;
  links: SidebarLinkItem[];
}

const SIDEBAR_SEGMENTS: SidebarSegment[] = [
  {
    links: [{ label: "Overview", to: "/account/overview" }],
  },
  {
    heading: "ORDERS",
    links: [
      { label: "Orders & Returns", to: "/orders" },
      { label: "My Returns", to: "/my-returns" },
    ],
  },
  {
    heading: "CREDITS",
    links: [
      { label: "Coupons", to: "/coupon-history" },
      { label: "ShopEase Credit", to: "/wallet" },
      { label: "ShopEase Cash", to: "/rewards" },
    ],
  },
  {
    heading: "ACCOUNT",
    links: [
      { label: "Profile", to: "/profile" },
      { label: "Saved Cards", to: "/saved-cards" },
      { label: "Saved UPI", to: "/saved-upi" },
      { label: "Saved Wallets/BNPL", to: "/saved-wallets" },
      { label: "Addresses", to: "/addresses" },
      { label: "ShopEase Insider", to: "/savings" },
      { label: "Delete Account", to: "/delete-account" },
    ],
  },
  {
    heading: "LEGAL",
    links: [
      { label: "Terms of Use", to: "/terms-and-conditions" },
      { label: "Privacy Center", to: "/privacy-policy" },
    ],
  },
];

const AccountLayout = ({ children }: AccountLayoutProps) => {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return (
    <main className="account-page-bg">
      <div className="page-page">
        <header className="account-account">
          <div className="account-heading">Account</div>
          <div className="account-username">{currentUser.name}</div>
        </header>

        <div className="account-shell">
          <nav className="sidebar-sidebar" aria-label="Account navigation">
            {SIDEBAR_SEGMENTS.map((segment, index) => (
              <div
                key={segment.heading ?? `segment-${index}`}
                className="segment-segment"
              >
                {segment.heading ? (
                  <div className="segment-heading">{segment.heading}</div>
                ) : null}

                {segment.links.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className={({ isActive }) =>
                      isActive
                        ? "segment-activeLink segment-link"
                        : "segment-link"
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>

          <section className="account-main">{children}</section>
        </div>
      </div>
    </main>
  );
};

export default AccountLayout;