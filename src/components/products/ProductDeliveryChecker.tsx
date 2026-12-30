import { useEffect, useMemo, useState, type FormEvent } from "react";

import { deliveryService } from "../../services/deliveryService";
import { deliverySlaService } from "../../services/deliverySlaService";
import { sellerFulfillmentService } from "../../services/sellerFulfillmentService";
import { warehouseService } from "../../services/warehouseService";

import type {
  DeliverySlaRule,
  DeliveryZone,
  SellerFulfillmentMapping,
  Warehouse
} from "../../types/delivery";
import type { Product } from "../../types/product";

import { isValidPincode } from "../../utils/validation";

import "./pdpSectionsFlat.css";

/* ==========================================================================
   Inline SVG Icons
   ========================================================================== */

const TruckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="1" y="3" width="15" height="13" />
    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
    <circle cx="5.5" cy="18.5" r="2.5" />
    <circle cx="18.5" cy="18.5" r="2.5" />
  </svg>
);

const PinIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const AlertCircleIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const CalendarCheckIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
    <path d="m9 16 2 2 4-4" />
  </svg>
);

const BuildingIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="4" y="2" width="16" height="20" rx="1" />
    <line x1="9" y1="6" x2="9" y2="6.01" />
    <line x1="15" y1="6" x2="15" y2="6.01" />
    <line x1="9" y1="10" x2="9" y2="10.01" />
    <line x1="15" y1="10" x2="15" y2="10.01" />
    <line x1="9" y1="14" x2="9" y2="14.01" />
    <line x1="15" y1="14" x2="15" y2="14.01" />
    <path d="M9 22v-4h6v4" />
  </svg>
);

const StoreIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 9l1.5-5h15L21 9" />
    <path d="M3 9v10a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V9" />
    <path d="M9 20v-6h6v6" />
  </svg>
);

const SpeedometerIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m12 14 4-4" />
    <path d="M3.34 19a10 10 0 1 1 17.32 0" />
  </svg>
);

const WalletIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
    <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
    <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
  </svg>
);

const GiftIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="8" width="18" height="4" rx="1" />
    <path d="M12 8v13" />
    <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
    <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
  </svg>
);

/* ==========================================================================
   Types
   ========================================================================== */

interface ProductDeliveryCheckerProps {
  product: Product;
}

interface DeliveryInfo {
  zone: DeliveryZone;
  warehouse?: Warehouse;
  sellerMapping?: SellerFulfillmentMapping;
  slaRule?: DeliverySlaRule;
  estimatedDate: string;
  finalDeliveryDays: number;
  fulfillmentMessage: string;
}

/* ==========================================================================
   Product Delivery Checker
   ========================================================================== */

