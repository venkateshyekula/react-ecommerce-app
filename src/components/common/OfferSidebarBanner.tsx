import { useState } from "react";
import "../../styles/offerBanner.css";

interface OfferSidebarBannerProps {
  tabLabel?: string;
  title?: string;
  couponCode?: string;
  subtitle?: string;
}

const OfferSidebarBanner = ({
  tabLabel = "UPTO ₹400 OFF",
  title = "FLAT ₹400 OFF",
  couponCode = "SHOPEASE400",
  subtitle = "On your first order above ₹1,999",
}: OfferSidebarBannerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(couponCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <aside
      className={`offer-banner-sidebar${isOpen ? " offer-banner-sidebar--open" : ""}`}
      aria-label="Promotional offer"
    >
      {/* Collapsed 40px vertical handle */}
      <button
        type="button"
        className="offer-banner-handle"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close offer banner" : `Open offer: ${tabLabel}`}
      >
        <span className="offer-banner-arrow" aria-hidden="true">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ transform: isOpen ? "rotate(180deg)" : "none" }}
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </span>
        <span className="offer-banner-handleText">{tabLabel}</span>
      </button>

      {/* Expandable offer drawer */}
      {isOpen && (
        <div className="offer-banner-panel">
          <p className="offer-banner-eyebrow">FIRST ORDER OFFER</p>
          <h3 className="offer-banner-title">{title}</h3>
          <p className="offer-banner-subtitle">{subtitle}</p>

          <div className="offer-banner-couponRow">
            <span className="offer-banner-code">{couponCode}</span>
            <button
              type="button"
              className="offer-banner-copyBtn"
              onClick={handleCopy}
            >
              {copied ? "COPIED" : "COPY"}
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};

export default OfferSidebarBanner;