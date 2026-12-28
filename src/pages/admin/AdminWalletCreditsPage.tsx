import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import AdminTablePagination from "../../components/admin/AdminTablePagination";
import Loader from "../../components/common/Loader";
import ResponsiveCalendar from "../../components/common/ResponsiveCalendar";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useAdminTablePagination } from "../../hooks/useAdminTablePagination";
import { useAuth } from "../../context/useAuth";
import { walletService } from "../../services/walletService";
import type {
  WalletTransaction,
  WalletTransactionSource,
  WalletTransactionType,
} from "../../types/wallet";
import { formatCurrency } from "../../utils/currencyFormatter";
import "../../styles/adminPortal.css";

interface WalletCreditFormValues {
  userId: string;
  type: WalletTransactionType;
  source: WalletTransactionSource;
  amount: string;
  description: string;
  expiresAt: string;
  adminRemarks: string;
}

const initialFormValues: WalletCreditFormValues = {
  userId: "",
  type: "CREDIT",
  source: "PROMOTION",
  amount: "",
  description: "",
  expiresAt: "",
  adminRemarks: "",
};

const walletSources: WalletTransactionSource[] = [
  "PROMOTION",
  "STORE_CREDIT",
  "ADMIN_ADJUSTMENT",
];

const typeOptions = [
  { value: "CREDIT", label: "Credit" },
  { value: "DEBIT", label: "Debit" },
];

const sourceFormOptions = walletSources.map((source) => ({
  value: source,
  label: source.replace("_", " "),
}));

const sourceFilterOptions = [
  { value: "", label: "All Sources" },
  ...[...walletSources, "REFUND", "ORDER_PAYMENT"].map((source) => ({
    value: source,
    label: source.replace("_", " "),
  })),
];

const AdminWalletCreditsPage = () => {
  const { currentUser } = useAuth();

  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [formValues, setFormValues] =
    useState<WalletCreditFormValues>(initialFormValues);
  const [searchText, setSearchText] = useState<string>("");
  const [sourceFilter, setSourceFilter] = useState<
    WalletTransactionSource | ""
  >("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const loadTransactions = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const data = await walletService.getTransactions();

      setTransactions(
        data.sort(
          (first, second) =>
            new Date(second.createdAt).getTime() -
            new Date(first.createdAt).getTime()
        )
      );
    } catch {
      setErrorMessage(
        "Unable to load wallet transactions. Please make sure JSON Server is running."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadTransactions();
  }, []);

  const filteredTransactions = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return transactions.filter((transaction) => {
      const matchesSource =
        !sourceFilter || transaction.source === sourceFilter;

      const searchableText = [
        transaction.transactionId,
        transaction.userId,
        transaction.type,
        transaction.source,
        transaction.description,
        transaction.adminRemarks,
        transaction.orderId,
        transaction.refundId,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesSource && (!query || searchableText.includes(query));
    });
  }, [transactions, searchText, sourceFilter]);

  const {
    currentPage,
    itemsPerPage,
    paginatedItems: paginatedTransactions,
    setCurrentPage,
    setItemsPerPage,
  } = useAdminTablePagination({
    items: filteredTransactions,
    defaultItemsPerPage: 10,
    resetDependencies: [searchText, sourceFilter],
  });

  const totalCreditAmount = useMemo(() => {
    return transactions
      .filter((transaction) => transaction.type === "CREDIT")
      .reduce((sum, transaction) => sum + transaction.amount, 0);
  }, [transactions]);

  const totalDebitAmount = useMemo(() => {
    return transactions
      .filter((transaction) => transaction.type === "DEBIT")
      .reduce((sum, transaction) => sum + transaction.amount, 0);
  }, [transactions]);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ): void => {
    const { name, value } = event.target;

    setFormValues((previousValues) => ({
      ...previousValues,
      [name]: value,
    }));

    setErrorMessage("");
    setSuccessMessage("");
  };

  const validateForm = (): boolean => {
    if (!formValues.userId.trim()) {
      setErrorMessage("Please enter a user ID.");
      return false;
    }

    if (!formValues.amount || Number(formValues.amount) <= 0) {
      setErrorMessage("Please enter a valid wallet amount.");
      return false;
    }

    if (!formValues.description.trim()) {
      setErrorMessage("Please enter a description.");
      return false;
    }

    return true;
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

      const createdTransaction = await walletService.createTransaction({
        transactionId: `WAL-${Date.now()}`,
        userId: formValues.userId.trim(),
        type: formValues.type,
        source: formValues.source,
        amount: Number(formValues.amount),
        description: formValues.description.trim(),
        createdAt: new Date().toISOString(),
        expiresAt: formValues.expiresAt || undefined,
        createdBy: currentUser?.id,
        adminRemarks: formValues.adminRemarks.trim() || undefined,
      });

      setTransactions((previousTransactions) => [
        createdTransaction,
        ...previousTransactions,
      ]);

      setFormValues(initialFormValues);
      setSuccessMessage("Wallet transaction created successfully.");
    } catch {
      setErrorMessage("Unable to create wallet transaction.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <Loader message="Loading wallet credits..." />;
  }

  return (
    <div className="myn-seller-wrap">
      <header className="myn-seller-header">
        <div>
          <h1 className="myn-seller-title">Wallet Credits</h1>
          <p className="myn-seller-subtitle">
            Issue promotional credits, store credits, and manual wallet
            adjustments.
          </p>
        </div>

        <button
          type="button"
          className="myn-seller-btn-outline"
          onClick={() => void loadTransactions()}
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

      <section className="myn-admin-kpi-grid">
        <div className="myn-admin-kpi-tile">
          <span className="myn-admin-kpi-tile-label">Total Credits</span>
          <strong
            className="myn-admin-kpi-tile-val"
            style={{ color: "#03a685" }}
          >
            {formatCurrency(totalCreditAmount)}
          </strong>
        </div>

        <div className="myn-admin-kpi-tile">
          <span className="myn-admin-kpi-tile-label">Total Debits</span>
          <strong
            className="myn-admin-kpi-tile-val"
            style={{ color: "#ff3f6c" }}
          >
            {formatCurrency(totalDebitAmount)}
          </strong>
        </div>

        <div className="myn-admin-kpi-tile">
          <span className="myn-admin-kpi-tile-label">Transactions</span>
          <strong className="myn-admin-kpi-tile-val">
            {transactions.length}
          </strong>
        </div>
      </section>

      <section className="myn-seller-panel" style={{ marginBottom: 18 }}>
        <div className="myn-admin-panel-head">
          <h2 className="myn-admin-panel-title">Create Wallet Adjustment</h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="myn-admin-form-grid">
            <div className="myn-admin-field">
              <label className="myn-admin-label">User ID</label>
              <input
                name="userId"
                className="myn-admin-input"
                value={formValues.userId}
                onChange={handleChange}
                placeholder="user-001"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Type</label>
              <ResponsiveDropdown
                value={formValues.type}
                options={typeOptions}
                onChange={(nextValue) => {
                  setFormValues((previousValues) => ({
                    ...previousValues,
                    type: nextValue as WalletTransactionType,
                  }));
                  setErrorMessage("");
                  setSuccessMessage("");
                }}
                ariaLabel="Wallet transaction type"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Source</label>
              <ResponsiveDropdown
                value={formValues.source}
                options={sourceFormOptions}
                onChange={(nextValue) => {
                  setFormValues((previousValues) => ({
                    ...previousValues,
                    source: nextValue as WalletTransactionSource,
                  }));
                  setErrorMessage("");
                  setSuccessMessage("");
                }}
                ariaLabel="Wallet transaction source"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Amount</label>
              <input
                name="amount"
                type="number"
                min={1}
                className="myn-admin-input"
                value={formValues.amount}
                onChange={handleChange}
                placeholder="500"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Expiry</label>
              <ResponsiveCalendar
                value={formValues.expiresAt}
                onChange={(nextValue) => {
                  setFormValues((previousValues) => ({
                    ...previousValues,
                    expiresAt: nextValue,
                  }));
                  setErrorMessage("");
                  setSuccessMessage("");
                }}
                placeholder="Optional expiry date"
                ariaLabel="Wallet credit expiry date"
              />
            </div>

            <div className="myn-admin-field myn-admin-col-2">
              <label className="myn-admin-label">Description</label>
              <input
                name="description"
                className="myn-admin-input"
                value={formValues.description}
                onChange={handleChange}
                placeholder="Promotional wallet credit"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Admin Remarks</label>
              <input
                name="adminRemarks"
                className="myn-admin-input"
                value={formValues.adminRemarks}
                onChange={handleChange}
                placeholder="Optional internal note"
              />
            </div>
          </div>

          <div
            className="myn-admin-form-actions"
            style={{ justifyContent: "flex-end" }}
          >
            <button
              type="submit"
              className="myn-seller-btn-primary"
              disabled={isSaving}
            >
              <i className="bi bi-plus-circle" aria-hidden="true" />
              {isSaving ? "Saving..." : "Create Transaction"}
            </button>
          </div>
        </form>
      </section>

      <section className="myn-seller-panel">
        <div className="myn-admin-panel-head">
          <h2 className="myn-admin-panel-title">Wallet Ledger</h2>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input
              className="myn-admin-input myn-admin-search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Search wallet transactions..."
            />

            <div style={{ minWidth: 180 }}>
              <ResponsiveDropdown
                value={sourceFilter}
                options={sourceFilterOptions}
                onChange={(nextValue) =>
                  setSourceFilter(nextValue as WalletTransactionSource | "")
                }
                ariaLabel="Filter wallet source"
              />
            </div>
          </div>
        </div>

        <div className="myn-seller-table-wrap">
          <table className="myn-seller-table">
            <thead>
              <tr>
                <th>Transaction</th>
                <th>User</th>
                <th>Type</th>
                <th>Source</th>
                <th>Amount</th>
                <th>Expiry</th>
              </tr>
            </thead>

            <tbody>
              {paginatedTransactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td>
                    <p className="myn-seller-cell-title">
                      {transaction.transactionId}
                    </p>
                    <p className="myn-seller-cell-meta">
                      {transaction.description}
                    </p>
                    <p className="myn-seller-cell-meta">
                      {new Date(transaction.createdAt).toLocaleString("en-IN")}
                    </p>
                  </td>

                  <td>{transaction.userId}</td>

                  <td>
                    <span
                      className={`myn-seller-pill ${
                        transaction.type === "CREDIT"
                          ? "is-success"
                          : "is-danger"
                      }`}
                    >
                      {transaction.type}
                    </span>
                  </td>

                  <td>{transaction.source.replace("_", " ")}</td>

                  <td>
                    <strong
                      style={{
                        color:
                          transaction.type === "CREDIT"
                            ? "#03a685"
                            : "#d92d55",
                      }}
                    >
                      {transaction.type === "CREDIT" ? "+" : "-"}
                      {formatCurrency(transaction.amount)}
                    </strong>
                  </td>

                  <td className="myn-seller-cell-meta">
                    {transaction.expiresAt
                      ? new Date(transaction.expiresAt).toLocaleDateString(
                          "en-IN"
                        )
                      : "No expiry"}
                  </td>
                </tr>
              ))}

              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <p className="myn-seller-empty">
                      No wallet transactions found.
                    </p>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <AdminTablePagination
          totalItems={filteredTransactions.length}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
          itemLabel="transactions"
        />
      </section>
    </div>
  );
};

export default AdminWalletCreditsPage;