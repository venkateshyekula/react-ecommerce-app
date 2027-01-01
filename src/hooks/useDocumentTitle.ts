import { useEffect } from "react";

const DEFAULT_SUFFIX = "ShopEase";

/**
 * Sets document.title for dynamic pages (e.g., ProductDetailsPage with product.name).
 */
export const useDocumentTitle = (title?: string | null) => {
  useEffect(() => {
    if (!title || !title.trim()) {
      return;
    }

    const cleanTitle = title.trim();
    document.title = cleanTitle.includes(DEFAULT_SUFFIX)
      ? cleanTitle
      : `${cleanTitle} | ${DEFAULT_SUFFIX}`;
  }, [title]);
};