import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import type { Product } from "../types/product";
import type {
  CartAction,
  CartContextValue,
  CartItem,
  CartState,
} from "../types/cart";
import {
  getFromStorage,
  removeFromStorage,
  setToStorage,
  STORAGE_KEYS,
} from "../utils/storage";
import { useAuth } from "./useAuth";
import { CartContext } from "./CartContextObject";

interface CartProviderProps {
  children: ReactNode;
}

const getUserCartKey = (userId?: string): string | null => {
  const normalizedId = userId?.trim();
  return normalizedId ? `${STORAGE_KEYS.CART_ITEMS}_${normalizedId}` : null;
};

const createCartItemId = (
  productId: string,
  selectedSize?: string
): string => {
  return selectedSize ? `${productId}__size__${selectedSize}` : productId;
};

const mapProductToCartItem = (
  product: Product,
  selectedSize?: string
): CartItem => {
  return {
    cartItemId: createCartItemId(product.id, selectedSize),
    productId: product.id,
    name: product.name,
    brand: product.brand,
    price: product.price,
    discount: product.discount,
    image: product.image,
    stock: product.stock,
    quantity: 1,
    selectedSize,
    category: product.category,
    sellerId: product.sellerId,
    sellerName: product.sellerName,
  };
};

const normalizeStoredCartItems = (items: CartItem[]): CartItem[] => {
  return items.map((item) => ({
    ...item,
    cartItemId:
      item.cartItemId ?? createCartItemId(item.productId, item.selectedSize),
  }));
};

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case "ADD_TO_CART": {
      const { product, selectedSize } = action.payload;
      const cartItemId = createCartItemId(product.id, selectedSize);

      const existingItem = state.items.find(
        (item) => item.cartItemId === cartItemId
      );

      if (existingItem) {
        return {
          items: state.items.map((item) =>
            item.cartItemId === cartItemId
              ? {
                  ...item,
                  quantity: Math.min(item.quantity + 1, item.stock),
                }
              : item
          ),
        };
      }

      return {
        items: [...state.items, mapProductToCartItem(product, selectedSize)],
      };
    }

    case "REMOVE_FROM_CART":
      return {
        items: state.items.filter(
          (item) => item.cartItemId !== action.payload.cartItemId
        ),
      };

    case "INCREASE_QUANTITY":
      return {
        items: state.items.map((item) =>
          item.cartItemId === action.payload.cartItemId
            ? {
                ...item,
                quantity: Math.min(item.quantity + 1, item.stock),
              }
            : item
        ),
      };

    case "DECREASE_QUANTITY":
      return {
        items: state.items.map((item) =>
          item.cartItemId === action.payload.cartItemId
            ? {
                ...item,
                quantity: Math.max(item.quantity - 1, 1),
              }
            : item
        ),
      };

    case "CLEAR_CART":
      return {
        items: [],
      };

    case "RESTORE_CART":
      return {
        items: normalizeStoredCartItems(action.payload),
      };

    default:
      return state;
  }
};

export const CartProvider = ({ children }: CartProviderProps) => {
  const { currentUser, isAuthenticated } = useAuth();
  const userId = isAuthenticated ? currentUser?.id : undefined;
  const storageKey = getUserCartKey(userId);

  // Tracks which user's cart is currently loaded in `state.items`
  // so account switches never overwrite the next user's stored cart.
  const loadedKeyRef = useRef<string | null>(storageKey);

  const [state, dispatch] = useReducer(
    cartReducer,
    storageKey,
    (initialKey): CartState => {
      if (!initialKey) {
        return { items: [] };
      }

      const storedItems = getFromStorage<CartItem[]>(initialKey, []);
      return { items: normalizeStoredCartItems(storedItems) };
    }
  );

  // Remove legacy shared cart key so old items cannot leak across users.
  useEffect(() => {
    removeFromStorage(STORAGE_KEYS.CART_ITEMS);
  }, []);

  // Load the active user's cart whenever login state or user changes.
  useEffect(() => {
    if (loadedKeyRef.current === storageKey) {
      return;
    }

    loadedKeyRef.current = storageKey;

    if (!storageKey) {
      dispatch({ type: "CLEAR_CART" });
      return;
    }

    const storedItems = getFromStorage<CartItem[]>(storageKey, []);
    dispatch({ type: "RESTORE_CART", payload: storedItems });
  }, [storageKey]);

  // Persist changes only when `state.items` belongs to the active `storageKey`.
  useEffect(() => {
    if (!storageKey || loadedKeyRef.current !== storageKey) {
      return;
    }

    setToStorage<CartItem[]>(storageKey, state.items);
  }, [storageKey, state.items]);

  const addToCart = useCallback(
    (product: Product, selectedSize?: string): void => {
      if (!storageKey) {
        return;
      }

      dispatch({
        type: "ADD_TO_CART",
        payload: {
          product,
          selectedSize,
        },
      });
    },
    [storageKey]
  );

  const removeFromCart = useCallback(
    (cartItemId: string): void => {
      if (!storageKey) {
        return;
      }

      dispatch({
        type: "REMOVE_FROM_CART",
        payload: {
          cartItemId,
        },
      });
    },
    [storageKey]
  );

  const increaseQuantity = useCallback(
    (cartItemId: string): void => {
      if (!storageKey) {
        return;
      }

      dispatch({
        type: "INCREASE_QUANTITY",
        payload: {
          cartItemId,
        },
      });
    },
    [storageKey]
  );

  const decreaseQuantity = useCallback(
    (cartItemId: string): void => {
      if (!storageKey) {
        return;
      }

      dispatch({
        type: "DECREASE_QUANTITY",
        payload: {
          cartItemId,
        },
      });
    },
    [storageKey]
  );

  const clearCart = useCallback((): void => {
    if (!storageKey) {
      return;
    }

    dispatch({
      type: "CLEAR_CART",
    });
  }, [storageKey]);

  const value = useMemo<CartContextValue>(() => {
    const visibleItems = storageKey ? state.items : [];

    return {
      cartItems: visibleItems,
      cartCount: visibleItems.reduce(
        (total, item) => total + item.quantity,
        0
      ),
      cartTotal: visibleItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      ),
      addToCart,
      removeFromCart,
      increaseQuantity,
      decreaseQuantity,
      clearCart,
    };
  }, [
    storageKey,
    state.items,
    addToCart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};