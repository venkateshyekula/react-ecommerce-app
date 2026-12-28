import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import AdminTableActions from "../../components/admin/AdminTableActions";
import AdminTablePagination from "../../components/admin/AdminTablePagination";
import { useAdminTablePagination } from "../../hooks/useAdminTablePagination";
import { useToast } from "../../context/useToast";
import { couponService } from "../../services/couponService";
import type {
  Coupon,
  CouponDiscountType,
  CouponRedemption,
  CreateCouponPayload,
  UpdateCouponPayload,
} from "../../types/coupon";
import { formatCurrency } from "../../utils/currencyFormatter";
import "../../styles/adminPortal.css";
import ResponsiveCalendar from "../../components/common/ResponsiveCalendar";

interface CouponFormValues {
  code: string;
  title: string;
  description: string;
  discountType: CouponDiscountType;
  discountValue: string;
  minCartValue: string;
  maxDiscountAmount: string;
  usageLimit: string;
  perUserLimit: string;
  isActive: boolean;
  validFrom: string;
  validUntil: string;
}

const initialFormValues: CouponFormValues = {
  code: "",
  title: "",
  description: "",
  discountType: "PERCENTAGE",
  discountValue: "",
  minCartValue: "",
  maxDiscountAmount: "",
  usageLimit: "",
  perUserLimit: "",
  isActive: true,
  validFrom: "",
  validUntil: "",
};

const discountTypeOptions: Array<{
  value: CouponDiscountType;
  label: string;
}> = [
  { value: "PERCENTAGE", label: "Percentage" },
  { value: "FLAT", label: "Flat" },
  { value: "FREE_SHIPPING", label: "Free Shipping" },
];

const toDateInputValue = (dateValue: string): string => {
  if (!dateValue) {
    return "";
  }

  return dateValue.slice(0, 10);
};

