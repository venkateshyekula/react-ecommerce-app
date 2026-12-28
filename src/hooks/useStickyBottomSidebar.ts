import { useEffect, useState, type RefObject } from "react";

const DEFAULT_TOP_OFFSET = 72;

export const useStickyBottomSidebar = (
  sidebarRef: RefObject<HTMLDivElement | null>,
  topOffset = DEFAULT_TOP_OFFSET,
): number => {
  const [stickyTop, setStickyTop] = useState<number>(topOffset);

  useEffect(() => {
    const element = sidebarRef.current;
    if (!element) return;

    const updateStickyTop = (): void => {
      const viewportHeight = window.innerHeight;
      const sidebarHeight = element.offsetHeight;

      if (sidebarHeight <= viewportHeight - topOffset) {
        setStickyTop(topOffset);
      } else {
        // Negative top lets the tall sidebar scroll naturally until its bottom
        // reaches the viewport bottom, then pins it there until the row ends.
        setStickyTop(viewportHeight - sidebarHeight);
      }
    };

    updateStickyTop();

    const resizeObserver = new ResizeObserver(updateStickyTop);
    resizeObserver.observe(element);
    window.addEventListener("resize", updateStickyTop);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateStickyTop);
    };
  }, [sidebarRef, topOffset]);

  return stickyTop;
};