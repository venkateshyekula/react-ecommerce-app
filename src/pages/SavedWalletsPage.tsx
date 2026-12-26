import { Link } from "react-router-dom";
import AccountLayout from "../components/layout/AccountLayout";

const WALLET_PROVIDERS = [
  {
    name: "ShopEase Credit",
    description: "Instant refunds and gift card balance.",
    to: "/wallet",
    action: "View Balance",
  },
  {
    name: "ShopEase Cash",
    description: "Rewards and promotional cashback.",
    to: "/rewards",
    action: "View Rewards",
  },
  {
    name: "Paytm / PhonePe / Amazon Pay",
    description: "Available directly during checkout.",
    to: "/checkout",
    action: "Go to Checkout",
  },
];

const SavedWalletsPage = () => {
  return (
    <AccountLayout>
      <div className="account-panel">
        <div className="account-panel-header">
          <h1 className="account-panel-title">Saved Wallets / BNPL</h1>
        </div>

        {WALLET_PROVIDERS.map((provider) => (
          <div key={provider.name} className="account-item-row">
            <div>
              <div className="account-item-title">{provider.name}</div>
              <div className="account-item-meta">{provider.description}</div>
            </div>
            <Link
              to={provider.to}
              className="acct-btn acct-btn-outline acct-btn-sm"
            >
              {provider.action}
            </Link>
          </div>
        ))}
      </div>
    </AccountLayout>
  );
};

export default SavedWalletsPage;