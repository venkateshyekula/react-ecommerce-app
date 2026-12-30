import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "../types/product";
import type { WishlistContextValue } from "../types/wishlist";
import {
  getFromStorage,
  removeFromStorage,
  setToStorage,
  STORAGE_KEYS,
} from "../utils/storage";
import { useAuth } from "./useAuth";
import { WishlistContext } from "./WishlistContextObject";

interface WishlistProviderProps {
  children: ReactNode;
}

const getUserWishlistKey = (userId?: string): string | null => {
  const normalizedId = userId?.trim();
  return normalizedId
    ? `${STORAGE_KEYS.WISHLIST_ITEMS}_${normalizedId}`
    : null;
};

export const WishlistProvider = ({ children }: WishlistProviderProps) => {
  const { currentUser, isAuthenticated } = useAuth();
  const userId = isAuthenticated ? currentUser?.id : undefined;
  const storageKey = getUserWishlistKey(userId);

  const [wishlistItems, setWishlistItems] = useState<Product[]>(() => {
    const initialKey = getUserWishlistKey(userId);
    return initialKey ? getFromStorage<Product[]>(initialKey, []) : [];
  });

  // Remove the legacy shared wishlist key so old items cannot leak across users.
  useEffect(() => {
    removeFromStorage(STORAGE_KEYS.WISHLIST_ITEMS);
  }, []);

  // Sync wishlist whenever the logged-in user changes or logs out.
  useEffect(() => {
    if (!storageKey) {
      setWishlistItems([]);
      return;
    }

    setWishlistItems(getFromStorage<Product[]>(storageKey, []));
  }, [storageKey]);

  const persistWishlist = useCallback(
    (items: Product[]): void => {
      if (!storageKey) {
        setWishlistItems([]);
        return;
      }

      setWishlistItems(items);
      setToStorage<Product[]>(storageKey, items);
    },
    [storageKey]
  );

  const isInWishlist = useCallback(
    (productId: string): boolean => {
      if (!storageKey) {
        return false;
      }

      return wishlistItems.some((item) => item.id === productId);
    },
    [storageKey, wishlistItems]
  );

  const addToWishlist = useCallback(
    (product: Product): void => {
      if (!storageKey || isInWishlist(product.id)) {
        return;
      }

      persistWishlist([...wishlistItems, product]);
    },
    [isInWishlist, persistWishlist, storageKey, wishlistItems]
  );

  const removeFromWishlist = useCallback(
    (productId: string): void => {
      if (!storageKey) {
        return;
      }

      persistWishlist(wishlistItems.filter((item) => item.id !== productId));
    },
    [persistWishlist, storageKey, wishlistItems]
  );

  const toggleWishlist = useCallback(
    (product: Product): void => {
      if (!storageKey) {
        return;
      }

      if (isInWishlist(product.id)) {
        removeFromWishlist(product.id);
        return;
      }

      addToWishlist(product);
    },
    [addToWishlist, isInWishlist, removeFromWishlist, storageKey]
  );

  const clearWishlist = useCallback((): void => {
    persistWishlist([]);
  }, [persistWishlist]);

  const value = useMemo<WishlistContextValue>(
    () => ({
      wishlistItems: storageKey ? wishlistItems : [],
      wishlistCount: storageKey ? wishlistItems.length : 0,
      isInWishlist,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
      clearWishlist,
    }),
    [
      storageKey,
      wishlistItems,
      isInWishlist,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
      clearWishlist,
    ]
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};