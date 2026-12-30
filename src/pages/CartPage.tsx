import { useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../components/common/EmptyState";
import CartItem from "../components/cart/CartItem";
import { useCart } from "../context/useCart";
import { useToast } from "../context/useToast";
import { useWishlist } from "../context/useWishlist";
import { productService } from "../services/productService";
import {
  formatCurrency,
  getDiscountedPrice,
} from "../utils/currencyFormatter";
import { calculatePlatformFee } from "../utils/platformFee";
import "./CartPage.css";

const CartPage = () => {
  const {
    cartItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
  } = useCart();
  const { addToWishlist } = useWishlist();
  const { showToast } = useToast();
  const [selectedItemIds, setSelectedItemIds] = useState<Set<string>>(
    () => new Set(cartItems.map((item) => item.cartItemId)),
  );

  const selectedItems = cartItems.filter((item) =>
    selectedItemIds.has(item.cartItemId),
  );
  const allItemsSelected =
    cartItems.length > 0 && selectedItems.length === cartItems.length;

  const cartSubtotal = cartItems.reduce(
    (total, item) =>
      total +
      getDiscountedPrice(item.price, item.discount ?? 0) * item.quantity,
    0,
  );
  const totalMrp = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
  const discountOnMrp = totalMrp - cartSubtotal;
  const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const platformFee = calculatePlatformFee({
    subtotal: cartSubtotal,
    itemCount,
    paymentMethod: "UPI",
  });
  const totalAmount = cartSubtotal + platformFee;

  const handleToggleItemSelection = (cartItemId: string): void => {
    setSelectedItemIds((previousIds) => {
      const nextIds = new Set(previousIds);
      if (nextIds.has(cartItemId)) {
        nextIds.delete(cartItemId);
      } else {
        nextIds.add(cartItemId);
      }
      return nextIds;
    });
  };

  const handleToggleSelectAll = (): void => {
    setSelectedItemIds(
      allItemsSelected
        ? new Set()
        : new Set(cartItems.map((item) => item.cartItemId)),
    );
  };

  const handleRemoveSelected = (): void => {
    if (selectedItems.length === 0) {
      return;
    }

    selectedItems.forEach((item) => removeFromCart(item.cartItemId));
    setSelectedItemIds(new Set());
    showToast(
      "Items removed",
      `${selectedItems.length} selected ${selectedItems.length === 1 ? "item was" : "items were"} removed from your cart.`,
      "info",
    );
  };

  const handleMoveSelectedToWishlist = async (): Promise<void> => {
    if (selectedItems.length === 0) {
      return;
    }

    try {
      const products = await productService.getProducts();
      const productsById = new Map(
        products.map((product) => [product.id, product] as const),
      );
      const movedCartItemIds = new Set<string>();
      const missingProductNames: string[] = [];

      selectedItems.forEach((item) => {
        const product = productsById.get(item.productId);
        if (!product) {
          missingProductNames.push(item.name);
          return;
        }

        addToWishlist(product);
        removeFromCart(item.cartItemId);
        movedCartItemIds.add(item.cartItemId);
      });

      setSelectedItemIds((previousIds) =>
        new Set([...previousIds].filter((id) => !movedCartItemIds.has(id))),
      );

      if (movedCartItemIds.size > 0) {
        showToast(
          "Moved to wishlist",
          `${movedCartItemIds.size} ${movedCartItemIds.size === 1 ? "item was" : "items were"} moved to your wishlist.`,
          "success",
        );
      }

      if (missingProductNames.length > 0) {
        showToast(
          "Some items could not be moved",
          `${missingProductNames.length} product${missingProductNames.length === 1 ? " was" : "s were"} not found in the catalog and remain in your cart.`,
          "danger",
        );
      }
    } catch {
      showToast(
        "Unable to move items",
        "Please make sure the product catalog is available and try again.",
        "danger",
      );
    }
  };

  const handleRemoveItem = (cartItemId: string): void => {
    removeFromCart(cartItemId);
    setSelectedItemIds((previousIds) => {
      const nextIds = new Set(previousIds);
      nextIds.delete(cartItemId);
      return nextIds;
    });
  };

  return (
    <main className="myn-cart-page">
      <section className="myn-cart-header">
        <div className="myn-cart-header-inner">
          <div className="myn-cart-title-wrap">
            <h1 className="myn-cart-title">Shopping Bag</h1>
            <p className="myn-cart-subtitle">
              Review your selected items and price details before checkout.
            </p>
          </div>

          <Link to="/products" className="myn-cart-btn myn-cart-btn-outline">
            <i className="bi bi-arrow-left" aria-hidden="true" />
            Continue Shopping
          </Link>
        </div>
      </section>

      <section className="myn-cart-body">
        {cartItems.length === 0 ? (
          <div className="myn-cart-empty-wrap">
            <EmptyState
              iconClassName="bi bi-bag"
              title="Your bag is empty"
              message="Looks like you haven't added any products to your bag yet."
              action={
                <Link
                  to="/products"
                  className="myn-cart-btn myn-cart-btn-primary"
                >
                  Start Shopping
                </Link>
              }
            />
          </div>
        ) : (
          <div className="myn-cart-layout">
            <div className="myn-cart-main-col">
              <div className="myn-cart-selection-bar">
                <label className="myn-cart-select-all">
                  <input
                    type="checkbox"
                    className="myn-cart-checkbox"
                    checked={allItemsSelected}
                    onChange={handleToggleSelectAll}
                    aria-label="Select all cart items"
                  />
                  <span>
                    {selectedItems.length} / {cartItems.length} items selected
                  </span>
                </label>

                <div className="myn-cart-selection-actions">
                  <button
                    type="button"
                    className="myn-cart-selection-btn"
                    onClick={handleRemoveSelected}
                    disabled={selectedItems.length === 0}
                  >
                    Remove
                  </button>
                  <span
                    className="myn-cart-selection-divider"
                    aria-hidden="true"
                  />
                  <button
                    type="button"
                    className="myn-cart-selection-btn"
                    onClick={() => void handleMoveSelectedToWishlist()}
                    disabled={selectedItems.length === 0}
                  >
                    Move to Wishlist
                  </button>
                </div>
              </div>

              <div className="myn-cart-items">
                {cartItems.map((item) => (
                  <CartItem
                    key={item.cartItemId}
                    item={item}
                    isSelected={selectedItemIds.has(item.cartItemId)}
                    onToggleSelection={handleToggleItemSelection}
                    onIncrease={increaseQuantity}
                    onDecrease={decreaseQuantity}
                    onRemove={handleRemoveItem}
                  />
                ))}
              </div>
            </div>

            <aside className="myn-cart-summary" aria-label="Price summary">
              <div className="myn-cart-summary-label">
                Price Details ({cartItems.length}{" "}
                {cartItems.length === 1 ? "Item" : "Items"})
              </div>

              <div className="myn-cart-summary-rows">
                <div className="myn-cart-summary-row">
                  <span>Total MRP</span>
                  <span>{formatCurrency(totalMrp)}</span>
                </div>

                <div className="myn-cart-summary-row">
                  <span>Discount on MRP</span>
                  <span className="myn-cart-summary-discount">
                    − {formatCurrency(discountOnMrp)}
                  </span>
                </div>

                <div className="myn-cart-summary-row">
                  <span>Coupon Discount</span>
                  <Link to="/checkout" className="myn-cart-summary-link">
                    Apply Coupon
                  </Link>
                </div>

                <div className="myn-cart-summary-row">
                  <span>Platform Fee</span>
                  <span
                    className={
                      platformFee === 0 ? "myn-cart-summary-free" : undefined
                    }
                  >
                    {platformFee === 0 ? "FREE" : formatCurrency(platformFee)}
                  </span>
                </div>
              </div>

              <div className="myn-cart-summary-total">
                <span>Total Amount</span>
                <span>{formatCurrency(totalAmount)}</span>
              </div>

              <p className="myn-cart-summary-terms">
                By placing the order, you agree to ShopEase&apos;s{" "}
                <Link to="/terms-and-conditions" target="_blank">
                  Terms of Use
                </Link>{" "}
                and{" "}
                <Link to="/privacy-policy" target="_blank">
                  Privacy Policy
                </Link>
                .
              </p>

              <Link to="/checkout" className="myn-cart-place-order">
                <i className="bi bi-shield-check" aria-hidden="true" />
                Place Order
              </Link>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
};

export default CartPage;