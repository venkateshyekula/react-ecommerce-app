import { useState } from "react";
import { Link } from "react-router-dom";
import type { CartItem as CartItemType } from "../../types/cart";
import {
  formatCurrency,
  getDiscountedPrice,
} from "../../utils/currencyFormatter";

interface CartItemProps {
  item: CartItemType;
  isSelected: boolean;
  onToggleSelection: (cartItemId: string) => void;
  onIncrease: (cartItemId: string) => void;
  onDecrease: (cartItemId: string) => void;
  onRemove: (cartItemId: string) => void;
}

const CartItem = ({
  item,
  isSelected,
  onToggleSelection,
  onIncrease,
  onDecrease,
  onRemove,
}: CartItemProps) => {
  const [hasImageError, setHasImageError] = useState(false);
  const discount = item.discount ?? 0;
  const sellingPrice = getDiscountedPrice(item.price, discount);
  const savings = item.price - sellingPrice;
  const isOutOfStock = item.stock <= 0;

  return (
    <article className={`myn-cart-item${isSelected ? " is-selected" : ""}`}>
      <div className="myn-cart-item-media">
        <input
          type="checkbox"
          className="myn-cart-checkbox myn-cart-item-checkbox"
          checked={isSelected}
          onChange={() => onToggleSelection(item.cartItemId)}
          aria-label={`Select ${item.name}`}
        />

        <Link
          to={`/products/${item.productId}`}
          className="myn-cart-item-image-link"
          aria-label={`View ${item.name}`}
        >
          {item.image && !hasImageError ? (
            <img
              src={item.image}
              alt={item.name}
              className="myn-cart-item-image"
              loading="lazy"
              onError={() => setHasImageError(true)}
            />
          ) : (
            <span className="myn-cart-item-image-fallback">
              <i className="bi bi-image" aria-hidden="true" />
              No Image
            </span>
          )}
        </Link>
      </div>

      <div className="myn-cart-item-details">
        <strong className="myn-cart-item-brand">{item.brand}</strong>

        <Link
          to={`/products/${item.productId}`}
          className="myn-cart-item-name"
          title={item.name}
        >
          {item.name}
        </Link>

        {item.sellerName ? (
          <span className="myn-cart-item-seller">
            Sold by: {item.sellerName}
          </span>
        ) : null}

        <div className="myn-cart-item-meta-row">
          {item.selectedSize ? (
            <span className="myn-cart-item-size">
              Size: {item.selectedSize}
            </span>
          ) : null}

          <div
            className="myn-cart-qty"
            role="group"
            aria-label={`Quantity controls for ${item.name}`}
          >
            <span className="myn-cart-qty-label">Qty:</span>
            <button
              type="button"
              className="myn-cart-qty-btn"
              onClick={() => onDecrease(item.cartItemId)}
              disabled={item.quantity <= 1}
              aria-label={`Decrease quantity of ${item.name}`}
            >
              <i className="bi bi-dash" aria-hidden="true" />
            </button>
            <span className="myn-cart-qty-value">{item.quantity}</span>
            <button
              type="button"
              className="myn-cart-qty-btn"
              onClick={() => onIncrease(item.cartItemId)}
              disabled={item.quantity >= item.stock}
              aria-label={`Increase quantity of ${item.name}`}
            >
              <i className="bi bi-plus" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="myn-cart-price-row">
          <span className="myn-cart-price-current">
            {formatCurrency(sellingPrice)}
          </span>

          {discount > 0 ? (
            <>
              <span className="myn-cart-price-mrp">
                {formatCurrency(item.price)}
              </span>
              <span className="myn-cart-price-savings">
                {formatCurrency(savings)} OFF
              </span>
            </>
          ) : null}
        </div>

        <span className={`myn-cart-stock${isOutOfStock ? " is-out" : ""}`}>
          <i
            className={`bi ${isOutOfStock ? "bi-exclamation-circle" : "bi-check-circle"}`}
            aria-hidden="true"
          />
          {isOutOfStock
            ? "Currently unavailable"
            : `${item.stock} available`}
        </span>
      </div>

      <button
        type="button"
        className="myn-cart-item-remove"
        onClick={() => onRemove(item.cartItemId)}
        aria-label={`Remove ${item.name} from cart`}
      >
        <i className="bi bi-x-lg" aria-hidden="true" />
      </button>
    </article>
  );
};

export default CartItem;