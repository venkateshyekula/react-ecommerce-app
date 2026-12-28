import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent
} from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import CustomDatePicker from "../components/common/CustomDatePicker";
import CustomDropdown from "../components/common/CustomDropdown";
import { useCustomToast } from "../components/common/useCustomToast";
import Loader from "../components/common/Loader";
import { useAuth } from "../context/useAuth";
import { addressService } from "../services/addressService";
import { orderService } from "../services/orderService";
import { returnRequestService } from "../services/returnRequestService";
import "../styles/returnRequest.css";
import type { SavedAddress } from "../types/address";
import type { Order, OrderItem } from "../types/order";
import type { ReturnRefundPreference } from "../types/returnRequest";
import { formatCurrency } from "../utils/currencyFormatter";
import {
  calculateReturnRefundAmount,
  pickupSlotOptions,
  returnReasonOptions
} from "../utils/returnWorkflowUtils";

const MAX_COMMENT_LENGTH = 500;

const getRefundNote = (preference: ReturnRefundPreference): string => {
  switch (preference) {
    case "WALLET":
      return "Amount will be credited to your ShopEase Wallet.";
    case "MANUAL_BANK_TRANSFER":
      return "Amount will be transferred to your bank account after verification.";
    case "ORIGINAL_PAYMENT_MODE":
    default:
      return "Amount will be refunded to your original payment method.";
  }
};

const formatAddressTypeLabel = (type: SavedAddress["addressType"]): string => {
  switch (type) {
    case "HOME":
      return "Home";
    case "WORK":
      return "Work";
    case "OTHER":
    default:
      return "Other";
  }
};

