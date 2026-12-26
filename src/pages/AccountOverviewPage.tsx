import { Link } from "react-router-dom";
import AccountLayout from "../components/layout/AccountLayout";
import { useAuth } from "../context/useAuth";

const QUICK_LINKS = [
  {
    title: "Orders",
    subtitle: "Check your order status",
    icon: "bi-box-seam",
    to: "/orders",
  },
  {
    title: "Coupons",
    subtitle: "Manage coupons for additional discounts",
    icon: "bi-ticket-perforated",
    to: "/coupon-history",
  },
  {
    title: "ShopEase Credit",
    subtitle: "Manage all your refunds & gift cards",
    icon: "bi-wallet2",
    to: "/wallet",
  },
  {
    title: "ShopEase Cash",
    subtitle: "Earn cashback & loyalty points",
    icon: "bi-stars",
    to: "/rewards",
  },
  {
    title: "Saved Cards",
    subtitle: "Save your cards for faster checkout",
    icon: "bi-credit-card",
    to: "/saved-cards",
  },
  {
    title: "Saved UPI",
    subtitle: "View your saved UPI IDs",
    icon: "bi-phone",
    to: "/saved-upi",
  },
  {
    title: "Addresses",
    subtitle: "Save addresses for a hassle-free checkout",
    icon: "bi-geo-alt",
    to: "/addresses",
  },
  {
    title: "Profile Details",
    subtitle: "Change your profile details",
    icon: "bi-person-gear",
    to: "/profile",
  },
];

const AccountOverviewPage = () => {
  const { currentUser, logout } = useAuth();

  if (!currentUser) {
    return null;
  }

  return (
    <AccountLayout>
      <div className="overview-banner">
        <div className="overview-user">
          <div className="overview-avatar" aria-hidden="true">
            <svg
              className="overview-avatar-svg"
              viewBox="0 0 120 120"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect width="120" height="120" fill="#6b6b6b" />
              <circle cx="60" cy="44" r="22" fill="#d4d4d4" />
              <path
                d="M16 120C16 92.3858 35.6995 70 60 70C84.3005 70 104 92.3858 104 120H16Z"
                fill="#d4d4d4"
              />
            </svg>
          </div>
          <p className="overview-email">{currentUser.email}</p>
        </div>

        <Link
          to="/profile"
          className="acct-btn acct-btn-outline acct-btn-sm overview-edit-btn"
        >
          EDIT PROFILE
        </Link>
      </div>

      <div className="overview-grid">
        {QUICK_LINKS.map((item) => (
          <Link key={item.to} to={item.to} className="overview-tile">
            <i
              className={`bi ${item.icon} overview-tile-icon`}
              aria-hidden="true"
            />
            <strong className="overview-tile-title">{item.title}</strong>
            <span className="overview-tile-subtitle">{item.subtitle}</span>
          </Link>
        ))}
      </div>

      <div className="overview-logout-wrap">
        <button type="button" className="profile-editButton" onClick={logout}>
          LOGOUT
        </button>
      </div>
    </AccountLayout>
  );
};

export default AccountOverviewPage;