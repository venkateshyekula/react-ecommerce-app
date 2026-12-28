import { useState, type FormEvent } from "react";
import AccountLayout from "../components/layout/AccountLayout";
import { useAuth } from "../context/useAuth";
import { useCustomToast } from "../context/useCustomToast";

interface SavedCard {
  id: string;
  label: string;
  last4: string;
  expiry: string;
  network: "VISA" | "MASTERCARD" | "RUPAY";
}

const getStorageKey = (userId: string) => `shopease_saved_cards_${userId}`;

const loadCards = (userId: string): SavedCard[] => {
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    return raw ? (JSON.parse(raw) as SavedCard[]) : [];
  } catch {
    return [];
  }
};

const SavedCardsPage = () => {
  const { currentUser } = useAuth();
  const { showToast } = useCustomToast();

  const userId = currentUser?.id ?? "guest";
  const [cards, setCards] = useState<SavedCard[]>(() => loadCards(userId));
  const [showForm, setShowForm] = useState(false);
  const [label, setLabel] = useState("");
  const [last4, setLast4] = useState("");
  const [expiry, setExpiry] = useState("");
  const [network, setNetwork] = useState<SavedCard["network"]>("VISA");

  const persistCards = (next: SavedCard[]) => {
    setCards(next);
    localStorage.setItem(getStorageKey(userId), JSON.stringify(next));
  };

  const handleAddCard = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!/^\d{4}$/.test(last4.trim()) || !expiry.trim()) {
      showToast(
        "Invalid card details",
        "Enter the last 4 digits and expiry (MM/YY).",
        "warning",
      );
      return;
    }

    const nextCard: SavedCard = {
      id: `card-${Date.now()}`,
      label: label.trim() || `${network} Card`,
      last4: last4.trim(),
      expiry: expiry.trim(),
      network,
    };

    persistCards([nextCard, ...cards]);
    setLabel("");
    setLast4("");
    setExpiry("");
    setShowForm(false);
    showToast("Card saved", "Your card preference has been added.", "success");
  };

  const handleRemove = (cardId: string) => {
    persistCards(cards.filter((card) => card.id !== cardId));
    showToast("Card removed", "The saved card was removed.", "info");
  };

  return (
    <AccountLayout>
      <div className="account-panel">
        <div className="account-panel-header">
          <h1 className="account-panel-title">Saved Cards</h1>
          <button
            type="button"
            className="acct-btn acct-btn-outline-accent acct-btn-sm"
            onClick={() => setShowForm((prev) => !prev)}
          >
            {showForm ? "CANCEL" : "+ ADD CARD"}
          </button>
        </div>

        {showForm ? (
          <form onSubmit={handleAddCard} className="account-subform">
            <p className="account-subform-note">
              Store only the nickname, network, expiry, and last 4 digits for
              demo checkout. Never enter full card numbers or CVVs.
            </p>
            <div className="acct-form-grid-4">
              <input
                type="text"
                className="acct-input acct-input-sm"
                placeholder="Card label (e.g. HDFC Personal)"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
              />
              <input
                type="text"
                maxLength={4}
                className="acct-input acct-input-sm"
                placeholder="Last 4 digits"
                value={last4}
                onChange={(e) => setLast4(e.target.value.replace(/\D/g, ""))}
              />
              <input
                type="text"
                className="acct-input acct-input-sm"
                placeholder="MM/YY"
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
              />
              <select
                className="acct-select acct-select-sm"
                value={network}
                onChange={(e) =>
                  setNetwork(e.target.value as SavedCard["network"])
                }
              >
                <option value="VISA">VISA</option>
                <option value="MASTERCARD">MASTERCARD</option>
                <option value="RUPAY">RUPAY</option>
              </select>
            </div>
            <div className="account-subform-actions">
              <button type="submit" className="acct-btn acct-btn-dark acct-btn-sm">
                SAVE CARD
              </button>
            </div>
          </form>
        ) : null}

        {cards.length === 0 ? (
          <div className="account-empty">
            <i
              className="bi bi-credit-card account-empty-icon"
              aria-hidden="true"
            />
            <p className="account-empty-title">No saved cards yet</p>
            <p className="account-empty-text">
              Save your preferred card details for faster checkout.
            </p>
          </div>
        ) : (
          cards.map((card) => (
            <div key={card.id} className="account-item-row">
              <div>
                <div className="account-item-title">{card.label}</div>
                <div className="account-item-meta">
                  {card.network} •••• {card.last4} · Expires {card.expiry}
                </div>
              </div>
              <button
                type="button"
                className="acct-btn-text-danger"
                onClick={() => handleRemove(card.id)}
              >
                REMOVE
              </button>
            </div>
          ))
        )}
      </div>
    </AccountLayout>
  );
};

export default SavedCardsPage;