const ReturnRequestPage = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { currentUser } = useAuth();
  const { showToast } = useCustomToast();
  const navigate = useNavigate();

  const [order, setOrder] = useState<Order | null>(null);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [returnReason, setReturnReason] = useState<string>(
    returnReasonOptions[0]
  );
  const [customerComment, setCustomerComment] = useState<string>("");
  const [pickupDate, setPickupDate] = useState<string>("");
  const [pickupSlot, setPickupSlot] = useState<string>("");
  const [refundPreference, setRefundPreference] =
    useState<ReturnRefundPreference>("ORIGINAL_PAYMENT_MODE");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Saved Pickup Address Modal State
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedSavedAddress, setSelectedSavedAddress] =
    useState<SavedAddress | null>(null);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState<boolean>(false);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState<boolean>(false);
  const [hasLoadedAddresses, setHasLoadedAddresses] = useState<boolean>(false);
  const [addressLoadError, setAddressLoadError] = useState<string>("");
  const [pendingAddressId, setPendingAddressId] = useState<string>("");

  const minSelectableDate = useMemo(() => {
    return new Date().toISOString().slice(0, 10);
  }, []);

  const loadOrder = useCallback(async (): Promise<void> => {
    if (!orderId) {
      setOrder(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const data = await orderService.getOrderByOrderId(orderId);
      setOrder(data);
    } catch {
      showToast("Order load failed", "Unable to load order details.", "danger");
    } finally {
      setIsLoading(false);
    }
  }, [orderId, showToast]);

  useEffect(() => {
    void loadOrder();
  }, [loadOrder]);

  const activePickupAddress = selectedSavedAddress ?? order?.deliveryAddress ?? null;

  const findMatchingAddressId = useCallback(
    (addresses: SavedAddress[]): string => {
      if (addresses.length === 0) {
        return "";
      }

      if (
        selectedSavedAddress &&
        addresses.some((addr) => addr.id === selectedSavedAddress.id)
      ) {
        return selectedSavedAddress.id;
      }

      if (order) {
        const orderAddr = order.deliveryAddress;
        const matched = addresses.find(
          (addr) =>
            addr.addressLine.trim().toLowerCase() ===
              orderAddr.addressLine.trim().toLowerCase() &&
            addr.pincode.trim() === orderAddr.pincode.trim() &&
            addr.mobile.trim() === orderAddr.mobile.trim()
        );
        if (matched) {
          return matched.id;
        }
      }

      const defaultAddr = addresses.find((addr) => addr.isDefault);
      return (defaultAddr ?? addresses[0]).id;
    },
    [order, selectedSavedAddress]
  );

  const loadSavedAddresses = useCallback(async (): Promise<void> => {
    if (!currentUser) {
      setSavedAddresses([]);
      setAddressLoadError("Please sign in to view your saved addresses.");
      return;
    }

    try {
      setIsLoadingAddresses(true);
      setAddressLoadError("");
      const data = await addressService.getAddressesByUserId(currentUser.id);
      setSavedAddresses(data);
      setHasLoadedAddresses(true);
      setPendingAddressId(findMatchingAddressId(data));
    } catch {
      setAddressLoadError("Unable to load saved addresses. Please try again.");
    } finally {
      setIsLoadingAddresses(false);
    }
  }, [currentUser, findMatchingAddressId]);

  const handleOpenAddressModal = (): void => {
    if (isSaving) {
      return;
    }

    setIsAddressModalOpen(true);

    if (!hasLoadedAddresses || addressLoadError) {
      void loadSavedAddresses();
    } else {
      setPendingAddressId(findMatchingAddressId(savedAddresses));
    }
  };

  const handleCloseAddressModal = useCallback((): void => {
    setIsAddressModalOpen(false);
  }, []);

  const handleConfirmAddressSelection = (): void => {
    const chosen = savedAddresses.find((addr) => addr.id === pendingAddressId);
    if (!chosen) {
      return;
    }

    setSelectedSavedAddress(chosen);
    setIsAddressModalOpen(false);
    showToast(
      "Pickup address updated",
      `Selected ${chosen.fullName}'s ${formatAddressTypeLabel(
        chosen.addressType
      ).toLowerCase()} address.`,
      "success"
    );
  };

  useEffect(() => {
    if (!isAddressModalOpen) {
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        handleCloseAddressModal();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isAddressModalOpen, handleCloseAddressModal]);

  const selectedItems: OrderItem[] = useMemo(() => {
    if (!order) {
      return [];
    }

    return order.items
      .filter((item) => selectedProductIds.includes(item.productId))
      .map((item) => ({
        ...item
      }));
  }, [order, selectedProductIds]);

  const refundAmount = useMemo(() => {
    return calculateReturnRefundAmount(selectedItems);
  }, [selectedItems]);

  const pickupAddress = useMemo(() => {
    if (!activePickupAddress) {
      return "";
    }

    return `${activePickupAddress.fullName}, ${activePickupAddress.mobile}, ${activePickupAddress.addressLine}, ${activePickupAddress.city}, ${activePickupAddress.state} - ${activePickupAddress.pincode}`;
  }, [activePickupAddress]);

  const handleItemToggle = (productId: string): void => {
    if (isSaving) {
      return;
    }

    setSelectedProductIds((previousIds) =>
      previousIds.includes(productId)
        ? previousIds.filter((id) => id !== productId)
        : [...previousIds, productId]
    );
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();

    if (!currentUser || !order) {
      return;
    }

    if (selectedItems.length === 0) {
      showToast(
        "Select item",
        "Please select at least one item to return.",
        "warning"
      );
      return;
    }

    try {
      setIsSaving(true);

      const structuredPickupDateTime = pickupDate
        ? new Date(`${pickupDate}T12:00:00`).toISOString()
        : null;

      await returnRequestService.createReturnRequest({
        orderId: order.orderId,
        orderDbId: order.id,
        userId: currentUser.id,
        userName: currentUser.name,
        userEmail: currentUser.email,
        items: selectedItems,
        reason: returnReason,
        returnReason,
        comments: customerComment.trim() || undefined,
        customerComment: customerComment.trim() || null,
        refundAmount,
        refundPreference,
        pickupAddress,
        pickupDate: structuredPickupDateTime,
        pickupSlot: pickupSlot || null
      });

      showToast(
        "Return requested",
        "Your return request has been submitted.",
        "success"
      );

      navigate("/my-returns", {
        replace: true
      });
    } catch {
      showToast(
        "Return failed",
        "Unable to create return request.",
        "danger"
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <main className="rrp-page">
        <div className="rrp-shell">
          <Loader message="Loading order..." />
        </div>
      </main>
    );
  }

  if (!order || !activePickupAddress) {
    return (
      <main className="rrp-page">
        <div className="rrp-shell">
          <div className="rrp-alert rrp-alert--danger" role="alert">
            Order not found. Please open this page from a valid order using{" "}
            <strong>/returns/request/ORDER_ID</strong>.
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="rrp-page">
      <div className="rrp-shell">
        <header className="rrp-header">
          <h1 className="rrp-title">Request Return</h1>
          <p className="rrp-subtitle">
            Select items, reason, pickup slot, and refund preference.
          </p>
        </header>

        <form className="rrp-card" onSubmit={handleSubmit} noValidate>
          <fieldset className="rrp-fieldset" disabled={isSaving}>
            {/* Select Items Section */}
            <section
              className="rrp-section"
              aria-labelledby="select-items-heading"
            >
              <h2 id="select-items-heading" className="rrp-section-title">
                Select Items
              </h2>

              <div className="rrp-items">
                {order.items.map((item, index) => {
                  const isSelected = selectedProductIds.includes(
                    item.productId
                  );

                  return (
                    <div
                      key={`${item.productId}-${item.selectedSize ?? "no-size"}-${index}`}
                      className={`rrp-item${isSelected ? " is-selected" : ""}${
                        isSaving ? " is-disabled" : ""
                      }`}
                      onClick={() => handleItemToggle(item.productId)}
                      role="checkbox"
                      aria-checked={isSelected}
                      tabIndex={isSaving ? -1 : 0}
                      onKeyDown={(event) => {
                        if (event.key === " " || event.key === "Enter") {
                          event.preventDefault();
                          handleItemToggle(item.productId);
                        }
                      }}
                    >
                      <span className="rrp-check" aria-hidden="true">
                        <input
                          type="checkbox"
                          className="rrp-check__native"
                          checked={isSelected}
                          readOnly
                          tabIndex={-1}
                        />
                        <i className="bi bi-check2" />
                      </span>

                      <div className="rrp-item__thumb">
                        {item.image ? (
                          typeof item.image === "string" ? (
                            <img src={item.image} alt={item.name} />
                          ) : (
                            item.image
                          )
                        ) : (
                          <i className="bi bi-box" aria-hidden="true" />
                        )}
                      </div>

                      <div className="rrp-item__info">
                        <span className="rrp-item__name">{item.name}</span>
                        <span className="rrp-item__meta">
                          Order #{order.orderId}
                        </span>
                        {item.selectedSize ? (
                          <span className="rrp-item__meta">
                            Size: {item.selectedSize}
                          </span>
                        ) : null}
                        <span className="rrp-item__price">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </div>

                      <span className="rrp-item__qty">
                        Qty: {item.quantity}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Form Details Section */}
            <section className="rrp-section rrp-section--form">
              {/* Return Reason */}
              <div className="rrp-field">
                <label htmlFor="returnReason" className="rrp-label">
                  Return Reason <span className="rrp-req">*</span>
                </label>
                <CustomDropdown
                  id="returnReason"
                  value={returnReason}
                  disabled={isSaving}
                  iconClassName="bi bi-arrow-return-left"
                  ariaLabel="Return reason"
                  options={returnReasonOptions.map((reason) => ({
                    value: reason,
                    label: reason
                  }))}
                  onChange={(nextVal) => setReturnReason(nextVal)}
                />
              </div>

              {/* Comments with inside bottom-right counter */}
              <div className="rrp-field">
                <label htmlFor="customerComment" className="rrp-label">
                  Comments <span className="rrp-opt">(Optional)</span>
                </label>
                <div className="rrp-textarea-box">
                  <textarea
                    id="customerComment"
                    className="rrp-textarea"
                    rows={3}
                    maxLength={MAX_COMMENT_LENGTH}
                    placeholder="Describe the issue with the product (optional)."
                    value={customerComment}
                    onChange={(event) => setCustomerComment(event.target.value)}
                  />
                  <span className="rrp-counter" aria-live="polite">
                    {customerComment.length} / {MAX_COMMENT_LENGTH}
                  </span>
                </div>
              </div>

              {/* Pickup Date & Slot 2-Column Row */}
              <div className="rrp-row-2">
                <div className="rrp-field">
                  <label htmlFor="pickupDate" className="rrp-label">
                    Pickup Date <span className="rrp-opt">(Optional)</span>
                  </label>
                  <CustomDatePicker
                    id="pickupDate"
                    value={pickupDate}
                    minDate={minSelectableDate}
                    disabled={isSaving}
                    placeholder="Select pickup date"
                    ariaLabel="Pickup date"
                    onChange={(nextDate) => setPickupDate(nextDate)}
                  />
                </div>

                <div className="rrp-field">
                  <label htmlFor="pickupSlot" className="rrp-label">
                    Pickup Slot <span className="rrp-opt">(Optional)</span>
                  </label>
                  <CustomDropdown
                    id="pickupSlot"
                    value={pickupSlot}
                    disabled={isSaving}
                    iconClassName="bi bi-clock"
                    ariaLabel="Pickup slot"
                    placeholder="No preference"
                    options={[
                      { value: "", label: "No preference" },
                      ...pickupSlotOptions.map((slot) => ({
                        value: slot,
                        label: slot
                      }))
                    ]}
                    onChange={(nextVal) => setPickupSlot(nextVal)}
                  />
                </div>
              </div>

              {/* Pickup Address Card */}
              <div className="rrp-field">
                <span className="rrp-label">Pickup Address</span>
                <div className="rrp-address-card">
                  <span className="rrp-address-icon" aria-hidden="true">
                    <i className="bi bi-geo-alt" />
                  </span>

                  <div className="rrp-address-body">
                    <div className="rrp-address-title-row">
                      <strong className="rrp-address-name">
                        {activePickupAddress.fullName}
                      </strong>
                      {selectedSavedAddress ? (
                        <span className="rrp-addr-pill">
                          {formatAddressTypeLabel(
                            selectedSavedAddress.addressType
                          )}
                        </span>
                      ) : null}
                    </div>
                    <p className="rrp-address-line">
                      {activePickupAddress.addressLine}
                    </p>
                    <p className="rrp-address-line">
                      {activePickupAddress.city}, {activePickupAddress.state}{" "}
                      &ndash; {activePickupAddress.pincode}
                    </p>
                    <p className="rrp-address-line">
                      Mobile: {activePickupAddress.mobile}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="rrp-address-change"
                    onClick={handleOpenAddressModal}
                    disabled={isSaving}
                  >
                    Change
                  </button>
                </div>
              </div>

              {/* Refund Preference */}
              <div className="rrp-field">
                <label htmlFor="refundPreference" className="rrp-label">
                  Refund Preference <span className="rrp-req">*</span>
                </label>
                <CustomDropdown
                  id="refundPreference"
                  value={refundPreference}
                  disabled={isSaving}
                  iconClassName="bi bi-wallet2"
                  ariaLabel="Refund preference"
                  options={[
                    {
                      value: "ORIGINAL_PAYMENT_MODE",
                      label: "Original payment mode"
                    },
                    { value: "WALLET", label: "Wallet" },
                    {
                      value: "MANUAL_BANK_TRANSFER",
                      label: "Manual bank transfer"
                    }
                  ]}
                  onChange={(nextVal) =>
                    setRefundPreference(nextVal as ReturnRefundPreference)
                  }
                />
              </div>

              {/* Estimated Refund Highlight Banner */}
              <div className="rrp-refund-bar" aria-live="polite">
                <div className="rrp-refund-bar__left">
                  <span className="rrp-refund-icon" aria-hidden="true">
                    <i className="bi bi-currency-rupee" />
                  </span>
                  <div>
                    <span className="rrp-refund-title">Estimated Refund</span>
                    <span className="rrp-refund-note">
                      {getRefundNote(refundPreference)}
                    </span>
                  </div>
                </div>

                <strong className="rrp-refund-amount">
                  {formatCurrency(refundAmount)}
                </strong>
              </div>

              <div className="rrp-form-actions">
                <button
                  type="button"
                  className="rrp-cancel-btn"
                  onClick={() => navigate("/orders")}
                >
                  <i className="bi bi-x-lg" aria-hidden="true" />
                  <span>Cancel</span>
                </button>
                <button
                  type="submit"
                  className="rrp-submit-btn"
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <>
                      <span className="rrp-spinner" aria-hidden="true" />
                      <span>Submitting Request...</span>
                    </>
                  ) : (
                    <>
                      <i className="bi bi-send" aria-hidden="true" />
                      <span>Submit Return Request</span>
                    </>
                  )}
                </button>
              </div>
            </section>
          </fieldset>
        </form>
      </div>

      {/* Saved Pickup Address Modal */}
      {isAddressModalOpen ? (
        <div
          className="rrp-modal-backdrop"
          role="presentation"
          onClick={handleCloseAddressModal}
        >
          <div
            className="rrp-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rrp-address-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="rrp-modal__header">
              <div>
                <h2
                  id="rrp-address-modal-title"
                  className="rrp-modal__title"
                >
                  Select Pickup Address
                </h2>
                <p className="rrp-modal__subtitle">
                  Choose a saved address for your return pickup.
                </p>
              </div>
              <button
                type="button"
                className="rrp-modal__close"
                aria-label="Close address modal"
                onClick={handleCloseAddressModal}
              >
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            </header>

            <div className="rrp-modal__body">
              {isLoadingAddresses ? (
                <div className="rrp-modal__state">
                  <span
                    className="rrp-spinner rrp-spinner--dark"
                    aria-hidden="true"
                  />
                  <span>Loading saved addresses...</span>
                </div>
              ) : addressLoadError ? (
                <div className="rrp-modal__state rrp-modal__state--error">
                  <i className="bi bi-exclamation-circle" aria-hidden="true" />
                  <p>{addressLoadError}</p>
                  <button
                    type="button"
                    className="rrp-modal-btn"
                    onClick={() => void loadSavedAddresses()}
                  >
                    Retry
                  </button>
                </div>
              ) : savedAddresses.length === 0 ? (
                <div className="rrp-modal__state">
                  <i className="bi bi-geo-alt" aria-hidden="true" />
                  <p>No saved addresses found in your account.</p>
                  <Link
                    to="/addresses"
                    className="rrp-modal-btn rrp-modal-btn--primary"
                  >
                    Add Address
                  </Link>
                </div>
              ) : (
                <div
                  className="rrp-modal__list"
                  role="radiogroup"
                  aria-label="Saved addresses"
                >
                  {savedAddresses.map((savedAddr) => {
                    const isSelected = pendingAddressId === savedAddr.id;

                    return (
                      <button
                        key={savedAddr.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        className={`rrp-addr-option${
                          isSelected ? " is-selected" : ""
                        }`}
                        onClick={() => setPendingAddressId(savedAddr.id)}
                      >
                        <span className="rrp-addr-radio" aria-hidden="true">
                          {isSelected ? (
                            <i className="bi bi-check2" />
                          ) : null}
                        </span>

                        <div className="rrp-addr-option__body">
                          <div className="rrp-addr-option__top">
                            <strong className="rrp-addr-option__name">
                              {savedAddr.fullName}
                            </strong>
                            <span className="rrp-addr-pill">
                              {formatAddressTypeLabel(savedAddr.addressType)}
                            </span>
                            {savedAddr.isDefault ? (
                              <span className="rrp-addr-pill rrp-addr-pill--default">
                                Default
                              </span>
                            ) : null}
                          </div>

                          <p className="rrp-addr-option__line">
                            {savedAddr.addressLine}
                          </p>
                          <p className="rrp-addr-option__line">
                            {savedAddr.city}, {savedAddr.state} &ndash;{" "}
                            {savedAddr.pincode}
                          </p>
                          <p className="rrp-addr-option__mobile">
                            Mobile: {savedAddr.mobile}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <footer className="rrp-modal__footer">
              <button
                type="button"
                className="rrp-modal-btn"
                onClick={handleCloseAddressModal}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rrp-modal-btn rrp-modal-btn--primary"
                disabled={
                  isLoadingAddresses ||
                  Boolean(addressLoadError) ||
                  !pendingAddressId
                }
                onClick={handleConfirmAddressSelection}
              >
                Use Selected Address
              </button>
            </footer>
          </div>
        </div>
      ) : null}

    </main>
  );
};

export default ReturnRequestPage;