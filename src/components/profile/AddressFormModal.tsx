import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import type { AddressType, SavedAddress } from "../../types/address";

interface AddressFormValues {
  fullName: string;
  mobile: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  addressType: AddressType;
  isDefault: boolean;
}

interface AddressFormModalProps {
  address?: SavedAddress | null;
  onClose: () => void;
  onSubmit: (values: AddressFormValues) => Promise<void>;
}

interface PostalApiResponse {
  Status: "Success" | "Error" | "404";
  Message?: string;
  PostOffice?: Array<{
    Name?: string;
    District?: string;
    State?: string;
    Block?: string;
  }> | null;
}

const initialValues: AddressFormValues = {
  fullName: "",
  mobile: "",
  addressLine: "",
  city: "",
  state: "",
  pincode: "",
  addressType: "HOME",
  isDefault: false,
};

const ADDRESS_TYPE_OPTIONS: Array<{
  value: AddressType;
  label: string;
  icon: string;
}> = [
  { value: "HOME", label: "Home", icon: "bi-house" },
  { value: "WORK", label: "Work", icon: "bi-briefcase" },
  { value: "OTHER", label: "Other", icon: "bi-geo-alt" },
];

const AddressFormModal = ({
  address,
  onClose,
  onSubmit,
}: AddressFormModalProps) => {
  const [values, setValues] = useState<AddressFormValues>(initialValues);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [pincodeStatus, setPincodeStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [pincodeNote, setPincodeNote] = useState<string>("");

  const lastLookedUpPincodeRef = useRef<string>("");

  useEffect(() => {
    if (address) {
      setValues({
        fullName: address.fullName,
        mobile: address.mobile,
        addressLine: address.addressLine,
        city: address.city,
        state: address.state,
        pincode: address.pincode,
        addressType: address.addressType,
        isDefault: address.isDefault,
      });
      // Avoid overwriting existing saved city/state on initial edit load
      lastLookedUpPincodeRef.current =
        address.city.trim() && address.state.trim()
          ? address.pincode.trim()
          : "";
      setPincodeStatus("idle");
      setPincodeNote("");
      return;
    }

    setValues(initialValues);
    lastLookedUpPincodeRef.current = "";
    setPincodeStatus("idle");
    setPincodeNote("");
  }, [address]);

  // Close modal on Escape key
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Auto-lookup State & City when a valid 6-digit Indian pincode is entered
  useEffect(() => {
    const cleanPin = values.pincode.trim();

    if (!/^\d{6}$/.test(cleanPin)) {
      lastLookedUpPincodeRef.current = "";
      setPincodeStatus("idle");
      setPincodeNote("");
      return;
    }

    if (lastLookedUpPincodeRef.current === cleanPin) {
      return;
    }

    const controller = new AbortController();

    const fetchLocationByPincode = async (): Promise<void> => {
      try {
        setPincodeStatus("loading");
        setPincodeNote("Looking up pincode...");

        const response = await fetch(
          `https://api.postalpincode.in/pincode/${encodeURIComponent(cleanPin)}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error("Lookup failed");
        }

        const data = (await response.json()) as PostalApiResponse[];
        const firstResult = data[0];
        const postOffice = firstResult?.PostOffice?.[0];

        if (firstResult?.Status === "Success" && postOffice?.State) {
          const detectedState = postOffice.State.trim();
          const detectedCity = (
            postOffice.District ||
            postOffice.Block ||
            postOffice.Name ||
            ""
          ).trim();

          lastLookedUpPincodeRef.current = cleanPin;

          setValues((previousValues) => ({
            ...previousValues,
            state: detectedState,
            city: detectedCity || previousValues.city,
          }));
          setPincodeStatus("success");
          setPincodeNote(
            detectedCity
              ? `Auto-filled: ${detectedCity}, ${detectedState}`
              : `Auto-filled state: ${detectedState}`,
          );
          setErrorMessage("");
        } else {
          setPincodeStatus("error");
          setPincodeNote("Pincode not found. Please enter city and state.");
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setPincodeStatus("error");
        setPincodeNote("Unable to auto-fetch state. Please enter manually.");
      }
    };

    void fetchLocationByPincode();

    return () => controller.abort();
  }, [values.pincode]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const { name, value, type, checked } = event.target;

    let nextValue: string | boolean = value;
    if (type === "checkbox") {
      nextValue = checked;
    } else if (name === "pincode") {
      nextValue = value.replace(/\D/g, "").slice(0, 6);
      if (nextValue.length < 6) {
        lastLookedUpPincodeRef.current = "";
      }
    } else if (name === "mobile") {
      nextValue = value.replace(/\D/g, "").slice(0, 10);
    }

    setValues((previousValues) => ({
      ...previousValues,
      [name]: nextValue,
    }));
    setErrorMessage("");
  };

  const handleSelectAddressType = (addressType: AddressType): void => {
    setValues((previousValues) => ({
      ...previousValues,
      addressType,
    }));
  };

  const validateForm = (): boolean => {
    if (!values.fullName.trim()) {
      setErrorMessage("Full name is required.");
      return false;
    }

    if (!/^[6-9]\d{9}$/.test(values.mobile.trim())) {
      setErrorMessage("Please enter a valid 10-digit mobile number.");
      return false;
    }

    if (!/^\d{6}$/.test(values.pincode.trim())) {
      setErrorMessage("Please enter a valid 6-digit pincode.");
      return false;
    }

    if (!values.addressLine.trim()) {
      setErrorMessage("Address line is required.");
      return false;
    }

    if (!values.city.trim()) {
      setErrorMessage("City / District is required.");
      return false;
    }

    if (!values.state.trim()) {
      setErrorMessage("State is required.");
      return false;
    }

    return true;
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage("");

      await onSubmit({
        ...values,
        fullName: values.fullName.trim(),
        mobile: values.mobile.trim(),
        addressLine: values.addressLine.trim(),
        city: values.city.trim(),
        state: values.state.trim(),
        pincode: values.pincode.trim(),
      });
    } catch {
      setErrorMessage("Unable to save address. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="addr-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="addr-modal-title"
      onClick={onClose}
    >
      <div
        className="addr-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="addr-modal-header">
          <h2 id="addr-modal-title" className="addr-modal-title">
            {address ? "Edit Address" : "Add New Address"}
          </h2>

          <button
            type="button"
            className="addr-modal-close"
            onClick={onClose}
            aria-label="Close address modal"
          >
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="addr-modal-form" noValidate>
          <div className="addr-modal-body">
            {errorMessage ? (
              <div className="acct-alert-error" role="alert">
                <i className="bi bi-exclamation-circle" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            ) : null}

            <div className="addr-modal-section">
              <p className="addr-modal-sectionTitle">Contact Details</p>

              <div className="acct-field">
                <label htmlFor="addr-fullName" className="acct-label">
                  Name *
                </label>
                <input
                  id="addr-fullName"
                  type="text"
                  name="fullName"
                  className="acct-input"
                  value={values.fullName}
                  onChange={handleChange}
                  placeholder="Enter full name"
                />
              </div>

              <div className="acct-field">
                <label htmlFor="addr-mobile" className="acct-label">
                  Mobile No *
                </label>
                <input
                  id="addr-mobile"
                  type="tel"
                  name="mobile"
                  className="acct-input"
                  value={values.mobile}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  maxLength={10}
                />
              </div>
            </div>

            <div className="addr-modal-section">
              <p className="addr-modal-sectionTitle">Address</p>

              <div className="acct-field addr-pincode-wrap">
                <label htmlFor="addr-pincode" className="acct-label">
                  Pin Code *
                </label>
                <input
                  id="addr-pincode"
                  type="text"
                  name="pincode"
                  inputMode="numeric"
                  className="acct-input"
                  value={values.pincode}
                  onChange={handleChange}
                  placeholder="6-digit pin code"
                  maxLength={6}
                />
                {pincodeNote ? (
                  <span
                    className={`addr-pincode-status${
                      pincodeStatus === "success"
                        ? " is-success"
                        : pincodeStatus === "error"
                          ? " is-error"
                          : ""
                    }`}
                  >
                    {pincodeStatus === "success" ? (
                      <i className="bi bi-check-circle-fill" aria-hidden="true" />
                    ) : pincodeStatus === "error" ? (
                      <i className="bi bi-exclamation-circle" aria-hidden="true" />
                    ) : null}
                    <span>{pincodeNote}</span>
                  </span>
                ) : null}
              </div>

              <div className="acct-field">
                <label htmlFor="addr-addressLine" className="acct-label">
                  Address (House No, Building, Street, Area) *
                </label>
                <input
                  id="addr-addressLine"
                  type="text"
                  name="addressLine"
                  className="acct-input"
                  value={values.addressLine}
                  onChange={handleChange}
                  placeholder="House no, street, area"
                />
              </div>

              <div className="addr-modal-row2">
                <div className="acct-field">
                  <label htmlFor="addr-city" className="acct-label">
                    City / District *
                  </label>
                  <input
                    id="addr-city"
                    type="text"
                    name="city"
                    className="acct-input"
                    value={values.city}
                    onChange={handleChange}
                    placeholder="City / District"
                  />
                </div>

                <div className="acct-field">
                  <label htmlFor="addr-state" className="acct-label">
                    State *
                  </label>
                  <input
                    id="addr-state"
                    type="text"
                    name="state"
                    className="acct-input"
                    value={values.state}
                    onChange={handleChange}
                    placeholder="Auto-filled from pincode"
                  />
                </div>
              </div>
            </div>

            <div className="addr-modal-section">
              <p className="addr-modal-sectionTitle">Save Address As</p>

              <div className="addr-type-pills" role="group" aria-label="Address type">
                {ADDRESS_TYPE_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`addr-type-pill${
                      values.addressType === option.value ? " is-active" : ""
                    }`}
                    onClick={() => handleSelectAddressType(option.value)}
                  >
                    <i className={`bi ${option.icon}`} aria-hidden="true" />
                    <span>{option.label}</span>
                  </button>
                ))}
              </div>

              <label htmlFor="isDefaultAddress" className="addr-default-check">
                <input
                  id="isDefaultAddress"
                  name="isDefault"
                  type="checkbox"
                  checked={values.isDefault}
                  onChange={handleChange}
                />
                <span>Make this my default address</span>
              </label>
            </div>
          </div>

          <div className="addr-modal-footer">
            <button
              type="button"
              className="acct-btn acct-btn-outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="acct-btn acct-btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "SAVING..."
                : address
                  ? "UPDATE ADDRESS"
                  : "SAVE ADDRESS"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddressFormModal;