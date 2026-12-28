import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Loader from "../../components/common/Loader";
import { rewardService } from "../../services/rewardService";
import type { RewardRule } from "../../types/rewards";
import "../../styles/adminPortal.css";

const initialFormValues = {
  ruleName: "Default Rewards Rule",
  earnPointsPerAmount: "10",
  earnAmountThreshold: "100",
  redeemPointValue: "0.25",
  minRedeemPoints: "100",
  maxRedeemPointsPerOrder: "5000",
  expiryDays: "365",
  active: true,
};

const AdminRewardRulesPage = () => {
  const [rules, setRules] = useState<RewardRule[]>([]);
  const [formValues, setFormValues] = useState(initialFormValues);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const loadRules = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const data = await rewardService.getRules();
      setRules(data);
    } catch {
      setErrorMessage("Unable to load reward rules.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadRules();
  }, []);

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const { name, value, type, checked } = event.target;

    setFormValues((previousValues) => ({
      ...previousValues,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();

    if (!formValues.ruleName.trim()) {
      setErrorMessage("Please enter rule name.");
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage("");
      setSuccessMessage("");

      const createdRule = await rewardService.createRule({
        ruleName: formValues.ruleName.trim(),
        earnPointsPerAmount: Number(formValues.earnPointsPerAmount),
        earnAmountThreshold: Number(formValues.earnAmountThreshold),
        redeemPointValue: Number(formValues.redeemPointValue),
        minRedeemPoints: Number(formValues.minRedeemPoints),
        maxRedeemPointsPerOrder: Number(formValues.maxRedeemPointsPerOrder),
        expiryDays: Number(formValues.expiryDays),
        active: formValues.active,
      });

      setRules((previousRules) => [createdRule, ...previousRules]);
      setSuccessMessage("Reward rule created successfully.");
    } catch {
      setErrorMessage("Unable to create reward rule.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleRule = async (rule: RewardRule): Promise<void> => {
    try {
      const updatedRule = await rewardService.updateRule(rule.id, {
        active: !rule.active,
      });

      setRules((previousRules) =>
        previousRules.map((existingRule) =>
          existingRule.id === updatedRule.id ? updatedRule : existingRule
        )
      );
    } catch {
      setErrorMessage("Unable to update rule.");
    }
  };

  if (isLoading) {
    return <Loader message="Loading reward rules..." />;
  }

  return (
    <div className="myn-seller-wrap">
      <header className="myn-seller-header">
        <div>
          <h1 className="myn-seller-title">Reward Rules</h1>
          <p className="myn-seller-subtitle">
            Configure how customers earn and redeem loyalty points.
          </p>
        </div>

        <button
          type="button"
          className="myn-seller-btn-outline"
          onClick={() => void loadRules()}
        >
          <i className="bi bi-arrow-repeat" aria-hidden="true" />
          Refresh
        </button>
      </header>

      {errorMessage ? (
        <div className="myn-seller-alert" role="alert">
          {errorMessage}
        </div>
      ) : null}

      {successMessage ? (
        <div className="myn-admin-alert-success" role="status">
          {successMessage}
        </div>
      ) : null}

      <section className="myn-seller-panel" style={{ marginBottom: 18 }}>
        <div className="myn-admin-panel-head">
          <h2 className="myn-admin-panel-title">Create Reward Rule</h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="myn-admin-form-grid">
            <div className="myn-admin-field myn-admin-col-2">
              <label className="myn-admin-label">Rule Name</label>
              <input
                name="ruleName"
                className="myn-admin-input"
                value={formValues.ruleName}
                onChange={handleChange}
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Earn Points</label>
              <input
                name="earnPointsPerAmount"
                type="number"
                className="myn-admin-input"
                value={formValues.earnPointsPerAmount}
                onChange={handleChange}
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Per Amount (&#8377;)</label>
              <input
                name="earnAmountThreshold"
                type="number"
                className="myn-admin-input"
                value={formValues.earnAmountThreshold}
                onChange={handleChange}
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Point Value (&#8377;)</label>
              <input
                name="redeemPointValue"
                type="number"
                step="0.01"
                className="myn-admin-input"
                value={formValues.redeemPointValue}
                onChange={handleChange}
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Expiry Days</label>
              <input
                name="expiryDays"
                type="number"
                className="myn-admin-input"
                value={formValues.expiryDays}
                onChange={handleChange}
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Min Redeem Points</label>
              <input
                name="minRedeemPoints"
                type="number"
                className="myn-admin-input"
                value={formValues.minRedeemPoints}
                onChange={handleChange}
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Max Redeem / Order</label>
              <input
                name="maxRedeemPointsPerOrder"
                type="number"
                className="myn-admin-input"
                value={formValues.maxRedeemPointsPerOrder}
                onChange={handleChange}
              />
            </div>
          </div>

          <div
            className="myn-admin-form-actions"
            style={{ justifyContent: "space-between" }}
          >
            <label className="myn-admin-check" htmlFor="activeRewardRule">
              <input
                id="activeRewardRule"
                name="active"
                type="checkbox"
                checked={formValues.active}
                onChange={handleChange}
              />
              <span>Active</span>
            </label>

            <button
              type="submit"
              className="myn-seller-btn-primary"
              disabled={isSaving}
            >
              {isSaving ? "Creating..." : "Create Rule"}
            </button>
          </div>
        </form>
      </section>

      <section className="myn-seller-panel">
        <div className="myn-admin-panel-head">
          <h2 className="myn-admin-panel-title">Reward Rules</h2>
        </div>

        <div className="myn-seller-table-wrap">
          <table className="myn-seller-table">
            <thead>
              <tr>
                <th>Rule</th>
                <th>Earn</th>
                <th>Redeem Value</th>
                <th>Expiry</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {rules.map((rule) => (
                <tr key={rule.id}>
                  <td>
                    <strong>{rule.ruleName}</strong>
                  </td>

                  <td>
                    {rule.earnPointsPerAmount} pts / &#8377;
                    {rule.earnAmountThreshold}
                  </td>

                  <td>&#8377;{rule.redeemPointValue} per point</td>

                  <td>{rule.expiryDays} days</td>

                  <td>
                    <span
                      className={`myn-seller-pill ${
                        rule.active ? "is-success" : "is-info"
                      }`}
                    >
                      {rule.active ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      className={
                        rule.active
                          ? "myn-seller-btn-outline"
                          : "myn-seller-btn-primary"
                      }
                      onClick={() => void handleToggleRule(rule)}
                    >
                      {rule.active ? "Disable" : "Enable"}
                    </button>
                  </td>
                </tr>
              ))}

              {rules.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <p className="myn-seller-empty">No reward rules found.</p>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminRewardRulesPage;