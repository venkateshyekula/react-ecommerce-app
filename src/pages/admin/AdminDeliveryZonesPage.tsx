import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { deliveryService } from "../../services/deliveryService";
import { warehouseService } from "../../services/warehouseService";
import type {
  CreateWarehouseInput,
  CreateZoneInput,
  DeliveryZone,
  Warehouse,
} from "../../types/delivery";
import AdminTableActions from "../../components/admin/AdminTableActions";
import AdminTablePagination from "../../components/admin/AdminTablePagination";
import { useAdminTablePagination } from "../../hooks/useAdminTablePagination";
import "../../styles/adminPortal.css";

interface ZoneFormValues {
  zone: string;
  prefixes: string;
  warehouseId: string;
  deliveryDays: string;
  cashOnDelivery: boolean;
  freeDelivery: boolean;
  active: boolean;
}

interface WarehouseFormValues {
  name: string;
  city: string;
  state: string;
  active: boolean;
}

const initialZoneFormValues: ZoneFormValues = {
  zone: "",
  prefixes: "",
  warehouseId: "",
  deliveryDays: "2",
  cashOnDelivery: true,
  freeDelivery: true,
  active: true,
};

const initialWarehouseFormValues: WarehouseFormValues = {
  name: "",
  city: "",
  state: "",
  active: true,
};

type AdminDeliveryTab = "ZONES" | "WAREHOUSES";

