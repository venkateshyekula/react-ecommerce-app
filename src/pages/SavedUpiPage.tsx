import { useState, type FormEvent } from "react";
import AccountLayout from "../components/layout/AccountLayout";
import { useAuth } from "../context/useAuth";
import { useCustomToast } from "../context/useCustomToast";

interface SavedUpi {
  id: string;
  vpa: string;
  label: string;
}

const getStorageKey = (userId: string) => `shopease_saved_upi_${userId}`;

const loadUpis = (userId: string): SavedUpi[] => {
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    return raw ? (JSON.parse(raw) as SavedUpi[]) : [];
  } catch {
    return [];
  }
};

const SavedUpiPage = () => {
  const { currentUser } = useAuth();
  const { showToast } = useCustomToast();

  const userId = currentUser?.id ?? "guest";
  const [upis, setUpis] = useState<SavedUpi[]>(() => loadUpis(userId));
  const [vpa, setVpa] = useState("");
  const [label, setLabel] = useState("");

  const persistUpis = (next: SavedUpi[]) => {
    setUpis(next);
    localStorage.setItem(getStorageKey(userId), JSON.stringify(next));
  };

  const handleAdd = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = vpa.trim().toLowerCase();
    if (!/^[\w.-]+@[\w.-]+$/.test(trimmed)) {
      showToast(
        "Invalid UPI ID",
        "Enter a valid UPI ID such as name@okaxis.",
        "warning",
      );
      return;
    }

    persistUpis([
      {
        id: `upi-${Date.now()}`,
        vpa: trimmed,
        label: label.trim() || "UPI ID",
      },
      ...upis,
    ]);
    setVpa("");
    setLabel("");
    showToast("UPI ID saved", "Added to your saved UPI list.", "success");
  };

  const handleRemove = (id: string) => {
    persistUpis(upis.filter((item) => item.id !== id));
    showToast("UPI ID removed", "The saved UPI ID was removed.", "info");
  };

  return (
    <AccountLayout>
      <div className="account-panel">
        <div className="account-panel-header">
          <h1 className="account-panel-title">Saved UPI</h1>
        </div>

        <form onSubmit={handleAdd} className="acct-form-grid-3">
          <input
            type="text"
            className="acct-input acct-input-sm"
            placeholder="UPI ID (e.g. name@okaxis)"
            value={vpa}
            onChange={(e) => setVpa(e.target.value)}
          />
          <input
            type="text"
            className="acct-input acct-input-sm"
            placeholder="Label (optional)"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <button type="submit" className="acct-btn acct-btn-dark acct-btn-sm">
            SAVE UPI
          </button>
        </form>

        {upis.length === 0 ? (
          <div className="account-empty">
            <i className="bi bi-phone account-empty-icon" aria-hidden="true" />
            <p className="account-empty-title">No saved UPI IDs</p>
            <p className="account-empty-text">
              Add a UPI ID for quick checkout.
            </p>
          </div>
        ) : (
          upis.map((item) => (
            <div key={item.id} className="account-item-row">
              <div>
                <div className="account-item-title">{item.vpa}</div>
                <div className="account-item-meta">{item.label}</div>
              </div>
              <button
                type="button"
                className="acct-btn-text-danger"
                onClick={() => handleRemove(item.id)}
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

export default SavedUpiPage;