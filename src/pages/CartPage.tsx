import { useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../components/common/EmptyState";
import CartItem from "../components/cart/CartItem";
import { useCart } from "../context/useCart";
import { useCustomToast } from "../context/useCustomToast";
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
  const { showToast } = useCustomToast();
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
    <main className="cart-page bg-light">
      <section className="page-header bg-white border-bottom">
        <div className="container-fluid py-4">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
            <div>
              <h1 className="fw-bold mb-1">Shopping Cart</h1>
              <p className="text-muted mb-0">
                Review your cart items before checkout.
              </p>
            </div>

            <Link to="/products" className="btn btn-outline-primary">
              <i className="bi bi-arrow-left me-2" />
              Continue Shopping
            </Link>
          </div>
        </div>
      </section>

      <section className="container-fluid py-4">
        {cartItems.length === 0 ? (
          <EmptyState
            title="Your cart is empty"
            message="Looks like you haven't added any products to your cart yet."
            action={
              <Link to="/products" className="btn btn-primary">
                Start Shopping
              </Link>
            }
          />
        ) : (
          <div className="row g-4">
            <div className="col-lg-8">
              <div className="cart-page-selection-bar">
                <label className="cart-page-select-all">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={allItemsSelected}
                    onChange={handleToggleSelectAll}
                    aria-label="Select all cart items"
                  />
                  <span>
                    {selectedItems.length}/{cartItems.length} ITEMS SELECTED
                  </span>
                </label>

                <div className="cart-page-selection-actions">
                  <button
                    type="button"
                    onClick={handleRemoveSelected}
                    disabled={selectedItems.length === 0}
                  >
                    Remove
                  </button>
                  <span aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => void handleMoveSelectedToWishlist()}
                    disabled={selectedItems.length === 0}
                  >
                    Move to Wishlist
                  </button>
                </div>
              </div>

              <div className="cart-page-items">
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

            <div className="col-lg-4">
              <div className="cart-summary-card sticky-lg-top">
                <div className="cart-summary-price-block">
                  <div className="cart-summary-label">
                    PRICE DETAILS ({cartItems.length}{" "}
                    {cartItems.length === 1 ? "Item" : "Items"})
                  </div>

                  <div className="cart-summary-price-row">
                    <span>Total MRP</span>
                    <span>{formatCurrency(totalMrp)}</span>
                  </div>

                  <div className="cart-summary-price-row">
                    <span>Discount on MRP</span>
                    <span className="cart-summary-discount">
                      − {formatCurrency(discountOnMrp)}
                    </span>
                  </div>

                  <div className="cart-summary-price-row">
                    <span>Coupon Discount</span>
                    <Link to="/checkout" className="cart-summary-action">
                      Apply Coupon
                    </Link>
                  </div>

                  <div className="cart-summary-price-row">
                    <span>Platform Fee</span>
                    <span
                      className={
                        platformFee === 0 ? "cart-summary-discount" : undefined
                      }
                    >
                      {platformFee === 0
                        ? "FREE"
                        : formatCurrency(platformFee)}
                    </span>
                  </div>

                  <div className="cart-summary-total">
                    <span>Total Amount</span>
                    <span>{formatCurrency(totalAmount)}</span>
                  </div>
                </div>

                <p className="cart-summary-terms">
                  By placing the order, you agree to ShopEase&apos;s{" "}
                  <Link to="/terms-and-conditions" target="_blank">
                    Terms of Use
                  </Link>{" "}
                  and{" "}
                  <Link to="/privacy-policy" target="_blank">
                    Privacy Policy
                  </Link>
                </p>

                <Link to="/checkout" className="cart-summary-place-order">
                  <i className="bi bi-shield-check me-2" aria-hidden="true" />
                  Proceed to Checkout
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
};

export default CartPage;