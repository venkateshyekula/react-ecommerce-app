import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import Loader from "../../components/common/Loader";
import { useAuth } from "../../context/useAuth";
import { orderService } from "../../services/orderService";
import { sellerService } from "../../services/sellerService";
import type { Order, OrderStatus } from "../../types/order";
import type { Product } from "../../types/product";
import { formatCurrency } from "../../utils/currencyFormatter";
import "../../styles/sellerPortal.css";

const sellerEditableStatuses: OrderStatus[] = [
  "Packed",
  "Shipped",
  "Out for Delivery",
];

const getOrderStatusPillClass = (status: string): string => {
  switch (status) {
    case "Delivered":
      return "is-success";
    case "Cancelled":
    case "Order Cancelled":
      return "is-danger";
    case "Return Requested":
    case "Returned":
      return "is-warning";
    case "Shipped":
    case "Out for Delivery":
      return "is-info";
    default:
      return "is-pink";
  }
};

interface StatusDropdownProps {
  orderId: string;
  currentStatus: OrderStatus;
  disabled: boolean;
  isUpdating: boolean;
  onSelect: (status: OrderStatus) => void;
}

const StatusDropdown = ({
  orderId,
  currentStatus,
  disabled,
  isUpdating,
  onSelect,
}: StatusDropdownProps) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const [menuPosition, setMenuPosition] = useState<CSSProperties>({});

  const options = useMemo<OrderStatus[]>(() => {
    const unique: OrderStatus[] = [currentStatus];
    sellerEditableStatuses.forEach((status) => {
      if (!unique.includes(status)) {
        unique.push(status);
      }
    });
    return unique;
  }, [currentStatus]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent): void => {
      if (
        !containerRef.current?.contains(event.target as Node) &&
        !menuRef.current?.contains(event.target as Node) &&
        !backdropRef.current?.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!isOpen) return;

    const updateMenuPosition = (): void => {
      if (
        window.matchMedia("(max-width: 639px)").matches ||
        !containerRef.current ||
        !menuRef.current
      ) {
        setMenuPosition({});
        return;
      }

      const trigger = containerRef.current.querySelector("button");
      if (!trigger) return;

      const triggerRect = trigger.getBoundingClientRect();
      const menuHeight = menuRef.current.offsetHeight;
      const menuWidth = Math.max(triggerRect.width, 190);
      const spaceBelow = window.innerHeight - triggerRect.bottom - 8;
      const spaceAbove = triggerRect.top - 8;
      const openAbove = spaceBelow < menuHeight && spaceAbove > spaceBelow;
      const availableHeight = openAbove ? spaceAbove : spaceBelow;
      const left = Math.min(
        triggerRect.right - menuWidth,
        window.innerWidth - menuWidth - 8,
      );

      setMenuPosition({
        top: openAbove
          ? Math.max(
              8,
              triggerRect.top - Math.min(menuHeight, availableHeight) - 4,
            )
          : triggerRect.bottom + 4,
        left: Math.max(8, left),
        right: "auto",
        bottom: "auto",
        width: menuWidth,
        maxHeight: Math.max(100, availableHeight - 4),
      });
    };

    updateMenuPosition();
    window.addEventListener("resize", updateMenuPosition);
    window.addEventListener("scroll", updateMenuPosition, true);
    return () => {
      window.removeEventListener("resize", updateMenuPosition);
      window.removeEventListener("scroll", updateMenuPosition, true);
    };
  }, [isOpen]);

  const handleOptionClick = (status: OrderStatus): void => {
    setIsOpen(false);
    if (status !== currentStatus) {
      onSelect(status);
    }
  };

  return (
    <div className="myn-dd" ref={containerRef}>
      <button
        type="button"
        className={`myn-dd-trigger${isOpen ? " is-open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`Update status for order ${orderId}`}
        disabled={disabled || isUpdating}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className="myn-dd-label">{currentStatus}</span>
        {isUpdating ? (
          <span
            className="spinner-border spinner-border-sm text-danger"
            aria-hidden="true"
          />
        ) : (
          <i className="bi bi-chevron-down myn-dd-caret" aria-hidden="true" />
        )}
      </button>

      {isOpen
        ? createPortal(
            <>
              <div
                ref={backdropRef}
                className="myn-dd-backdrop"
                aria-hidden="true"
                onClick={() => setIsOpen(false)}
              />

              <ul
                ref={menuRef}
                className="myn-dd-menu"
                role="listbox"
                style={menuPosition}
              >
                <li className="myn-dd-sheet-title" aria-hidden="true">
                  <span>Update Status</span>
                  <i className="bi bi-x-lg" onClick={() => setIsOpen(false)} />
                </li>

                {options.map((status) => {
                  const isSelected = status === currentStatus;
                  return (
                    <li key={status} role="option" aria-selected={isSelected}>
                      <button
                        type="button"
                        className={`myn-dd-option${
                          isSelected ? " is-selected" : ""
                        }`}
                        onClick={() => handleOptionClick(status)}
                      >
                        <span>{status}</span>
                        {isSelected ? (
                          <i
                            className="bi bi-check2 myn-dd-check"
                            aria-hidden="true"
                          />
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>,
            document.body,
          )
        : null}
    </div>
  );
};

const SellerOrdersPage = () => {
  const { currentUser } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [sellerProducts, setSellerProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [updatingOrderId, setUpdatingOrderId] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const loadOrders = useCallback(async (): Promise<void> => {
    if (!currentUser) {
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage("");

      const [orderList, productList] = await Promise.all([
        sellerService.getSellerOrders(currentUser.id),
        sellerService.getSellerProducts(currentUser.id),
      ]);

      const sortedOrders = [...orderList].sort(
        (firstOrder, secondOrder) =>
          new Date(secondOrder.orderDate).getTime() -
          new Date(firstOrder.orderDate).getTime()
      );

      setOrders(sortedOrders);
      setSellerProducts(productList);
    } catch {
      setErrorMessage(
        "Unable to load seller orders. Please make sure JSON Server is running."
      );
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const sellerProductIds = new Set(
    sellerProducts.map((product) => product.id)
  );

  const getSellerOrderAmount = (order: Order): number => {
    return order.items.reduce((sum, item) => {
      if (!sellerProductIds.has(item.productId)) {
        return sum;
      }

      return sum + item.subtotal;
    }, 0);
  };

  const handleStatusChange = async (
    order: Order,
    status: OrderStatus
  ): Promise<void> => {
    try {
      setUpdatingOrderId(order.orderId);

      const updatedOrder = await orderService.updateOrderStatus(
        order.id,
        status
      );

      setOrders((previousOrders) =>
        previousOrders.map((existingOrder) =>
          existingOrder.id === updatedOrder.id ? updatedOrder : existingOrder
        )
      );
    } catch {
      setErrorMessage("Unable to update order status.");
    } finally {
      setUpdatingOrderId("");
    }
  };

  if (isLoading) {
    return <Loader message="Loading seller orders..." />;
  }

  return (
    <div className="myn-seller-wrap">
      <header className="myn-seller-header">
        <div>
          <h1 className="myn-seller-title">My Orders</h1>
          <p className="myn-seller-subtitle">
            View and process orders containing products owned by your seller
            account.
          </p>
        </div>

        <button
          type="button"
          className="myn-seller-btn-outline"
          onClick={() => void loadOrders()}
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

      <section className="myn-seller-panel">
        <div className="myn-seller-table-wrap">
          <table className="myn-seller-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Seller Amount</th>
                <th>Payment</th>
                <th>Update</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => {
                const isLocked =
                  order.orderStatus === "Cancelled" ||
                  order.orderStatus === "Delivered" ||
                  order.orderStatus === "Return Requested" ||
                  order.orderStatus === "Returned";

                return (
                  <tr key={order.id}>
                    <td>
                      <p className="myn-seller-cell-title">{order.orderId}</p>
                      <p className="myn-seller-cell-meta">
                        {new Intl.DateTimeFormat("en-IN", {
                          dateStyle: "medium",
                        }).format(new Date(order.orderDate))}
                      </p>
                    </td>

                    <td>
                      <p className="myn-seller-cell-title">
                        {order.deliveryAddress.fullName}
                      </p>
                      <p className="myn-seller-cell-meta">
                        {order.deliveryAddress.mobile}
                      </p>
                    </td>

                    <td>
                      <span
                        className={`myn-seller-pill ${getOrderStatusPillClass(
                          order.orderStatus
                        )}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>

                    <td>
                      <strong>
                        {formatCurrency(getSellerOrderAmount(order))}
                      </strong>
                    </td>

                    <td>{order.paymentMethod}</td>

                    <td>
                      <StatusDropdown
                        orderId={order.orderId}
                        currentStatus={order.orderStatus}
                        disabled={isLocked}
                        isUpdating={updatingOrderId === order.orderId}
                        onSelect={(status) =>
                          void handleStatusChange(order, status)
                        }
                      />
                    </td>
                  </tr>
                );
              })}

              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <p className="myn-seller-empty">No seller orders found.</p>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default SellerOrdersPage;