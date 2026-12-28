import { useEffect, useMemo, useState } from "react";
import Loader from "../../components/common/Loader";
import { apiClient } from "../../services/apiClient";
import { deliveryService } from "../../services/deliveryService";
import { warehouseService } from "../../services/warehouseService";
import type { DeliveryZone, Warehouse } from "../../types/delivery";
import "../../styles/adminPortal.css";

interface DeliveryAnalyticsOrder {
  id: string;
  orderId?: string;
  totalAmount?: number;
  orderStatus?: string;
  deliveryAddress?: {
    pincode?: string;
    city?: string;
    state?: string;
  };
}

interface ZoneOrderMetric {
  zoneId: number;
  zoneName: string;
  orderCount: number;
  totalRevenue: number;
}

interface WarehouseLoadMetric {
  warehouseId: number;
  warehouseName: string;
  linkedZoneCount: number;
  averageDeliveryDays: number;
}

const AdminDeliveryAnalyticsPage = () => {
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [orders, setOrders] = useState<DeliveryAnalyticsOrder[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const loadData = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const [zoneList, warehouseList, orderList] = await Promise.all([
        deliveryService.getZones(),
        warehouseService.getWarehouses(),
        apiClient.get<DeliveryAnalyticsOrder[]>("/orders"),
      ]);

      setZones(zoneList);
      setWarehouses(warehouseList);
      setOrders(orderList);
    } catch {
      setErrorMessage(
        "Unable to load delivery analytics. Please make sure JSON Server is running.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const activeZones = useMemo(() => {
    return zones.filter((zone) => zone.active);
  }, [zones]);

  const activeWarehouses = useMemo(() => {
    return warehouses.filter((warehouse) => warehouse.active);
  }, [warehouses]);

  const warehouseMap = useMemo(() => {
    return warehouses.reduce<Record<number, Warehouse>>((result, warehouse) => {
      result[warehouse.id] = warehouse;
      return result;
    }, {});
  }, [warehouses]);

  const totalPrefixes = useMemo(() => {
    return zones.reduce((sum, zone) => sum + zone.prefixes.length, 0);
  }, [zones]);

  const averageDeliveryDays = useMemo(() => {
    if (activeZones.length === 0) {
      return 0;
    }

    const totalDays = activeZones.reduce(
      (sum, zone) => sum + zone.deliveryDays,
      0,
    );

    return Number((totalDays / activeZones.length).toFixed(1));
  }, [activeZones]);

  const codAvailableZones = useMemo(() => {
    return activeZones.filter((zone) => zone.cashOnDelivery).length;
  }, [activeZones]);

  const freeDeliveryZones = useMemo(() => {
    return activeZones.filter((zone) => zone.freeDelivery).length;
  }, [activeZones]);

  const zoneOrderMetrics = useMemo<ZoneOrderMetric[]>(() => {
    const getZoneByPincode = (pincode?: string): DeliveryZone | null => {
      if (!pincode || pincode.length < 2) {
        return null;
      }

      const prefix = pincode.substring(0, 2);

      return (
        zones.find(
          (zone) => zone.active && zone.prefixes.includes(prefix),
        ) ?? null
      );
    };

    const metricsMap = new Map<number, ZoneOrderMetric>();

    zones.forEach((zone) => {
      metricsMap.set(zone.id, {
        zoneId: zone.id,
        zoneName: zone.zone,
        orderCount: 0,
        totalRevenue: 0,
      });
    });

    orders.forEach((order) => {
      const matchedZone = getZoneByPincode(order.deliveryAddress?.pincode);

      if (!matchedZone) {
        return;
      }

      const existingMetric = metricsMap.get(matchedZone.id);

      if (!existingMetric) {
        return;
      }

      metricsMap.set(matchedZone.id, {
        ...existingMetric,
        orderCount: existingMetric.orderCount + 1,
        totalRevenue:
          existingMetric.totalRevenue + Number(order.totalAmount ?? 0),
      });
    });

    return Array.from(metricsMap.values()).sort(
      (first, second) => second.orderCount - first.orderCount,
    );
  }, [orders, zones]);

  const warehouseLoadMetrics = useMemo<WarehouseLoadMetric[]>(() => {
    return warehouses
      .map((warehouse) => {
        const linkedZones = zones.filter(
          (zone) => zone.warehouseId === warehouse.id,
        );

        const averageDays =
          linkedZones.length > 0
            ? linkedZones.reduce((sum, zone) => sum + zone.deliveryDays, 0) /
              linkedZones.length
            : 0;

        return {
          warehouseId: warehouse.id,
          warehouseName: warehouse.name,
          linkedZoneCount: linkedZones.length,
          averageDeliveryDays: Number(averageDays.toFixed(1)),
        };
      })
      .sort(
        (first, second) => second.linkedZoneCount - first.linkedZoneCount,
      );
  }, [warehouses, zones]);

  const maxZoneOrderCount = useMemo(() => {
    return Math.max(...zoneOrderMetrics.map((metric) => metric.orderCount), 1);
  }, [zoneOrderMetrics]);

  const maxWarehouseZoneCount = useMemo(() => {
    return Math.max(
      ...warehouseLoadMetrics.map((metric) => metric.linkedZoneCount),
      1,
    );
  }, [warehouseLoadMetrics]);

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value);
  };

  if (isLoading) {
    return <Loader message="Loading delivery analytics..." />;
  }

  return (
    <div className="myn-admin-page">
      <div className="myn-admin-page-head">
        <div>
          <h1 className="myn-admin-page-title">Delivery Analytics</h1>
          <p className="myn-admin-page-sub">
            Track delivery zone coverage, warehouse mapping, SLA and order
            distribution.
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

      <div className="myn-admin-kpi-grid">
        <div className="myn-admin-kpi">
          <div className="myn-admin-kpi-icon is-pink">
            <i className="bi bi-geo-alt" />
          </div>
          <div>
            <p className="myn-admin-kpi-label">Active Zones</p>
            <p className="myn-admin-kpi-value">
              {activeZones.length}/{zones.length}
            </p>
          </div>
        </div>

        <div className="myn-admin-kpi">
          <div className="myn-admin-kpi-icon is-teal">
            <i className="bi bi-building" />
          </div>
          <div>
            <p className="myn-admin-kpi-label">Active Warehouses</p>
            <p className="myn-admin-kpi-value">
              {activeWarehouses.length}/{warehouses.length}
            </p>
          </div>
        </div>

        <div className="myn-admin-kpi">
          <div className="myn-admin-kpi-icon is-amber">
            <i className="bi bi-clock-history" />
          </div>
          <div>
            <p className="myn-admin-kpi-label">Avg Delivery SLA</p>
            <p className="myn-admin-kpi-value">{averageDeliveryDays} Days</p>
          </div>
        </div>

        <div className="myn-admin-kpi">
          <div className="myn-admin-kpi-icon is-charcoal">
            <i className="bi bi-signpost-split" />
          </div>
          <div>
            <p className="myn-admin-kpi-label">Pincode Prefixes</p>
            <p className="myn-admin-kpi-value">{totalPrefixes}</p>
          </div>
        </div>
      </div>

      <div className="myn-admin-two-col">
        <div className="myn-admin-panel" style={{ marginBottom: 0 }}>
          <h2 className="myn-admin-panel-title">Service Availability</h2>
          <p className="myn-admin-page-sub" style={{ marginBottom: 16 }}>
            COD and free delivery status across active delivery zones.
          </p>

          <div className="myn-admin-bar-list">
            <div>
              <div className="myn-admin-bar-head">
                <span className="myn-admin-bar-label">COD Available Zones</span>
                <span className="myn-admin-bar-meta">
                  {codAvailableZones}/{activeZones.length}
                </span>
              </div>

              <div className="myn-admin-bar-track">
                <span
                  className="myn-admin-bar-fill is-charcoal"
                  style={{
                    width: `${
                      activeZones.length
                        ? (codAvailableZones / activeZones.length) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="myn-admin-bar-head">
                <span className="myn-admin-bar-label">Free Delivery Zones</span>
                <span className="myn-admin-bar-meta">
                  {freeDeliveryZones}/{activeZones.length}
                </span>
              </div>

              <div className="myn-admin-bar-track">
                <span
                  className="myn-admin-bar-fill is-teal"
                  style={{
                    width: `${
                      activeZones.length
                        ? (freeDeliveryZones / activeZones.length) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="myn-admin-panel" style={{ marginBottom: 0 }}>
          <h2 className="myn-admin-panel-title">Warehouse Load</h2>

          <div className="myn-admin-bar-list">
            {warehouseLoadMetrics.map((metric) => (
              <div key={metric.warehouseId}>
                <div className="myn-admin-bar-head">
                  <span className="myn-admin-bar-label">
                    {metric.warehouseName}
                  </span>
                  <span className="myn-admin-bar-meta">
                    {metric.linkedZoneCount} zones · Avg{" "}
                    {metric.averageDeliveryDays}d
                  </span>
                </div>

                <div className="myn-admin-bar-track">
                  <span
                    className="myn-admin-bar-fill"
                    style={{
                      width: `${
                        (metric.linkedZoneCount / maxWarehouseZoneCount) * 100
                      }%`,
                    }}
                  />
                </div>
              </div>
            ))}

            {warehouseLoadMetrics.length === 0 ? (
              <p className="myn-admin-page-sub">No warehouses found.</p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="myn-admin-panel">
        <h2 className="myn-admin-panel-title">Zone Order Distribution</h2>

        <div className="myn-admin-zone-grid">
          {zoneOrderMetrics.map((metric) => (
            <div className="myn-admin-zone-card" key={metric.zoneId}>
              <div className="myn-admin-zone-card-head">
                <div>
                  <h3 className="myn-admin-zone-card-title">
                    {metric.zoneName}
                  </h3>
                  <p className="myn-admin-zone-card-sub">
                    Revenue: {formatCurrency(metric.totalRevenue)}
                  </p>
                </div>

                <span className="myn-admin-zone-count">
                  {metric.orderCount} Orders
                </span>
              </div>

              <div className="myn-admin-bar-track">
                <span
                  className="myn-admin-bar-fill"
                  style={{
                    width: `${(metric.orderCount / maxZoneOrderCount) * 100}%`,
                  }}
                />
              </div>
            </div>
          ))}

          {zoneOrderMetrics.length === 0 ? (
            <p className="myn-admin-page-sub">
              No delivery zone metrics found.
            </p>
          ) : null}
        </div>
      </div>

      <div className="myn-admin-panel">
        <h2 className="myn-admin-panel-title">Delivery Zone Details</h2>

        <div className="myn-admin-table-wrap">
          <table className="myn-admin-table">
            <thead>
              <tr>
                <th>Zone</th>
                <th>Prefixes</th>
                <th>Warehouse</th>
                <th>Delivery SLA</th>
                <th>COD</th>
                <th>Free Delivery</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {zones.map((zone) => {
                const warehouse = warehouseMap[zone.warehouseId];

                return (
                  <tr key={zone.id}>
                    <td>
                      <strong>{zone.zone}</strong>
                    </td>

                    <td>{zone.prefixes.join(", ")}</td>

                    <td>{warehouse?.name ?? "Not mapped"}</td>

                    <td>{zone.deliveryDays} Days</td>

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
                  </tr>
                );
              })}

              {zones.length === 0 ? (
                <tr>
                  <td colSpan={7} className="myn-admin-empty-cell">
                    No delivery zones found.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDeliveryAnalyticsPage;