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
  onRemove
}: CartItemProps) => {
  const discount = item.discount ?? 0;
  const sellingPrice = getDiscountedPrice(item.price, discount);
  const savings = item.price - sellingPrice;

  return (
    <article className="cart-page-item">
      <div className="cart-page-item-media">
        <input
          type="checkbox"
          className="form-check-input cart-page-item-checkbox"
          checked={isSelected}
          onChange={() => onToggleSelection(item.cartItemId)}
          aria-label={`Select ${item.name}`}
        />
        <Link
          to={`/products/${item.productId}`}
          className="cart-page-item-image-link"
          aria-label={`View ${item.name}`}
        >
          <img
            src={item.image}
            alt={item.name}
            className="cart-page-item-image"
            loading="lazy"
          />
        </Link>
      </div>

      <div className="cart-page-item-details">
        <div className="cart-page-item-copy">
          <strong className="cart-page-item-brand">{item.brand}</strong>
          <Link
            to={`/products/${item.productId}`}
            className="cart-page-item-name"
          >
            {item.name}
          </Link>
          {item.sellerName ? (
            <span className="cart-page-item-seller">
              Sold by: {item.sellerName}
            </span>
          ) : null}
          {item.selectedSize ? (
            <span className="cart-page-item-size">
              Size: {item.selectedSize}
            </span>
          ) : null}

          <div
            className="cart-page-quantity-control"
            role="group"
            aria-label={`Quantity controls for ${item.name}`}
          >
            <span>Qty:</span>
            <button
              type="button"
              onClick={() => onDecrease(item.cartItemId)}
              disabled={item.quantity <= 1}
              aria-label={`Decrease quantity of ${item.name}`}
            >
              <i className="bi bi-dash" aria-hidden="true" />
            </button>
            <span className="cart-page-quantity-value">{item.quantity}</span>
            <button
              type="button"
              onClick={() => onIncrease(item.cartItemId)}
              disabled={item.quantity >= item.stock}
              aria-label={`Increase quantity of ${item.name}`}
            >
              <i className="bi bi-plus" aria-hidden="true" />
            </button>
          </div>

          <div className="cart-page-item-price-row">
            <strong>{formatCurrency(sellingPrice)}</strong>
            {discount > 0 ? (
              <>
                <span className="cart-page-item-original-price">
                  {formatCurrency(item.price)}
                </span>
                <span className="cart-page-item-savings">
                  {formatCurrency(savings)} OFF
                </span>
              </>
            ) : null}
          </div>

          <span className="cart-page-item-stock">
            <i className="bi bi-box-seam" aria-hidden="true" />
            {item.stock > 0
              ? `${item.stock} available`
              : "Currently unavailable"}
          </span>
        </div>
      </div>

      <button
        type="button"
        className="cart-page-item-remove"
        onClick={() => onRemove(item.cartItemId)}
        aria-label={`Remove ${item.name} from cart`}
      >
        <i className="bi bi-x-lg" aria-hidden="true" />
      </button>
    </article>
  );
};

export default CartItem;