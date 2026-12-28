import { useCallback, useEffect, useMemo, useState } from "react";
import AccountLayout from "../components/layout/AccountLayout";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import AddressFormModal from "../components/profile/AddressFormModal";
import { useAuth } from "../context/useAuth";
import { useCustomToast } from "../context/useCustomToast";
import { addressService } from "../services/addressService";
import type {
  CreateAddressPayload,
  SavedAddress,
  UpdateAddressPayload,
} from "../types/address";
import { confirmDelete } from "../utils/deleteConfirmationUtils";

const AddressBookPage = () => {
  const { currentUser } = useAuth();
  const { showToast } = useCustomToast();

  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<SavedAddress | null>(
    null,
  );
  const [expandedAddressId, setExpandedAddressId] = useState<string | null>(
    null,
  );
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [updatingAddressId, setUpdatingAddressId] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const loadAddresses = useCallback(async (): Promise<void> => {
    if (!currentUser) {
      setAddresses([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage("");
      const result = await addressService.getAddressesByUserId(currentUser.id);
      setAddresses(result);
    } catch {
      setErrorMessage(
        "Unable to load addresses. Please make sure JSON Server is running.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    void loadAddresses();
  }, [loadAddresses]);

  const defaultAddress = useMemo(
    () => addresses.find((address) => address.isDefault) ?? null,
    [addresses],
  );

  const otherAddresses = useMemo(
    () => addresses.filter((address) => address.id !== defaultAddress?.id),
    [addresses, defaultAddress],
  );

  const handleOpenAddModal = (): void => {
    setSelectedAddress(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (address: SavedAddress): void => {
    setSelectedAddress(address);
    setIsModalOpen(true);
  };

  const handleCloseModal = (): void => {
    setSelectedAddress(null);
    setIsModalOpen(false);
  };

  const handleToggleExpand = (addressId: string): void => {
    setExpandedAddressId((prev) => (prev === addressId ? null : addressId));
  };

  const handleSubmitAddress = async (
    values: Omit<CreateAddressPayload, "userId">,
  ): Promise<void> => {
    if (!currentUser) {
      return;
    }

    try {
      if (values.isDefault) {
        await addressService.clearDefaultAddressForUser(
          currentUser.id,
          selectedAddress?.id,
        );
      }

      if (selectedAddress) {
        const payload: UpdateAddressPayload = {
          ...values,
          updatedAt: new Date().toISOString(),
        };

        const updatedAddress = await addressService.updateAddress(
          selectedAddress.id,
          payload,
        );

        setAddresses((previousAddresses) =>
          previousAddresses
            .map((address) =>
              address.id === updatedAddress.id ? updatedAddress : address,
            )
            .map((address) =>
              values.isDefault && address.id !== updatedAddress.id
                ? { ...address, isDefault: false }
                : address,
            ),
        );
        showToast(
          "Address updated",
          "Your saved address has been updated.",
          "success",
        );
      } else {
        const createdAddress = await addressService.createAddress({
          userId: currentUser.id,
          ...values,
        });

        setAddresses((previousAddresses) => {
          const updatedAddresses = values.isDefault
            ? previousAddresses.map((address) => ({
                ...address,
                isDefault: false,
              }))
            : previousAddresses;

          return [createdAddress, ...updatedAddresses];
        });
        showToast(
          "Address added",
          "New delivery address saved to your account.",
          "success",
        );
      }

      handleCloseModal();
    } catch {
      setErrorMessage("Failed to process address updates. Please try again.");
    } finally {
      void loadAddresses();
    }
  };

  const handleSetDefault = async (address: SavedAddress): Promise<void> => {
    if (!currentUser) {
      return;
    }

    try {
      setUpdatingAddressId(address.id);
      const updatedAddress = await addressService.setDefaultAddress(
        currentUser.id,
        address.id,
      );

      setAddresses((previousAddresses) =>
        previousAddresses.map((existingAddress) => ({
          ...existingAddress,
          isDefault: existingAddress.id === updatedAddress.id,
        })),
      );
      setExpandedAddressId(null);
      showToast(
        "Default address updated",
        `${updatedAddress.fullName} is now your default delivery address.`,
        "success",
      );
    } catch {
      setErrorMessage("Unable to set default address.");
    } finally {
      setUpdatingAddressId("");
    }
  };

  const handleDeleteAddress = async (addressId: string): Promise<void> => {
    const confirmed = await confirmDelete({
      entityLabel: "Address",
      entityId: addressId,
    });

    if (!confirmed) {
      return;
    }

    try {
      setUpdatingAddressId(addressId);
      await addressService.deleteAddress(addressId);
      setAddresses((previousAddresses) =>
        previousAddresses.filter((address) => address.id !== addressId),
      );
      showToast(
        "Address deleted",
        "The address has been removed from your profile successfully.",
        "success",
      );
    } catch {
      showToast(
        "Unable to delete address",
        "Please check your connection and try again.",
        "danger",
      );
    } finally {
      setUpdatingAddressId("");
    }
  };

  const renderAddressCard = (address: SavedAddress, isDefault: boolean) => {
    const isExpanded = isDefault || expandedAddressId === address.id;
    const isBusy = updatingAddressId === address.id;

    return (
      <div
        key={address.id}
        className={`addressAccordian-addressAccordian${!isDefault ? " is-clickable" : ""}`}
        onClick={!isDefault ? () => handleToggleExpand(address.id) : undefined}
        role={!isDefault ? "button" : undefined}
        tabIndex={!isDefault ? 0 : undefined}
        onKeyDown={
          !isDefault
            ? (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  handleToggleExpand(address.id);
                }
              }
            : undefined
        }
      >
        <div className="addressAccordian-address">
          <div className="addressAccordian-headerRow">
            <div className="addressAccordian-nameComponent">
              <span className="addressAccordian-name">{address.fullName}</span>
              <span className="addressAccordian-addressType">
                {address.addressType}
              </span>
            </div>

            {!isDefault ? (
              <i
                className={`bi ${
                  isExpanded ? "bi-chevron-up" : "bi-chevron-down"
                } addressAccordian-chevron`}
                aria-hidden="true"
              />
            ) : null}
          </div>

          <div>{address.addressLine}</div>
          <div>
            {address.city} - {address.pincode}
          </div>

          {isExpanded ? (
            <div className="addressAccordian-addressDetails">
              <div>{address.state}</div>
              <div className="addressAccordian-mobile">
                Mobile: {address.mobile}
              </div>
            </div>
          ) : null}
        </div>

        {isExpanded ? (
          <div
            className="addressAccordian-buttons"
            onClick={(event) => event.stopPropagation()}
          >
            {!isDefault ? (
              <>
                <button
                  type="button"
                  className="addressAccordian-button addressAccordian-buttonDefault"
                  disabled={isBusy}
                  onClick={() => void handleSetDefault(address)}
                >
                  <i className="bi bi-check2-circle" aria-hidden="true" />
                  <span>{isBusy ? "SAVING..." : "MAKE DEFAULT"}</span>
                </button>
                <div className="addressAccordian-buttonDivider" />
              </>
            ) : null}

            <button
              type="button"
              className="addressAccordian-button"
              disabled={isBusy}
              onClick={() => handleOpenEditModal(address)}
            >
              EDIT
            </button>

            <div className="addressAccordian-buttonDivider" />

            <button
              type="button"
              className="addressAccordian-button addressAccordian-buttonDanger"
              disabled={isBusy}
              onClick={() => void handleDeleteAddress(address.id)}
            >
              REMOVE
            </button>
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <AccountLayout>
      <div className="page-fullWidthComponent">
        <div className="addAddressBar-cardWrapper">
          <span className="addAddressBar-heading">Saved Addresses</span>
          <button
            type="button"
            className="addAddressBar-card"
            onClick={handleOpenAddModal}
          >
            <span className="addAddressBar-addText">+ Add New Address</span>
          </button>
        </div>

        {errorMessage ? (
          <div className="acct-alert-error" role="alert">
            <i className="bi bi-exclamation-circle" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        {isLoading ? (
          <Loader message="Loading address book..." />
        ) : addresses.length === 0 ? (
          <div className="account-panel">
            <EmptyState
              title="No Addresses Saved"
              message="You don't have any shipping addresses saved yet. Add one for a faster checkout experience."
              iconClassName="bi bi-geo-alt"
              action={
                <button
                  type="button"
                  className="acct-btn acct-btn-primary"
                  onClick={handleOpenAddModal}
                >
                  <i className="bi bi-plus-lg" aria-hidden="true" />
                  <span>Add New Address</span>
                </button>
              }
            />
          </div>
        ) : (
          <div>
            {defaultAddress ? (
              <div>
                <div className="addressList-addressSegmentation">
                  Default Address
                </div>
                {renderAddressCard(defaultAddress, true)}
              </div>
            ) : null}

            {otherAddresses.length > 0 ? (
              <div>
                <div className="addressList-addressSegmentation">
                  Other addresses
                </div>
                {otherAddresses.map((address) =>
                  renderAddressCard(address, false),
                )}
              </div>
            ) : null}
          </div>
        )}
      </div>

      {isModalOpen ? (
        <AddressFormModal
          address={selectedAddress}
          onClose={handleCloseModal}
          onSubmit={handleSubmitAddress}
        />
      ) : null}
    </AccountLayout>
  );
};

export default AddressBookPage;