const AdminCouponsPage = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [redemptions, setRedemptions] = useState<CouponRedemption[]>([]);
  const [formValues, setFormValues] =
    useState<CouponFormValues>(initialFormValues);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [searchText, setSearchText] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [updatingCouponId, setUpdatingCouponId] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const { showToast } = useToast();

  const loadData = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const [couponList, redemptionList] = await Promise.all([
        couponService.getCoupons(),
        couponService.getRedemptions(),
      ]);

      setCoupons(couponList);
      setRedemptions(redemptionList);
    } catch {
      setErrorMessage(
        "Unable to load coupon dashboard. Please make sure JSON Server is running.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const filteredCoupons = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return coupons.filter((coupon) => {
      return (
        !query ||
        coupon.code.toLowerCase().includes(query) ||
        coupon.title.toLowerCase().includes(query) ||
        coupon.description.toLowerCase().includes(query)
      );
    });
  }, [coupons, searchText]);

  const {
    currentPage,
    itemsPerPage,
    paginatedItems: paginatedCoupons,
    setCurrentPage,
    setItemsPerPage,
  } = useAdminTablePagination({
    items: filteredCoupons,
    defaultItemsPerPage: 5,
    resetDependencies: [searchText],
  });

  const totalCouponDiscount = useMemo(() => {
    return redemptions.reduce(
      (sum, redemption) => sum + redemption.discountAmount,
      0,
    );
  }, [redemptions]);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ): void => {
    const { name, value, type } = event.target;

    const checked =
      type === "checkbox" ? (event.target as HTMLInputElement).checked : false;

    setFormValues((previousValues) => ({
      ...previousValues,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrorMessage("");
    setSuccessMessage("");
  };

  const resetForm = (): void => {
    setFormValues(initialFormValues);
    setEditingCoupon(null);
  };

  const validateForm = (): boolean => {
    if (!formValues.code.trim()) {
      setErrorMessage("Coupon code is required.");
      return false;
    }

    if (!formValues.title.trim()) {
      setErrorMessage("Coupon title is required.");
      return false;
    }

    if (!formValues.description.trim()) {
      setErrorMessage("Coupon description is required.");
      return false;
    }

    if (!formValues.validFrom || !formValues.validUntil) {
      setErrorMessage("Valid from and valid until dates are required.");
      return false;
    }

    if (new Date(formValues.validFrom) > new Date(formValues.validUntil)) {
      setErrorMessage("Valid from date cannot be after valid until date.");
      return false;
    }

    const discountValue = Number(formValues.discountValue || 0);

    if (formValues.discountType !== "FREE_SHIPPING" && discountValue <= 0) {
      setErrorMessage("Discount value must be greater than zero.");
      return false;
    }

    if (formValues.discountType === "PERCENTAGE" && discountValue > 100) {
      setErrorMessage("Percentage discount cannot be greater than 100.");
      return false;
    }

    return true;
  };

  const buildPayload = (): CreateCouponPayload => {
    return {
      code: formValues.code.trim().toUpperCase(),
      title: formValues.title.trim(),
      description: formValues.description.trim(),
      discountType: formValues.discountType,
      discountValue:
        formValues.discountType === "FREE_SHIPPING"
          ? 0
          : Number(formValues.discountValue || 0),
      minCartValue: Number(formValues.minCartValue || 0),
      maxDiscountAmount: formValues.maxDiscountAmount
        ? Number(formValues.maxDiscountAmount)
        : undefined,
      usageLimit: formValues.usageLimit
        ? Number(formValues.usageLimit)
        : undefined,
      perUserLimit: formValues.perUserLimit
        ? Number(formValues.perUserLimit)
        : undefined,
      isActive: formValues.isActive,
      validFrom: new Date(formValues.validFrom).toISOString(),
      validUntil: new Date(formValues.validUntil).toISOString(),
    };
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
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

      if (editingCoupon) {
        const updatePayload: UpdateCouponPayload = {
          ...payload,
          updatedAt: new Date().toISOString(),
        };

        const updatedCoupon = await couponService.updateCoupon(
          editingCoupon.id,
          updatePayload,
        );

        setCoupons((previousCoupons) =>
          previousCoupons.map((coupon) =>
            coupon.id === updatedCoupon.id ? updatedCoupon : coupon,
          ),
        );

        setSuccessMessage("Coupon updated successfully.");
      } else {
        const createdCoupon = await couponService.createCoupon(payload);
        setCoupons((previousCoupons) => [createdCoupon, ...previousCoupons]);
        setSuccessMessage("Coupon created successfully.");
      }

      resetForm();
    } catch {
      setErrorMessage("Unable to save coupon. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (coupon: Coupon): void => {
    setEditingCoupon(coupon);
    setFormValues({
      code: coupon.code,
      title: coupon.title,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: String(coupon.discountValue),
      minCartValue: String(coupon.minCartValue),
      maxDiscountAmount: coupon.maxDiscountAmount
        ? String(coupon.maxDiscountAmount)
        : "",
      usageLimit: coupon.usageLimit ? String(coupon.usageLimit) : "",
      perUserLimit: coupon.perUserLimit ? String(coupon.perUserLimit) : "",
      isActive: coupon.isActive,
      validFrom: toDateInputValue(coupon.validFrom),
      validUntil: toDateInputValue(coupon.validUntil),
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleToggleStatus = async (coupon: Coupon): Promise<void> => {
    try {
      setUpdatingCouponId(coupon.id);

      const updatedCoupon = await couponService.updateCoupon(coupon.id, {
        isActive: !coupon.isActive,
        updatedAt: new Date().toISOString(),
      });

      setCoupons((previousCoupons) =>
        previousCoupons.map((existingCoupon) =>
          existingCoupon.id === updatedCoupon.id
            ? updatedCoupon
            : existingCoupon,
        ),
      );
    } catch {
      setErrorMessage("Unable to update coupon status.");
    } finally {
      setUpdatingCouponId("");
    }
  };

  const handleDelete = async (coupon: Coupon): Promise<void> => {
    const shouldDelete = window.confirm(
      `Are you sure you want to delete coupon ${coupon.code}?`,
    );

    if (!shouldDelete) {
      return;
    }

    try {
      setUpdatingCouponId(coupon.id);
      await couponService.deleteCoupon(coupon.id);

      setCoupons((previousCoupons) =>
        previousCoupons.filter(
          (existingCoupon) => existingCoupon.id !== coupon.id,
        ),
      );

      showToast(
        "Coupon deleted",
        "Coupon was deleted successfully.",
        "success",
      );
    } catch {
      showToast("Unable to delete coupon", "Please try again.", "danger");
    } finally {
      setUpdatingCouponId("");
    }
  };

  if (isLoading) {
    return <Loader message="Loading coupon dashboard..." />;
  }

  return (
    <div className="myn-seller-wrap">
      <header className="myn-seller-header">
        <div>
          <h1 className="myn-seller-title">Coupon Management</h1>
          <p className="myn-seller-subtitle">
            Create coupons, manage usage limits, and review redemption history.
          </p>
        </div>

        <button
          type="button"
          className="myn-seller-btn-outline"
          onClick={() => void loadData()}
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
          <span className="myn-admin-kpi-tile-label">Total Coupons</span>
          <strong className="myn-admin-kpi-tile-val">{coupons.length}</strong>
        </div>

        <div className="myn-admin-kpi-tile">
          <span className="myn-admin-kpi-tile-label">Total Redemptions</span>
          <strong className="myn-admin-kpi-tile-val">
            {redemptions.length}
          </strong>
        </div>

        <div className="myn-admin-kpi-tile">
          <span className="myn-admin-kpi-tile-label">Total Discount Given</span>
          <strong
            className="myn-admin-kpi-tile-val"
            style={{ color: "#03a685" }}
          >
            {formatCurrency(totalCouponDiscount)}
          </strong>
        </div>
      </section>

      <section className="myn-seller-panel" style={{ marginBottom: 18 }}>
        <div className="myn-admin-panel-head">
          <h2 className="myn-admin-panel-title">
            {editingCoupon ? "Edit Coupon" : "Create Coupon"}
          </h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="myn-admin-form-grid">
            <div className="myn-admin-field">
              <label className="myn-admin-label">Code</label>
              <input
                name="code"
                className="myn-admin-input"
                style={{ textTransform: "uppercase" }}
                value={formValues.code}
                onChange={handleChange}
                placeholder="WELCOME10"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Title</label>
              <input
                name="title"
                className="myn-admin-input"
                value={formValues.title}
                onChange={handleChange}
                placeholder="Welcome Offer"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Discount Type</label>
              <ResponsiveDropdown
                value={formValues.discountType}
                options={discountTypeOptions}
                onChange={(nextValue) => {
                  setFormValues((previousValues) => ({
                    ...previousValues,
                    discountType: nextValue as CouponDiscountType,
                  }));
                  setErrorMessage("");
                  setSuccessMessage("");
                }}
                ariaLabel="Coupon discount type"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Discount Value</label>
              <input
                name="discountValue"
                type="number"
                className="myn-admin-input"
                value={formValues.discountValue}
                onChange={handleChange}
                disabled={formValues.discountType === "FREE_SHIPPING"}
                placeholder="10"
              />
            </div>

            <div className="myn-admin-field myn-admin-col-4">
              <label className="myn-admin-label">Description</label>
              <textarea
                name="description"
                className="myn-admin-textarea"
                rows={2}
                value={formValues.description}
                onChange={handleChange}
                placeholder="Describe this coupon"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Min Cart Value</label>
              <input
                name="minCartValue"
                type="number"
                className="myn-admin-input"
                value={formValues.minCartValue}
                onChange={handleChange}
                placeholder="999"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Max Discount</label>
              <input
                name="maxDiscountAmount"
                type="number"
                className="myn-admin-input"
                value={formValues.maxDiscountAmount}
                onChange={handleChange}
                placeholder="500"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Usage Limit</label>
              <input
                name="usageLimit"
                type="number"
                className="myn-admin-input"
                value={formValues.usageLimit}
                onChange={handleChange}
                placeholder="100"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Per User Limit</label>
              <input
                name="perUserLimit"
                type="number"
                className="myn-admin-input"
                value={formValues.perUserLimit}
                onChange={handleChange}
                placeholder="1"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Valid From</label>
              <ResponsiveCalendar
                value={formValues.validFrom}
                maxDate={formValues.validUntil || undefined}
                onChange={(nextValue) => {
                  setFormValues((previousValues) => ({
                    ...previousValues,
                    validFrom: nextValue,
                  }));
                  setErrorMessage("");
                  setSuccessMessage("");
                }}
                placeholder="Pick start date"
                ariaLabel="Valid from date"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Valid Until</label>
              <ResponsiveCalendar
                value={formValues.validUntil}
                minDate={formValues.validFrom || undefined}
                onChange={(nextValue) => {
                  setFormValues((previousValues) => ({
                    ...previousValues,
                    validUntil: nextValue,
                  }));
                  setErrorMessage("");
                  setSuccessMessage("");
                }}
                placeholder="Pick end date"
                ariaLabel="Valid until date"
              />
            </div>

            <div
              className="myn-admin-field"
              style={{ justifyContent: "flex-end" }}
            >
              <label className="myn-admin-check" htmlFor="couponIsActive">
                <input
                  id="couponIsActive"
                  name="isActive"
                  type="checkbox"
                  checked={formValues.isActive}
                  onChange={handleChange}
                />
                <span>Active Coupon</span>
              </label>
            </div>

            <div
              className="myn-admin-field"
              style={{ justifyContent: "flex-end" }}
            >
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="submit"
                  className="myn-seller-btn-primary"
                  disabled={isSaving}
                >
                  {isSaving ? "Saving..." : editingCoupon ? "Update" : "Create"}
                </button>

                {editingCoupon ? (
                  <button
                    type="button"
                    className="myn-seller-btn-outline"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </form>
      </section>

      <section className="myn-seller-panel" style={{ marginBottom: 18 }}>
        <div className="myn-admin-panel-head">
          <h2 className="myn-admin-panel-title">Coupons</h2>

          <input
            className="myn-admin-input myn-admin-search"
            placeholder="Search coupons..."
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
        </div>

        <div className="myn-seller-table-wrap">
          <table className="myn-seller-table">
            <thead>
              <tr>
                <th>Coupon</th>
                <th>Discount</th>
                <th>Min Cart</th>
                <th>Usage</th>
                <th>Validity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {paginatedCoupons.map((coupon) => (
                <tr key={coupon.id}>
                  <td>
                    <p className="myn-seller-cell-title">{coupon.code}</p>
                    <p className="myn-seller-cell-meta">{coupon.title}</p>
                  </td>

                  <td>
                    <strong>
                      {coupon.discountType === "PERCENTAGE"
                        ? `${coupon.discountValue}%`
                        : coupon.discountType === "FLAT"
                          ? formatCurrency(coupon.discountValue)
                          : "Free Shipping"}
                    </strong>
                  </td>

                  <td>{formatCurrency(coupon.minCartValue)}</td>

                  <td>
                    {coupon.usedCount}
                    {coupon.usageLimit ? ` / ${coupon.usageLimit}` : ""}
                  </td>

                  <td>
                    <p className="myn-seller-cell-title">
                      {new Date(coupon.validFrom).toLocaleDateString("en-IN")}
                    </p>
                    <p className="myn-seller-cell-meta">
                      to{" "}
                      {new Date(coupon.validUntil).toLocaleDateString("en-IN")}
                    </p>
                  </td>

                  <td>
                    <span
                      className={`myn-seller-pill ${
                        coupon.isActive ? "is-success" : "is-info"
                      }`}
                    >
                      {coupon.isActive ? "ACTIVE" : "INACTIVE"}
                    </span>
                  </td>

                  <td>
                    <AdminTableActions
                      itemName={`coupon ${coupon.code}`}
                      isActive={coupon.isActive}
                      isLoading={updatingCouponId === coupon.id}
                      onEdit={() => handleEdit(coupon)}
                      onToggleStatus={() => void handleToggleStatus(coupon)}
                      onDelete={() => void handleDelete(coupon)}
                    />
                  </td>
                </tr>
              ))}

              {filteredCoupons.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <p className="myn-seller-empty">No coupons found.</p>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <AdminTablePagination
          totalItems={filteredCoupons.length}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
          itemLabel="coupons"
        />
      </section>

      <section className="myn-seller-panel">
        <div className="myn-admin-panel-head">
          <h2 className="myn-admin-panel-title">Recent Coupon Redemptions</h2>
        </div>

        {redemptions.length === 0 ? (
          <p className="myn-seller-empty">No coupon redemptions found.</p>
        ) : (
          <div className="myn-seller-table-wrap">
            <table className="myn-seller-table">
              <thead>
                <tr>
                  <th>Coupon</th>
                  <th>User</th>
                  <th>Order</th>
                  <th>Discount</th>
                  <th>Redeemed At</th>
                </tr>
              </thead>

              <tbody>
                {redemptions.slice(0, 10).map((redemption) => (
                  <tr key={redemption.id}>
                    <td>
                      <strong>{redemption.couponCode}</strong>
                    </td>
                    <td>{redemption.userId}</td>
                    <td>{redemption.orderId}</td>
                    <td>
                      <strong style={{ color: "#03a685" }}>
                        {formatCurrency(redemption.discountAmount)}
                      </strong>
                    </td>
                    <td className="myn-seller-cell-meta">
                      {new Date(redemption.redeemedAt).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminCouponsPage;
