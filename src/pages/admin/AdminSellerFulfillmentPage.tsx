import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import AdminTableActions from "../../components/admin/AdminTableActions";
import AdminTablePagination from "../../components/admin/AdminTablePagination";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { apiClient } from "../../services/apiClient";
import { sellerFulfillmentService } from "../../services/sellerFulfillmentService";
import { warehouseService } from "../../services/warehouseService";
import type {
  CreateSellerFulfillmentInput,
  SellerFulfillmentMapping,
  Warehouse,
} from "../../types/delivery";
import "../../styles/adminPortal.css";

interface SellerUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface FulfillmentFormValues {
  sellerId: string;
  sellerName: string;
  warehouseIds: string[];
  preferredWarehouseId: string;
  active: boolean;
}

const initialFormValues: FulfillmentFormValues = {
  sellerId: "",
  sellerName: "",
  warehouseIds: [],
  preferredWarehouseId: "",
  active: true,
};

const AdminSellerFulfillmentPage = () => {
  const [mappings, setMappings] = useState<SellerFulfillmentMapping[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [sellers, setSellers] = useState<SellerUser[]>([]);
  const [formValues, setFormValues] =
    useState<FulfillmentFormValues>(initialFormValues);
  const [editingMapping, setEditingMapping] =
    useState<SellerFulfillmentMapping | null>(null);

  const [searchText, setSearchText] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [updatingId, setUpdatingId] = useState<number | string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(5);

  const loadData = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const [mappingList, warehouseList, userList] = await Promise.all([
        sellerFulfillmentService.getMappings(),
        warehouseService.getWarehouses(),
        apiClient.get<SellerUser[]>("/users"),
      ]);

      setMappings(mappingList);
      setWarehouses(warehouseList);
      setSellers(userList.filter((user) => user.role === "SELLER"));
    } catch {
      setErrorMessage(
        "Unable to load seller fulfillment settings. Please make sure JSON Server is running."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchText, itemsPerPage]);

  const activeWarehouses = useMemo(() => {
    return warehouses.filter((warehouse) => warehouse.active);
  }, [warehouses]);

  const warehouseMap = useMemo(() => {
    return warehouses.reduce<Record<number, Warehouse>>((result, warehouse) => {
      result[warehouse.id] = warehouse;
      return result;
    }, {});
  }, [warehouses]);

  const sellerOptions = useMemo(
    () => [
      { value: "", label: "Select Seller" },
      ...sellers.map((seller) => ({
        value: seller.id,
        label: seller.name,
      })),
    ],
    [sellers]
  );

  const preferredWarehouseOptions = useMemo(
    () => [
      { value: "", label: "Select Preferred Warehouse" },
      ...activeWarehouses
        .filter((warehouse) =>
          formValues.warehouseIds.includes(String(warehouse.id))
        )
        .map((warehouse) => ({
          value: String(warehouse.id),
          label: warehouse.name,
        })),
    ],
    [activeWarehouses, formValues.warehouseIds]
  );

  const filteredMappings = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return mappings.filter((mapping) => {
      const warehouseNames = mapping.warehouseIds
        .map((warehouseId) => warehouseMap[warehouseId]?.name ?? "")
        .join(" ");

      return (
        !query ||
        mapping.sellerName.toLowerCase().includes(query) ||
        mapping.sellerId.toLowerCase().includes(query) ||
        warehouseNames.toLowerCase().includes(query)
      );
    });
  }, [mappings, searchText, warehouseMap]);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedMappings = filteredMappings.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const { name, value, type, checked } = event.target;

    setFormValues((previousValues) => ({
      ...previousValues,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleSellerChange = (sellerId: string): void => {
    const selectedSeller = sellers.find((seller) => seller.id === sellerId);

    setFormValues((previousValues) => ({
      ...previousValues,
      sellerId,
      sellerName: selectedSeller?.name ?? "",
    }));

    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleWarehouseSelection = (warehouseId: number): void => {
    setFormValues((previousValues) => {
      const warehouseIdText = String(warehouseId);
      const exists = previousValues.warehouseIds.includes(warehouseIdText);

      const nextWarehouseIds = exists
        ? previousValues.warehouseIds.filter((id) => id !== warehouseIdText)
        : [...previousValues.warehouseIds, warehouseIdText];

      const nextPreferredWarehouseId = nextWarehouseIds.includes(
        previousValues.preferredWarehouseId
      )
        ? previousValues.preferredWarehouseId
        : (nextWarehouseIds[0] ?? "");

      return {
        ...previousValues,
        warehouseIds: nextWarehouseIds,
        preferredWarehouseId: nextPreferredWarehouseId,
      };
    });

    setErrorMessage("");
    setSuccessMessage("");
  };

  const resetForm = (): void => {
    setFormValues(initialFormValues);
    setEditingMapping(null);
  };

  const validateForm = (): boolean => {
    if (!formValues.sellerId) {
      setErrorMessage("Please select a seller.");
      return false;
    }

    if (formValues.warehouseIds.length === 0) {
      setErrorMessage("Please select at least one warehouse.");
      return false;
    }

    if (!formValues.preferredWarehouseId) {
      setErrorMessage("Please select a preferred warehouse.");
      return false;
    }

    if (!formValues.warehouseIds.includes(formValues.preferredWarehouseId)) {
      setErrorMessage(
        "Preferred warehouse must be selected in assigned warehouses."
      );
      return false;
    }

    const duplicateMapping = mappings.find(
      (mapping) =>
        mapping.sellerId === formValues.sellerId &&
        mapping.id !== editingMapping?.id
    );

    if (duplicateMapping) {
      setErrorMessage("Fulfillment mapping already exists for this seller.");
      return false;
    }

    return true;
  };

  const buildPayload = (): CreateSellerFulfillmentInput => {
    return {
      sellerId: formValues.sellerId,
      sellerName: formValues.sellerName,
      warehouseIds: formValues.warehouseIds.map(Number),
      preferredWarehouseId: Number(formValues.preferredWarehouseId),
      active: formValues.active,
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

      if (editingMapping) {
        const updatedMapping = await sellerFulfillmentService.updateMapping(
          editingMapping.id,
          payload
        );

        setMappings((previousMappings) =>
          previousMappings.map((mapping) =>
            mapping.id === updatedMapping.id ? updatedMapping : mapping
          )
        );

        setSuccessMessage("Seller fulfillment mapping updated successfully.");
      } else {
        const createdMapping =
          await sellerFulfillmentService.createMapping(payload);

        setMappings((previousMappings) => [
          createdMapping,
          ...previousMappings,
        ]);

        setSuccessMessage("Seller fulfillment mapping created successfully.");
      }

      resetForm();
    } catch {
      setErrorMessage("Unable to save seller fulfillment mapping.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (mapping: SellerFulfillmentMapping): void => {
    setEditingMapping(mapping);

    setFormValues({
      sellerId: mapping.sellerId,
      sellerName: mapping.sellerName,
      warehouseIds: mapping.warehouseIds.map(String),
      preferredWarehouseId: String(mapping.preferredWarehouseId),
      active: mapping.active,
    });

    setErrorMessage("");
    setSuccessMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleStatus = async (
    mapping: SellerFulfillmentMapping
  ): Promise<void> => {
    try {
      setUpdatingId(mapping.id);

      const updatedMapping = await sellerFulfillmentService.updateMapping(
        mapping.id,
        {
          active: !mapping.active,
        }
      );

      setMappings((previousMappings) =>
        previousMappings.map((existingMapping) =>
          existingMapping.id === updatedMapping.id
            ? updatedMapping
            : existingMapping
        )
      );
    } catch {
      setErrorMessage("Unable to update fulfillment mapping status.");
    } finally {
      setUpdatingId("");
    }
  };

  const handleDelete = async (
    mapping: SellerFulfillmentMapping
  ): Promise<void> => {
    const shouldDelete = window.confirm(
      `Delete fulfillment mapping for ${mapping.sellerName}?`
    );

    if (!shouldDelete) {
      return;
    }

    try {
      setUpdatingId(mapping.id);
      await sellerFulfillmentService.deleteMapping(mapping.id);

      setMappings((previousMappings) =>
        previousMappings.filter(
          (existingMapping) => existingMapping.id !== mapping.id
        )
      );

      if (editingMapping?.id === mapping.id) {
        resetForm();
      }
    } catch {
      setErrorMessage("Unable to delete seller fulfillment mapping.");
    } finally {
      setUpdatingId("");
    }
  };

  if (isLoading) {
    return <Loader message="Loading seller fulfillment settings..." />;
  }

  return (
    <div className="myn-seller-wrap">
      <header className="myn-seller-header">
        <div>
          <h1 className="myn-seller-title">Seller Fulfillment Mapping</h1>
          <p className="myn-seller-subtitle">
            Assign sellers to warehouses and configure preferred fulfillment
            centers.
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

      <section className="myn-seller-panel" style={{ marginBottom: 18 }}>
        <div className="myn-admin-panel-head">
          <h2 className="myn-admin-panel-title">
            {editingMapping
              ? "Edit Seller Fulfillment"
              : "Create Seller Fulfillment"}
          </h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="myn-admin-form-grid">
            <div className="myn-admin-field">
              <label className="myn-admin-label">Seller</label>
              <ResponsiveDropdown
                value={formValues.sellerId}
                disabled={Boolean(editingMapping)}
                options={sellerOptions}
                onChange={handleSellerChange}
                ariaLabel="Select seller"
              />
            </div>

            <div className="myn-admin-field myn-admin-col-2">
              <label className="myn-admin-label">Seller Name</label>
              <input
                name="sellerName"
                className="myn-admin-input"
                value={formValues.sellerName}
                onChange={handleChange}
                placeholder="Seller name"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Preferred Warehouse</label>
              <ResponsiveDropdown
                value={formValues.preferredWarehouseId}
                options={preferredWarehouseOptions}
                onChange={(nextValue) => {
                  setFormValues((previousValues) => ({
                    ...previousValues,
                    preferredWarehouseId: nextValue,
                  }));
                  setErrorMessage("");
                  setSuccessMessage("");
                }}
                ariaLabel="Select preferred warehouse"
              />
            </div>

            <div className="myn-admin-field myn-admin-col-4">
              <label className="myn-admin-label">Assigned Warehouses</label>

              <div className="myn-warehouse-grid">
                {activeWarehouses.map((warehouse) => {
                  const checked = formValues.warehouseIds.includes(
                    String(warehouse.id)
                  );

                  return (
                    <label
                      key={warehouse.id}
                      className={`myn-warehouse-card ${checked ? "is-active" : ""}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleWarehouseSelection(warehouse.id)}
                      />

                      <span>
                        <strong>{warehouse.name}</strong>
                        <small>
                          {warehouse.city}, {warehouse.state}
                        </small>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <div
            className="myn-admin-form-actions"
            style={{ justifyContent: "space-between", flexWrap: "wrap" }}
          >
            <label className="myn-admin-check" htmlFor="fulfillmentActive">
              <input
                id="fulfillmentActive"
                name="active"
                type="checkbox"
                checked={formValues.active}
                onChange={handleChange}
              />
              <span>Active Mapping</span>
            </label>

            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="submit"
                className="myn-seller-btn-primary"
                disabled={isSaving}
              >
                {isSaving
                  ? "Saving..."
                  : editingMapping
                    ? "Update Mapping"
                    : "Create Mapping"}
              </button>

              {editingMapping ? (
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
        </form>
      </section>

      <section className="myn-seller-panel">
        <div className="myn-admin-panel-head">
          <h2 className="myn-admin-panel-title">
            Seller Fulfillment Mappings
          </h2>

          <input
            className="myn-admin-input myn-admin-search"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Search seller or warehouse..."
          />
        </div>

        <div className="myn-seller-table-wrap">
          <table className="myn-seller-table">
            <thead>
              <tr>
                <th>Seller</th>
                <th>Assigned Warehouses</th>
                <th>Preferred</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {paginatedMappings.map((mapping) => {
                const preferredWarehouse =
                  warehouseMap[mapping.preferredWarehouseId];

                return (
                  <tr key={mapping.id}>
                    <td>
                      <p className="myn-seller-cell-title">
                        {mapping.sellerName}
                      </p>
                      <p className="myn-seller-cell-meta">{mapping.sellerId}</p>
                    </td>

                    <td>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {mapping.warehouseIds.map((warehouseId) => {
                          const warehouse = warehouseMap[warehouseId];

                          return (
                            <span
                              className="myn-seller-pill is-info"
                              key={warehouseId}
                            >
                              {warehouse?.name ?? `#${warehouseId}`}
                            </span>
                          );
                        })}
                      </div>
                    </td>

                    <td>{preferredWarehouse?.name ?? "Not set"}</td>

                    <td>
                      <span
                        className={`myn-seller-pill ${
                          mapping.active ? "is-success" : "is-info"
                        }`}
                      >
                        {mapping.active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <AdminTableActions
                        itemName={`fulfillment mapping for ${mapping.sellerName}`}
                        isActive={mapping.active}
                        isLoading={updatingId === mapping.id}
                        onEdit={() => handleEdit(mapping)}
                        onToggleStatus={() => void handleToggleStatus(mapping)}
                        onDelete={() => void handleDelete(mapping)}
                      />
                    </td>
                  </tr>
                );
              })}

              {filteredMappings.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <p className="myn-seller-empty">
                      No seller fulfillment mappings found.
                    </p>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <AdminTablePagination
          totalItems={filteredMappings.length}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
          itemLabel="mappings"
        />
      </section>
    </div>
  );
};

export default AdminSellerFulfillmentPage;