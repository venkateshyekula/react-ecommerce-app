import { useState } from "react";
import { Link } from "react-router-dom";

import "../../styles/offerBanner.css";

interface OfferSidebarBannerProps {
  tabLabel?: string;
  eyebrow?: string;
  title?: string;
  couponCode?: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaPath?: string;
}

const OfferSidebarBanner = ({
  tabLabel = "UPTO ₹400 OFF",
  eyebrow = "Avail Upto",
  title = "₹400 OFF",
  couponCode = "SHOPEASE400",
  subtitle = "Applicable on your first order",
  ctaLabel = "SHOP NOW",
  ctaPath = "/products",
}: OfferSidebarBannerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(couponCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <aside
      className={`FreeShippingBanner-wrapper${
        isOpen ? " FreeShippingBanner-wrapper-expanded" : ""
      }`}
      aria-label="Special discount banner"
    >
      {/* Fixed Vertical Handle — matches Myntra FreeShippingBanner DOM */}
      <button
        type="button"
        className={`FreeShippingBanner-sidebar${
          isOpen ? " FreeShippingBanner-sidebar-expanded" : ""
        }`}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close offer banner" : `Open offer: ${tabLabel}`}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span
          className={`FreeShippingBanner-arrow${
            isOpen ? " FreeShippingBanner-arrow-expanded" : ""
          }`}
          aria-hidden="true"
        />
        <p className="FreeShippingBanner-sidebar-content">{tabLabel}</p>
      </button>

      {/* Expandable Drawer Panel */}
      {isOpen ? (
        <div className="FreeShippingBanner-banner">
          <div className="FreeShippingBanner-first-row">
            <div className="FreeShippingBanner-description">
              <p className="FreeShippingBanner-pre-text">{eyebrow}</p>
              <p className="FreeShippingBanner-text">{title}</p>
            </div>

            <div className="FreeShippingBanner-offer-box">
              <span className="FreeShippingBanner-coupon-label">
                Coupon Code
              </span>
              <div className="FreeShippingBanner-coupon-row">
                <strong className="FreeShippingBanner-coupon-code">
                  {couponCode}
                </strong>
                <button
                  type="button"
                  className="FreeShippingBanner-copy-btn"
                  onClick={handleCopy}
                >
                  {copied ? "COPIED" : "COPY"}
                </button>
              </div>
            </div>
          </div>

          <div className="FreeShippingBanner-second-row">
            <div className="FreeShippingBanner-note-group">
              <p className="FreeShippingBanner-note">{subtitle}</p>
            </div>

            <Link
              to={ctaPath}
              className="FreeShippingBanner-cta"
              onClick={() => setIsOpen(false)}
            >
              <span>{ctaLabel}</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </Link>
          </div>

          <div className="FreeShippingBanner-trust-row">
            <span className="FreeShippingBanner-trust-item">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              Genuine Products
            </span>
            <span className="FreeShippingBanner-trust-item">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Easy Returns
            </span>
            <span className="FreeShippingBanner-trust-item">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="1" y="3" width="15" height="13" />
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
              Fast Delivery
            </span>
          </div>
        </div>
      ) : null}
    </aside>
  );
};

export default OfferSidebarBanner;