import { useRef, type KeyboardEvent, type ReactNode } from "react";

import "./pdpInfoPanelsFlat.css";

export type ProductDetailsTab =
  | "description"
  | "specifications"
  | "reviews"
  | "questions";

interface ProductDetailsTabsProps {
  activeTab: ProductDetailsTab;
  onTabChange: (tabId: ProductDetailsTab) => void;
}

interface ProductDetailsTabItem {
  id: ProductDetailsTab;
  label: string;
  shortLabel: string;
  icon: ReactNode;
}

const CardTextIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <line x1="7" y1="9" x2="17" y2="9" />
    <line x1="7" y1="13" x2="17" y2="13" />
    <line x1="7" y1="17" x2="12" y2="17" />
  </svg>
);

const ListIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="8" y1="6" x2="21" y2="6" />
    <line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" />
    <line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
);

const StarOutlineIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

const QuestionCircleIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const productDetailsTabs: ProductDetailsTabItem[] = [
  { id: "description", label: "Product Details", shortLabel: "Details", icon: <CardTextIcon /> },
  { id: "specifications", label: "Specifications", shortLabel: "Specs", icon: <ListIcon /> },
  { id: "reviews", label: "Ratings & Reviews", shortLabel: "Reviews", icon: <StarOutlineIcon /> },
  { id: "questions", label: "Questions & Answers", shortLabel: "Q&A", icon: <QuestionCircleIcon /> },
];

const ProductDetailsTabs = ({ activeTab, onTabChange }: ProductDetailsTabsProps) => {
  const tabListRef = useRef<HTMLDivElement | null>(null);

  const focusTabAtIndex = (index: number): void => {
    const tabButtons =
      tabListRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    tabButtons?.[index]?.focus();
  };

  const activateTabAtIndex = (index: number): void => {
    const nextTab = productDetailsTabs[index];
    if (!nextTab) return;
    onTabChange(nextTab.id);
    window.requestAnimationFrame(() => focusTabAtIndex(index));
  };

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number
  ): void => {
    let nextIndex = currentIndex;

    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        event.preventDefault();
        nextIndex = currentIndex === productDetailsTabs.length - 1 ? 0 : currentIndex + 1;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        event.preventDefault();
        nextIndex = currentIndex === 0 ? productDetailsTabs.length - 1 : currentIndex - 1;
        break;
      case "Home":
        event.preventDefault();
        nextIndex = 0;
        break;
      case "End":
        event.preventDefault();
        nextIndex = productDetailsTabs.length - 1;
        break;
      default:
        return;
    }

    activateTabAtIndex(nextIndex);
  };

  return (
    <nav className="mpdp-tabs-wrap" aria-label="Product information sections">
      <div
        ref={tabListRef}
        className="mpdp-tabs-list"
        role="tablist"
        aria-orientation="horizontal"
      >
        {productDetailsTabs.map((tab, index) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              id={`product-${tab.id}-tab`}
              type="button"
              role="tab"
              className={`mpdp-tab-btn${isActive ? " is-active" : ""}`}
              aria-selected={isActive}
              aria-controls={`product-${tab.id}-panel`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onTabChange(tab.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              <span className="mpdp-tab-icon">{tab.icon}</span>
              <span className="mpdp-tab-label-full">{tab.label}</span>
              <span className="mpdp-tab-label-short" aria-hidden="true">
                {tab.shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default ProductDetailsTabs;