const ProductDeliveryChecker = ({ product }: ProductDeliveryCheckerProps) => {
  const [pincode, setPincode] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [slaRules, setSlaRules] = useState<DeliverySlaRule[]>([]);
  const [sellerMappings, setSellerMappings] = useState<
    SellerFulfillmentMapping[]
  >([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [deliveryInfo, setDeliveryInfo] = useState<DeliveryInfo | null>(null);

  useEffect(() => {
    const loadDeliveryData = async (): Promise<void> => {
      try {
        setIsLoading(true);

        const [zoneList, warehouseList, slaRuleList, mappingList] =
          await Promise.all([
            deliveryService.getZones(),
            warehouseService.getWarehouses(),
            deliverySlaService.getRules(),
            sellerFulfillmentService.getMappings()
          ]);

        setZones(zoneList);
        setWarehouses(warehouseList);
        setSlaRules(slaRuleList);
        setSellerMappings(mappingList);
      } catch {
        setError("Unable to load delivery settings. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    void loadDeliveryData();
  }, []);

  const warehouseMap = useMemo(() => {
    return warehouses.reduce<Record<number, Warehouse>>((result, warehouse) => {
      result[warehouse.id] = warehouse;
      return result;
    }, {});
  }, [warehouses]);

  const activeSlaRule = useMemo(() => {
    return (
      slaRules
        .filter((rule) => rule.active && rule.category === product.category)
        .sort(
          (firstRule, secondRule) =>
            firstRule.priority - secondRule.priority
        )[0] ?? undefined
    );
  }, [slaRules, product.category]);

  const activeSellerMapping = useMemo(() => {
    if (!product.sellerId) {
      return undefined;
    }

    return sellerMappings.find(
      (mapping) => mapping.active && mapping.sellerId === product.sellerId
    );
  }, [sellerMappings, product.sellerId]);

  const getEstimatedDeliveryDate = (deliveryDays: number): string => {
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + deliveryDays);

    return deliveryDate.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short"
    });
  };

  const getFulfillmentWarehouse = (
    matchedZone: DeliveryZone
  ): {
    warehouse?: Warehouse;
    fulfillmentMessage: string;
    additionalSellerDays: number;
  } => {
    const zoneWarehouse = warehouseMap[matchedZone.warehouseId];

    if (!activeSellerMapping) {
      return {
        warehouse: zoneWarehouse,
        fulfillmentMessage: "Fulfilled through zone warehouse routing.",
        additionalSellerDays: 0
      };
    }

    if (activeSellerMapping.warehouseIds.includes(matchedZone.warehouseId)) {
      return {
        warehouse: zoneWarehouse,
        fulfillmentMessage: "Seller ships from the mapped zone warehouse.",
        additionalSellerDays: 0
      };
    }

    const preferredWarehouse =
      warehouseMap[activeSellerMapping.preferredWarehouseId];

    if (preferredWarehouse?.active) {
      return {
        warehouse: preferredWarehouse,
        fulfillmentMessage:
          "Seller does not ship from this zone warehouse. Preferred seller warehouse applied.",
        additionalSellerDays: 1
      };
    }

    const fallbackWarehouseId = activeSellerMapping.warehouseIds.find(
      (warehouseId) => warehouseMap[warehouseId]?.active
    );

    const fallbackWarehouse = fallbackWarehouseId
      ? warehouseMap[fallbackWarehouseId]
      : undefined;

    return {
      warehouse: fallbackWarehouse ?? zoneWarehouse,
      fulfillmentMessage: fallbackWarehouse
        ? "Fallback active seller warehouse applied."
        : "Zone warehouse applied because seller warehouses are unavailable.",
      additionalSellerDays: fallbackWarehouse ? 2 : 0
    };
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    if (!pincode.trim()) {
      setError("Please enter pincode.");
      setDeliveryInfo(null);
      return;
    }

    if (!isValidPincode(pincode)) {
      setError("Please enter a valid 6-digit pincode.");
      setDeliveryInfo(null);
      return;
    }

    const prefix = pincode.substring(0, 2);
    const matchedZone = zones.find(
      (zone) => zone.active && zone.prefixes.includes(prefix)
    );

    if (!matchedZone) {
      setError("Delivery information is unavailable for this pincode.");
      setDeliveryInfo(null);
      return;
    }

    const fulfillmentResult = getFulfillmentWarehouse(matchedZone);

    if (fulfillmentResult.warehouse && !fulfillmentResult.warehouse.active) {
      setError("Selected fulfillment warehouse is inactive.");
      setDeliveryInfo(null);
      return;
    }

    const categoryHandlingDays = activeSlaRule?.handlingDays ?? 0;
    const categoryAdditionalDays = activeSlaRule?.additionalDays ?? 0;

    const finalDeliveryDays =
      matchedZone.deliveryDays +
      categoryHandlingDays +
      categoryAdditionalDays +
      fulfillmentResult.additionalSellerDays;

    setError("");
    setDeliveryInfo({
      zone: matchedZone,
      warehouse: fulfillmentResult.warehouse,
      sellerMapping: activeSellerMapping,
      slaRule: activeSlaRule,
      finalDeliveryDays,
      fulfillmentMessage: fulfillmentResult.fulfillmentMessage,
      estimatedDate: getEstimatedDeliveryDate(finalDeliveryDays)
    });
  };

  const titleId = `product-delivery-title-${product.id ?? "default"}`;
  const inputId = `product-delivery-pincode-${product.id ?? "default"}`;

  return (
    <section className="mdel-panel" aria-labelledby={titleId}>
      <div className="mdel-header">
        <div>
          <h3 id={titleId} className="mdel-title">
            <TruckIcon />
            <span>Delivery Options</span>
          </h3>
          <p className="mdel-subtitle">
            Estimate is based on pincode, product category and seller warehouse.
          </p>
        </div>

        <span className="mdel-header-icon">
          <PinIcon />
        </span>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mdel-form">
        <label htmlFor={inputId} className="pdp-sec-sr-only">
          Enter 6-digit delivery pincode
        </label>
        <input
          id={inputId}
          type="text"
          className={`mdel-input${error ? " is-invalid" : ""}`}
          placeholder="Enter pincode"
          value={pincode}
          maxLength={6}
          inputMode="numeric"
          autoComplete="postal-code"
          aria-invalid={Boolean(error)}
          onChange={(event) => {
            setPincode(event.target.value.replace(/\D/g, ""));
            setError("");
            setDeliveryInfo(null);
          }}
        />

        <button
          type="submit"
          className="mdel-check-btn"
          disabled={isLoading}
        >
          {isLoading ? "Loading" : "Check"}
        </button>
      </form>

      {error ? (
        <div className="mdel-error" role="alert">
          <AlertCircleIcon />
          <span>{error}</span>
        </div>
      ) : null}

      {deliveryInfo ? (
        <div className="mdel-result" aria-live="polite">
          <div className="mdel-item">
            <span className="mdel-item-icon">
              <CalendarCheckIcon />
            </span>
            <div className="mdel-item-body">
              <strong>Delivery by {deliveryInfo.estimatedDate}</strong>
              <p>Estimated delivery in {deliveryInfo.finalDeliveryDays} days.</p>
            </div>
          </div>

          <div className="mdel-item">
            <span className="mdel-item-icon is-neutral">
              <BuildingIcon />
            </span>
            <div className="mdel-item-body">
              <strong>
                {deliveryInfo.warehouse?.name ?? "Nearest Fulfillment Center"}
              </strong>
              <p>{deliveryInfo.zone.zone}</p>
            </div>
          </div>

          <div className="mdel-item">
            <span className="mdel-item-icon is-neutral">
              <StoreIcon />
            </span>
            <div className="mdel-item-body">
              <strong>
                {deliveryInfo.sellerMapping?.sellerName ??
                  product.sellerName ??
                  "ShopEase Seller"}
              </strong>
              <p>{deliveryInfo.fulfillmentMessage}</p>
            </div>
          </div>

          {deliveryInfo.slaRule ? (
            <div className="mdel-item">
              <span className="mdel-item-icon is-neutral">
                <SpeedometerIcon />
              </span>
              <div className="mdel-item-body">
                <strong>Category SLA Applied</strong>
                <p>
                  Handling: {deliveryInfo.slaRule.handlingDays} day(s), Extra:{" "}
                  {deliveryInfo.slaRule.additionalDays} day(s).
                </p>
              </div>
            </div>
          ) : null}

          <div className="mdel-item">
            <span
              className={`mdel-item-icon${
                deliveryInfo.zone.cashOnDelivery ? "" : " is-warning"
              }`}
            >
              <WalletIcon />
            </span>
            <div className="mdel-item-body">
              <strong>
                {deliveryInfo.zone.cashOnDelivery
                  ? "Cash on Delivery Available"
                  : "Cash on Delivery Not Available"}
              </strong>
              <p>Payment options may vary by location.</p>
            </div>
          </div>

          <div className="mdel-item">
            <span
              className={`mdel-item-icon${
                deliveryInfo.zone.freeDelivery ? "" : " is-neutral"
              }`}
            >
              <GiftIcon />
            </span>
            <div className="mdel-item-body">
              <strong>
                {deliveryInfo.zone.freeDelivery
                  ? "Free Delivery"
                  : "Standard Delivery Charges Apply"}
              </strong>
              <p>Delivery charges are calculated during checkout.</p>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
};

export default ProductDeliveryChecker;