const AdminDeliveryZonesPage = () => {
  const [activeTab, setActiveTab] = useState<AdminDeliveryTab>("ZONES");

  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);

  const [zoneFormValues, setZoneFormValues] = useState<ZoneFormValues>(
    initialZoneFormValues,
  );
  const [warehouseFormValues, setWarehouseFormValues] =
    useState<WarehouseFormValues>(initialWarehouseFormValues);

  const [editingZone, setEditingZone] = useState<DeliveryZone | null>(null);
  const [editingWarehouse, setEditingWarehouse] = useState<Warehouse | null>(
    null,
  );

  const [zoneSearch, setZoneSearch] = useState<string>("");
  const [warehouseSearch, setWarehouseSearch] = useState<string>("");

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSavingZone, setIsSavingZone] = useState<boolean>(false);
  const [isSavingWarehouse, setIsSavingWarehouse] = useState<boolean>(false);
  const [updatingId, setUpdatingId] = useState<string | number>("");

  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const loadData = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const [zoneList, warehouseList] = await Promise.all([
        deliveryService.getZones(),
        warehouseService.getWarehouses(),
      ]);

      setZones(zoneList);
      setWarehouses(warehouseList);
    } catch {
      setErrorMessage(
        "Unable to load delivery settings. Please make sure JSON Server is running.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const warehouseMap = useMemo(() => {
    return warehouses.reduce<Record<number, Warehouse>>((result, warehouse) => {
      result[warehouse.id] = warehouse;
      return result;
    }, {});
  }, [warehouses]);

  const warehouseOptions = useMemo(() => {
    return [
      { value: "", label: "Select Warehouse" },
      ...warehouses
        .filter((warehouse) => warehouse.active)
        .map((warehouse) => ({
          value: String(warehouse.id),
          label: warehouse.name,
        })),
    ];
  }, [warehouses]);

  const filteredZones = useMemo(() => {
    const query = zoneSearch.trim().toLowerCase();

    return zones.filter((zone) => {
      const warehouseName = warehouseMap[zone.warehouseId]?.name ?? "";

      return (
        !query ||
        zone.zone.toLowerCase().includes(query) ||
        zone.prefixes.join(", ").toLowerCase().includes(query) ||
        warehouseName.toLowerCase().includes(query)
      );
    });
  }, [zones, zoneSearch, warehouseMap]);

  const {
    currentPage: zoneCurrentPage,
    itemsPerPage: zoneItemsPerPage,
    paginatedItems: paginatedZones,
    setCurrentPage: setZoneCurrentPage,
    setItemsPerPage: setZoneItemsPerPage,
  } = useAdminTablePagination({
    items: filteredZones,
    defaultItemsPerPage: 5,
    resetDependencies: [zoneSearch],
  });

  const filteredWarehouses = useMemo(() => {
    const query = warehouseSearch.trim().toLowerCase();

    return warehouses.filter((warehouse) => {
      return (
        !query ||
        warehouse.name.toLowerCase().includes(query) ||
        warehouse.city.toLowerCase().includes(query) ||
        warehouse.state.toLowerCase().includes(query)
      );
    });
  }, [warehouses, warehouseSearch]);

  const {
    currentPage: warehouseCurrentPage,
    itemsPerPage: warehouseItemsPerPage,
    paginatedItems: paginatedWarehouses,
    setCurrentPage: setWarehouseCurrentPage,
    setItemsPerPage: setWarehouseItemsPerPage,
  } = useAdminTablePagination({
    items: filteredWarehouses,
    defaultItemsPerPage: 5,
    resetDependencies: [warehouseSearch],
  });

  const parsePrefixes = (value: string): string[] => {
    return value
      .split(",")
      .map((prefix) => prefix.trim())
      .filter(Boolean);
  };

  const resetZoneForm = (): void => {
    setZoneFormValues(initialZoneFormValues);
    setEditingZone(null);
  };

  const resetWarehouseForm = (): void => {
    setWarehouseFormValues(initialWarehouseFormValues);
    setEditingWarehouse(null);
  };

  const handleZoneChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const { name, value, type, checked } = event.target;

    setZoneFormValues((previousValues) => ({
      ...previousValues,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleWarehouseSelect = (warehouseId: string): void => {
    setZoneFormValues((previousValues) => ({
      ...previousValues,
      warehouseId,
    }));

    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleWarehouseChange = (
    event: ChangeEvent<HTMLInputElement>,
  ): void => {
    const { name, value, type, checked } = event.target;

    setWarehouseFormValues((previousValues) => ({
      ...previousValues,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrorMessage("");
    setSuccessMessage("");
  };

  const validateZoneForm = (): boolean => {
    if (!zoneFormValues.zone.trim()) {
      setErrorMessage("Zone name is required.");
      return false;
    }

    if (parsePrefixes(zoneFormValues.prefixes).length === 0) {
      setErrorMessage("Please enter at least one pincode prefix.");
      return false;
    }

    if (!zoneFormValues.warehouseId) {
      setErrorMessage("Please select a warehouse.");
      return false;
    }

    if (Number(zoneFormValues.deliveryDays) <= 0) {
      setErrorMessage("Delivery days must be greater than zero.");
      return false;
    }

    return true;
  };

  const validateWarehouseForm = (): boolean => {
    if (!warehouseFormValues.name.trim()) {
      setErrorMessage("Warehouse name is required.");
      return false;
    }

    if (!warehouseFormValues.city.trim()) {
      setErrorMessage("City is required.");
      return false;
    }

    if (!warehouseFormValues.state.trim()) {
      setErrorMessage("State is required.");
      return false;
    }

    return true;
  };

  const buildZonePayload = (): CreateZoneInput => {
    return {
      zone: zoneFormValues.zone.trim(),
      prefixes: parsePrefixes(zoneFormValues.prefixes),
      warehouseId: Number(zoneFormValues.warehouseId),
      deliveryDays: Number(zoneFormValues.deliveryDays),
      cashOnDelivery: zoneFormValues.cashOnDelivery,
      freeDelivery: zoneFormValues.freeDelivery,
      active: zoneFormValues.active,
    };
  };

  const buildWarehousePayload = (): CreateWarehouseInput => {
    return {
      name: warehouseFormValues.name.trim(),
      city: warehouseFormValues.city.trim(),
      state: warehouseFormValues.state.trim(),
      active: warehouseFormValues.active,
    };
  };

  const handleZoneSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();

    if (!validateZoneForm()) {
      return;
    }

    try {
      setIsSavingZone(true);
      setErrorMessage("");
      setSuccessMessage("");

      const payload = buildZonePayload();

      if (editingZone) {
        const updatedZone = await deliveryService.updateZone(
          editingZone.id,
          payload,
        );

        setZones((previousZones) =>
          previousZones.map((zone) =>
            zone.id === updatedZone.id ? updatedZone : zone,
          ),
        );

        setSuccessMessage("Delivery zone updated successfully.");
      } else {
        const createdZone = await deliveryService.createZone(payload);

        setZones((previousZones) => [createdZone, ...previousZones]);
        setSuccessMessage("Delivery zone created successfully.");
      }

      resetZoneForm();
    } catch {
      setErrorMessage("Unable to save delivery zone.");
    } finally {
      setIsSavingZone(false);
    }
  };

  const handleWarehouseSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();

    if (!validateWarehouseForm()) {
      return;
    }

    try {
      setIsSavingWarehouse(true);
      setErrorMessage("");
      setSuccessMessage("");

      const payload = buildWarehousePayload();

      if (editingWarehouse) {
        const updatedWarehouse = await warehouseService.updateWarehouse(
          editingWarehouse.id,
          payload,
        );

        setWarehouses((previousWarehouses) =>
          previousWarehouses.map((warehouse) =>
            warehouse.id === updatedWarehouse.id ? updatedWarehouse : warehouse,
          ),
        );

        setSuccessMessage("Warehouse updated successfully.");
      } else {
        const createdWarehouse =
          await warehouseService.createWarehouse(payload);

        setWarehouses((previousWarehouses) => [
          createdWarehouse,
          ...previousWarehouses,
        ]);

        setSuccessMessage("Warehouse created successfully.");
      }

      resetWarehouseForm();
    } catch {
      setErrorMessage("Unable to save warehouse.");
    } finally {
      setIsSavingWarehouse(false);
    }
  };

  const handleEditZone = (zone: DeliveryZone): void => {
    setActiveTab("ZONES");
    setEditingZone(zone);

    setZoneFormValues({
      zone: zone.zone,
      prefixes: zone.prefixes.join(", "),
      warehouseId: String(zone.warehouseId),
      deliveryDays: String(zone.deliveryDays),
      cashOnDelivery: zone.cashOnDelivery,
      freeDelivery: zone.freeDelivery,
      active: zone.active,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleEditWarehouse = (warehouse: Warehouse): void => {
    setActiveTab("WAREHOUSES");
    setEditingWarehouse(warehouse);

    setWarehouseFormValues({
      name: warehouse.name,
      city: warehouse.city,
      state: warehouse.state,
      active: warehouse.active,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleZoneStatus = async (zone: DeliveryZone): Promise<void> => {
    try {
      setUpdatingId(zone.id);

      const updatedZone = await deliveryService.updateZone(zone.id, {
        active: !zone.active,
      });

      setZones((previousZones) =>
        previousZones.map((existingZone) =>
          existingZone.id === updatedZone.id ? updatedZone : existingZone,
        ),
      );
    } catch {
      setErrorMessage("Unable to update zone status.");
    } finally {
      setUpdatingId("");
    }
  };

  const handleToggleWarehouseStatus = async (
    warehouse: Warehouse,
  ): Promise<void> => {
    try {
      setUpdatingId(warehouse.id);

      const updatedWarehouse = await warehouseService.updateWarehouse(
        warehouse.id,
        {
          active: !warehouse.active,
        },
      );

      setWarehouses((previousWarehouses) =>
        previousWarehouses.map((existingWarehouse) =>
          existingWarehouse.id === updatedWarehouse.id
            ? updatedWarehouse
            : existingWarehouse,
        ),
      );
    } catch {
      setErrorMessage("Unable to update warehouse status.");
    } finally {
      setUpdatingId("");
    }
  };

  const handleDeleteZone = async (zone: DeliveryZone): Promise<void> => {
    const shouldDelete = window.confirm(
      `Delete delivery zone "${zone.zone}"? This action cannot be undone.`,
    );

    if (!shouldDelete) {
      return;
    }

    try {
      setUpdatingId(zone.id);

      await deliveryService.deleteZone(zone.id);

      setZones((previousZones) =>
        previousZones.filter((existingZone) => existingZone.id !== zone.id),
      );

      if (editingZone?.id === zone.id) {
        resetZoneForm();
      }
    } catch {
      setErrorMessage("Unable to delete delivery zone.");
    } finally {
      setUpdatingId("");
    }
  };

  const handleDeleteWarehouse = async (warehouse: Warehouse): Promise<void> => {
    const linkedZones = zones.filter(
      (zone) => zone.warehouseId === warehouse.id,
    );

    if (linkedZones.length > 0) {
      setErrorMessage(
        "This warehouse is linked to delivery zones. Please update those zones before deleting.",
      );
      return;
    }

    const shouldDelete = window.confirm(
      `Delete warehouse "${warehouse.name}"? This action cannot be undone.`,
    );

    if (!shouldDelete) {
      return;
    }

    try {
      setUpdatingId(warehouse.id);

      await warehouseService.deleteWarehouse(warehouse.id);

      setWarehouses((previousWarehouses) =>
        previousWarehouses.filter(
          (existingWarehouse) => existingWarehouse.id !== warehouse.id,
        ),
      );

      if (editingWarehouse?.id === warehouse.id) {
        resetWarehouseForm();
      }
    } catch {
      setErrorMessage("Unable to delete warehouse.");
    } finally {
      setUpdatingId("");
    }
  };

  if (isLoading) {
    return <Loader message="Loading delivery management..." />;
  }

  return (
    <div className="myn-admin-page">
      <div className="myn-admin-page-head">
        <div>
          <h1 className="myn-admin-page-title">Delivery &amp; Fulfillment</h1>
          <p className="myn-admin-page-sub">
            Manage delivery zones, pincode prefixes, warehouses, COD and free
            delivery rules.
          </p>
        </div>

        <button
          type="button"
          className="myn-admin-btn myn-admin-btn-outline"
          onClick={() => void loadData()}
        >
          <i className="bi bi-arrow-repeat" />
          Refresh
        </button>
      </div>

      {errorMessage ? (
        <div className="myn-admin-notice is-error" role="alert">
          {errorMessage}
        </div>
      ) : null}

      {successMessage ? (
        <div className="myn-admin-notice is-success" role="alert">
          {successMessage}
        </div>
      ) : null}

      <div className="myn-admin-tab-bar" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "ZONES"}
          className={`myn-admin-tab-btn${activeTab === "ZONES" ? " is-active" : ""}`}
          onClick={() => setActiveTab("ZONES")}
        >
          <i className="bi bi-geo-alt" />
          Delivery Zones
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "WAREHOUSES"}
          className={`myn-admin-tab-btn${activeTab === "WAREHOUSES" ? " is-active" : ""}`}
          onClick={() => setActiveTab("WAREHOUSES")}
        >
          <i className="bi bi-building" />
          Warehouses
        </button>
      </div>

      {activeTab === "ZONES" ? (
        <>
          <div className="myn-admin-panel">
            <h2 className="myn-admin-panel-title">
              {editingZone ? "Edit Delivery Zone" : "Create Delivery Zone"}
            </h2>

            <form onSubmit={handleZoneSubmit}>
              <div className="myn-admin-form-grid">
                <div className="myn-admin-col-4">
                  <label className="myn-admin-label" htmlFor="zoneName">
                    Zone Name
                  </label>
                  <input
                    id="zoneName"
                    name="zone"
                    className="myn-admin-input"
                    value={zoneFormValues.zone}
                    onChange={handleZoneChange}
                    placeholder="Zone Name"
                  />
                </div>

                <div className="myn-admin-col-4">
                  <label className="myn-admin-label" htmlFor="zonePrefixes">
                    Pincode Prefixes
                  </label>
                  <input
                    id="zonePrefixes"
                    name="prefixes"
                    className="myn-admin-input"
                    value={zoneFormValues.prefixes}
                    onChange={handleZoneChange}
                    placeholder="e.g. 50, 51, 52"
                  />
                  <span className="myn-admin-field-help">
                    Enter comma separated 2-digit prefixes.
                  </span>
                </div>

                <div className="myn-admin-col-4">
                  <label className="myn-admin-label" htmlFor="zoneWarehouseId">
                    Warehouse
                  </label>
                  <ResponsiveDropdown
                    id="zoneWarehouseId"
                    value={zoneFormValues.warehouseId}
                    options={warehouseOptions}
                    onChange={handleWarehouseSelect}
                    placeholder="Select Warehouse"
                  />
                </div>

                <div className="myn-admin-col-3">
                  <label className="myn-admin-label" htmlFor="zoneDeliveryDays">
                    Delivery Days
                  </label>
                  <input
                    id="zoneDeliveryDays"
                    name="deliveryDays"
                    type="number"
                    min={1}
                    className="myn-admin-input"
                    value={zoneFormValues.deliveryDays}
                    onChange={handleZoneChange}
                    placeholder="2"
                  />
                </div>

                <div className="myn-admin-col-3 myn-admin-check-row">
                  <label
                    htmlFor="zoneCashOnDelivery"
                    className="myn-admin-check"
                  >
                    <input
                      id="zoneCashOnDelivery"
                      name="cashOnDelivery"
                      type="checkbox"
                      checked={zoneFormValues.cashOnDelivery}
                      onChange={handleZoneChange}
                    />
                    COD Available
                  </label>
                </div>

                <div className="myn-admin-col-3 myn-admin-check-row">
                  <label htmlFor="zoneFreeDelivery" className="myn-admin-check">
                    <input
                      id="zoneFreeDelivery"
                      name="freeDelivery"
                      type="checkbox"
                      checked={zoneFormValues.freeDelivery}
                      onChange={handleZoneChange}
                    />
                    Free Delivery
                  </label>
                </div>

                <div className="myn-admin-col-3 myn-admin-check-row">
                  <label htmlFor="zoneActive" className="myn-admin-check">
                    <input
                      id="zoneActive"
                      name="active"
                      type="checkbox"
                      checked={zoneFormValues.active}
                      onChange={handleZoneChange}
                    />
                    Active
                  </label>
                </div>

                <div className="myn-admin-col-12 myn-admin-form-actions">
                  {editingZone ? (
                    <button
                      type="button"
                      className="myn-admin-btn myn-admin-btn-secondary"
                      onClick={resetZoneForm}
                      disabled={isSavingZone}
                    >
                      Cancel
                    </button>
                  ) : null}

                  <button
                    type="submit"
                    className="myn-admin-btn myn-admin-btn-primary"
                    disabled={isSavingZone}
                  >
                    {isSavingZone
                      ? "Saving..."
                      : editingZone
                        ? "Update Zone"
                        : "Create Zone"}
                  </button>
                </div>
              </div>
            </form>
          </div>

          <div className="myn-admin-panel">
            <div className="myn-admin-panel-head">
              <h2 className="myn-admin-panel-title">Delivery Zones</h2>

              <input
                className="myn-admin-input myn-admin-search"
                value={zoneSearch}
                onChange={(event) => setZoneSearch(event.target.value)}
                placeholder="Search zones..."
              />
            </div>

            <div className="myn-admin-table-wrap">
              <table className="myn-admin-table">
                <thead>
                  <tr>
                    <th>Zone</th>
                    <th>Prefixes</th>
                    <th>Warehouse</th>
                    <th>Days</th>
                    <th>COD</th>
                    <th>Free Delivery</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedZones.map((zone) => {
                    const warehouse = warehouseMap[zone.warehouseId];

                    return (
                      <tr key={zone.id}>
                        <td>
                          <strong>{zone.zone}</strong>
                        </td>

                        <td>{zone.prefixes.join(", ")}</td>

                        <td>{warehouse?.name ?? "Not mapped"}</td>

                        <td>{zone.deliveryDays}</td>

                        <td>
                          <span
                            className={`myn-admin-pill ${
                              zone.cashOnDelivery ? "is-success" : "is-muted"
                            }`}
                          >
                            {zone.cashOnDelivery ? "Yes" : "No"}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`myn-admin-pill ${
                              zone.freeDelivery ? "is-success" : "is-muted"
                            }`}
                          >
                            {zone.freeDelivery ? "Yes" : "No"}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`myn-admin-pill ${
                              zone.active ? "is-success" : "is-muted"
                            }`}
                          >
                            {zone.active ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td>
                          <AdminTableActions
                            itemName={`delivery zone ${zone.zone}`}
                            isActive={zone.active}
                            isLoading={updatingId === zone.id}
                            onEdit={() => handleEditZone(zone)}
                            onToggleStatus={() =>
                              void handleToggleZoneStatus(zone)
                            }
                            onDelete={() => void handleDeleteZone(zone)}
                          />
                        </td>
                      </tr>
                    );
                  })}

                  {filteredZones.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="myn-admin-empty-cell">
                        No delivery zones found.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>

            <AdminTablePagination
              totalItems={filteredZones.length}
              currentPage={zoneCurrentPage}
              itemsPerPage={zoneItemsPerPage}
              onPageChange={setZoneCurrentPage}
              onItemsPerPageChange={setZoneItemsPerPage}
              itemLabel="zones"
            />
          </div>
        </>
      ) : null}

      {activeTab === "WAREHOUSES" ? (
        <>
          <div className="myn-admin-panel">
            <h2 className="myn-admin-panel-title">
              {editingWarehouse ? "Edit Warehouse" : "Create Warehouse"}
            </h2>

            <form onSubmit={handleWarehouseSubmit}>
              <div className="myn-admin-form-grid">
                <div className="myn-admin-col-4">
                  <label className="myn-admin-label" htmlFor="warehouseName">
                    Warehouse Name
                  </label>
                  <input
                    id="warehouseName"
                    name="name"
                    className="myn-admin-input"
                    value={warehouseFormValues.name}
                    onChange={handleWarehouseChange}
                    placeholder="Warehouse Name"
                  />
                </div>

                <div className="myn-admin-col-3">
                  <label className="myn-admin-label" htmlFor="warehouseCity">
                    City
                  </label>
                  <input
                    id="warehouseCity"
                    name="city"
                    className="myn-admin-input"
                    value={warehouseFormValues.city}
                    onChange={handleWarehouseChange}
                    placeholder="Enter City Name"
                  />
                </div>

                <div className="myn-admin-col-3">
                  <label className="myn-admin-label" htmlFor="warehouseState">
                    State
                  </label>
                  <input
                    id="warehouseState"
                    name="state"
                    className="myn-admin-input"
                    value={warehouseFormValues.state}
                    onChange={handleWarehouseChange}
                    placeholder="Enter State"
                  />
                </div>

                <div className="myn-admin-col-2 myn-admin-check-row">
                  <label htmlFor="warehouseActive" className="myn-admin-check">
                    <input
                      id="warehouseActive"
                      name="active"
                      type="checkbox"
                      checked={warehouseFormValues.active}
                      onChange={handleWarehouseChange}
                    />
                    Active
                  </label>
                </div>

                <div className="myn-admin-col-12 myn-admin-form-actions">
                  {editingWarehouse ? (
                    <button
                      type="button"
                      className="myn-admin-btn myn-admin-btn-secondary"
                      onClick={resetWarehouseForm}
                      disabled={isSavingWarehouse}
                    >
                      Cancel
                    </button>
                  ) : null}

                  <button
                    type="submit"
                    className="myn-admin-btn myn-admin-btn-primary"
                    disabled={isSavingWarehouse}
                  >
                    {isSavingWarehouse
                      ? "Saving..."
                      : editingWarehouse
                        ? "Update Warehouse"
                        : "Create Warehouse"}
                  </button>
                </div>
              </div>
            </form>
          </div>

          <div className="myn-admin-panel">
            <div className="myn-admin-panel-head">
              <h2 className="myn-admin-panel-title">Warehouses</h2>

              <input
                className="myn-admin-input myn-admin-search"
                value={warehouseSearch}
                onChange={(event) => setWarehouseSearch(event.target.value)}
                placeholder="Search warehouses..."
              />
            </div>

            <div className="myn-admin-table-wrap">
              <table className="myn-admin-table">
                <thead>
                  <tr>
                    <th>Warehouse</th>
                    <th>City</th>
                    <th>State</th>
                    <th>Linked Zones</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedWarehouses.map((warehouse) => {
                    const linkedZoneCount = zones.filter(
                      (zone) => zone.warehouseId === warehouse.id,
                    ).length;

                    return (
                      <tr key={warehouse.id}>
                        <td>
                          <strong>{warehouse.name}</strong>
                        </td>

                        <td>{warehouse.city}</td>

                        <td>{warehouse.state}</td>

                        <td>{linkedZoneCount}</td>

                        <td>
                          <span
                            className={`myn-admin-pill ${
                              warehouse.active ? "is-success" : "is-muted"
                            }`}
                          >
                            {warehouse.active ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td>
                          <AdminTableActions
                            itemName={`warehouse ${warehouse.name}`}
                            isActive={warehouse.active}
                            isLoading={updatingId === warehouse.id}
                            onEdit={() => handleEditWarehouse(warehouse)}
                            onToggleStatus={() =>
                              void handleToggleWarehouseStatus(warehouse)
                            }
                            onDelete={() =>
                              void handleDeleteWarehouse(warehouse)
                            }
                          />
                        </td>
                      </tr>
                    );
                  })}

                  {filteredWarehouses.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="myn-admin-empty-cell">
                        No warehouses found.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>

            <AdminTablePagination
              totalItems={filteredWarehouses.length}
              currentPage={warehouseCurrentPage}
              itemsPerPage={warehouseItemsPerPage}
              onPageChange={setWarehouseCurrentPage}
              onItemsPerPageChange={setWarehouseItemsPerPage}
              itemLabel="warehouses"
            />
          </div>
        </>
      ) : null}
    </div>
  );
};

export default AdminDeliveryZonesPage;