import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent
} from "react";
import AdminTableActions from "../../components/admin/AdminTableActions";
import AdminTablePagination from "../../components/admin/AdminTablePagination";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useAdminTablePagination } from "../../hooks/useAdminTablePagination";
import { returnPolicyService } from "../../services/returnPolicyService";
import type { ProductCategory } from "../../types/product";
import type {
  CreateReturnPolicyRuleInput,
  ReturnPolicyRule
} from "../../types/returnPolicy";

interface ReturnRuleFormValues {
  category: ProductCategory | "";
  returnWindowDays: string;
  returnable: boolean;
  replacementAllowed: boolean;
  active: boolean;
}

const productCategories: ProductCategory[] = [
  "Electronics",
  "Clothing",
  "Books",
  "Footwear",
  "Accessories",
  "Men",
  "Women",
  "Kids",
  "Home",
  "Beauty"
];

const categoryDropdownOptions = [
  { value: "", label: "Select Category" },
  ...productCategories.map((category) => ({
    value: category,
    label: category
  }))
];

const initialFormValues: ReturnRuleFormValues = {
  category: "",
  returnWindowDays: "7",
  returnable: true,
  replacementAllowed: true,
  active: true
};

const AdminReturnPolicyRulesPage = () => {
  const [rules, setRules] = useState<ReturnPolicyRule[]>([]);
  const [formValues, setFormValues] =
    useState<ReturnRuleFormValues>(initialFormValues);
  const [editingRule, setEditingRule] = useState<ReturnPolicyRule | null>(null);
  const [searchText, setSearchText] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [updatingId, setUpdatingId] = useState<number | string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const loadRules = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const ruleList = await returnPolicyService.getRules();
      setRules(ruleList);
    } catch {
      setErrorMessage(
        "Unable to load return policy rules. Please make sure JSON Server is running."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadRules();
  }, []);

  const filteredRules = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return rules.filter(
      (rule) => !query || rule.category.toLowerCase().includes(query)
    );
  }, [rules, searchText]);

  const {
    currentPage,
    itemsPerPage,
    paginatedItems: paginatedRules,
    setCurrentPage,
    setItemsPerPage
  } = useAdminTablePagination({
    items: filteredRules,
    defaultItemsPerPage: 5,
    resetDependencies: [searchText]
  });

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const { name, value, type } = event.target;

    const nextValue = type === "checkbox" ? event.target.checked : value;

    setFormValues((previousValues) => ({
      ...previousValues,
      [name]: nextValue
    }));

    setErrorMessage("");
    setSuccessMessage("");
  };

  const resetForm = (): void => {
    setFormValues(initialFormValues);
    setEditingRule(null);
  };

  const validateForm = (): boolean => {
    if (!formValues.category) {
      setErrorMessage("Please select product category.");
      return false;
    }

    if (Number(formValues.returnWindowDays) < 0) {
      setErrorMessage("Return window days cannot be negative.");
      return false;
    }

    const duplicateRule = rules.find(
      (rule) =>
        rule.category === formValues.category &&
        rule.id !== editingRule?.id
    );

    if (duplicateRule) {
      setErrorMessage("Return policy already exists for this category.");
      return false;
    }

    return true;
  };

  const buildPayload = (): CreateReturnPolicyRuleInput => {
    return {
      category: formValues.category as ProductCategory,
      returnWindowDays: Number(formValues.returnWindowDays),
      returnable: formValues.returnable,
      replacementAllowed: formValues.replacementAllowed,
      active: formValues.active
    };
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage("");
      setSuccessMessage("");

      const payload = buildPayload();

      if (editingRule) {
        const updatedRule = await returnPolicyService.updateRule(
          editingRule.id,
          payload
        );

        setRules((previousRules) =>
          previousRules.map((rule) =>
            rule.id === updatedRule.id ? updatedRule : rule
          )
        );

        setSuccessMessage("Return policy rule updated successfully.");
      } else {
        const createdRule = await returnPolicyService.createRule(payload);

        setRules((previousRules) => [createdRule, ...previousRules]);
        setSuccessMessage("Return policy rule created successfully.");
      }

      resetForm();
    } catch {
      setErrorMessage("Unable to save return policy rule.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (rule: ReturnPolicyRule): void => {
    setEditingRule(rule);

    setFormValues({
      category: rule.category,
      returnWindowDays: String(rule.returnWindowDays),
      returnable: rule.returnable,
      replacementAllowed: rule.replacementAllowed,
      active: rule.active
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleStatus = async (rule: ReturnPolicyRule): Promise<void> => {
    try {
      setUpdatingId(rule.id);

      const updatedRule = await returnPolicyService.updateRule(rule.id, {
        active: !rule.active
      });

      setRules((previousRules) =>
        previousRules.map((existingRule) =>
          existingRule.id === updatedRule.id ? updatedRule : existingRule
        )
      );
    } catch {
      setErrorMessage("Unable to update return policy status.");
    } finally {
      setUpdatingId("");
    }
  };

  const handleDelete = async (rule: ReturnPolicyRule): Promise<void> => {
    const shouldDelete = window.confirm(
      `Delete return policy for ${rule.category}?`
    );

    if (!shouldDelete) {
      return;
    }

    try {
      setUpdatingId(rule.id);

      await returnPolicyService.deleteRule(rule.id);

      setRules((previousRules) =>
        previousRules.filter((existingRule) => existingRule.id !== rule.id)
      );

      if (editingRule?.id === rule.id) {
        resetForm();
      }
    } catch {
      setErrorMessage("Unable to delete return policy.");
    } finally {
      setUpdatingId("");
    }
  };

  if (isLoading) {
    return (
      <main className="myn-admin-page">
        <div className="myn-admin-panel myn-admin-empty-panel">
          <Loader message="Loading return policy rules..." />
        </div>
      </main>
    );
  }

  return (
    <main className="myn-admin-page">
      <header className="myn-admin-page-head">
        <div>
          <h1 className="myn-admin-page-title">Return Policy Rules</h1>
          <p className="myn-admin-page-sub">
            Configure category-wise return windows and replacement eligibility.
          </p>
        </div>

        <button
          type="button"
          className="myn-admin-btn myn-admin-btn-outline"
          onClick={() => void loadRules()}
        >
          <i className="bi bi-arrow-repeat" aria-hidden="true" />
          Refresh
        </button>
      </header>

      {errorMessage ? (
        <div className="myn-admin-notice is-error" role="alert">
          <i className="bi bi-exclamation-circle" aria-hidden="true" />
          {errorMessage}
        </div>
      ) : null}

      {successMessage ? (
        <div className="myn-admin-notice is-success" role="alert">
          <i className="bi bi-check-circle" aria-hidden="true" />
          {successMessage}
        </div>
      ) : null}

      <section className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <h2 className="myn-admin-panel-title">
            {editingRule ? "Edit Return Policy" : "Create Return Policy"}
          </h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="myn-admin-form-grid">
            <div className="myn-admin-col-4">
              <label className="myn-admin-label">Category</label>
              <ResponsiveDropdown
                value={formValues.category}
                options={categoryDropdownOptions}
                placeholder="Select Category"
                ariaLabel="Select product category"
                onChange={(value) => {
                  setFormValues((previousValues) => ({
                    ...previousValues,
                    category: value as ProductCategory | ""
                  }));
                  setErrorMessage("");
                  setSuccessMessage("");
                }}
              />
            </div>

            <div className="myn-admin-col-2">
              <label htmlFor="returnWindowDays" className="myn-admin-label">
                Return Days
              </label>
              <input
                id="returnWindowDays"
                name="returnWindowDays"
                type="number"
                min={0}
                className="myn-admin-input"
                value={formValues.returnWindowDays}
                onChange={handleChange}
              />
            </div>

            <div className="myn-admin-col-6">
              <div className="myn-admin-check-row" style={{ height: "100%", alignItems: "flex-end", paddingBottom: 8 }}>
                <label className="myn-admin-check" htmlFor="returnable">
                  <input
                    id="returnable"
                    name="returnable"
                    type="checkbox"
                    checked={formValues.returnable}
                    onChange={handleChange}
                  />
                  <span>Returnable</span>
                </label>

                <label className="myn-admin-check" htmlFor="replacementAllowed">
                  <input
                    id="replacementAllowed"
                    name="replacementAllowed"
                    type="checkbox"
                    checked={formValues.replacementAllowed}
                    onChange={handleChange}
                  />
                  <span>Replacement</span>
                </label>

                <label className="myn-admin-check" htmlFor="returnRuleActive">
                  <input
                    id="returnRuleActive"
                    name="active"
                    type="checkbox"
                    checked={formValues.active}
                    onChange={handleChange}
                  />
                  <span>Active</span>
                </label>
              </div>
            </div>
          </div>

          <div className="myn-admin-form-actions">
            {editingRule ? (
              <button
                type="button"
                className="myn-admin-btn myn-admin-btn-secondary"
                onClick={resetForm}
              >
                Cancel
              </button>
            ) : null}

            <button
              type="submit"
              className="myn-admin-btn myn-admin-btn-primary"
              disabled={isSaving}
            >
              <i
                className={`bi ${
                  isSaving ? "bi-arrow-repeat myn-admin-spin" : "bi-check2-circle"
                }`}
                aria-hidden="true"
              />
              {isSaving
                ? "Saving..."
                : editingRule
                  ? "Update Rule"
                  : "Create Rule"}
            </button>
          </div>
        </form>
      </section>

      <section className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <h2 className="myn-admin-panel-title">Return Policy Rules</h2>

          <input
            type="text"
            className="myn-admin-search"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Search category..."
          />
        </div>

        <div className="myn-admin-table-wrap">
          <table className="myn-admin-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Return Window</th>
                <th>Returnable</th>
                <th>Replacement</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {paginatedRules.map((rule) => (
                <tr key={rule.id}>
                  <td>
                    <span className="myn-admin-cell-main">{rule.category}</span>
                  </td>

                  <td>{rule.returnWindowDays} Days</td>

                  <td>
                    <span
                      className={`myn-admin-pill ${
                        rule.returnable ? "is-success" : "is-muted"
                      }`}
                    >
                      {rule.returnable ? "Yes" : "No"}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`myn-admin-pill ${
                        rule.replacementAllowed ? "is-success" : "is-muted"
                      }`}
                    >
                      {rule.replacementAllowed ? "Yes" : "No"}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`myn-admin-pill ${
                        rule.active ? "is-success" : "is-muted"
                      }`}
                    >
                      {rule.active ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    <AdminTableActions
                      itemName={`return policy for ${rule.category}`}
                      isActive={rule.active}
                      isLoading={updatingId === rule.id}
                      onEdit={() => handleEdit(rule)}
                      onToggleStatus={() => void handleToggleStatus(rule)}
                      onDelete={() => void handleDelete(rule)}
                    />
                  </td>
                </tr>
              ))}

              {filteredRules.length === 0 ? (
                <tr>
                  <td colSpan={6} className="myn-admin-empty-cell">
                    No return policy rules found.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <AdminTablePagination
          totalItems={filteredRules.length}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
          itemLabel="rules"
        />
      </section>
    </main>
  );
};

export default AdminReturnPolicyRulesPage;