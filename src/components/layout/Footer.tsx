import { Link, useLocation } from "react-router-dom";
import type { ReactNode } from "react";

import { useAuth } from "../../context/useAuth";

import {
  MEN_POPULAR_SEARCHES,
  MEN_SEO_CONTENT,
} from "../../data/menPageData";

import {
  WOMEN_POPULAR_SEARCHES,
  WOMEN_SEO_CONTENT,
} from "../../data/womenPageData";

import {
  KIDS_POPULAR_SEARCHES,
  KIDS_SEO_CONTENT,
} from "../../data/kidsPageData";

import {
  HOME_POPULAR_SEARCHES,
  HOME_SEO_CONTENT,
} from "../../data/homePageData";

import {
  BEAUTY_POPULAR_SEARCHES,
  BEAUTY_PRICE_LIST,
  BEAUTY_PRICE_LIST_UPDATED_ON,
  BEAUTY_SEO_CONTENT,
  type BeautySeoContent,
} from "../../data/beautyPageData";

import "./footer.css";
import { GENZ_POPULAR_SEARCHES } from "../../data/genzPageData";

/* ==========================================================================
   Types
   ========================================================================== */

interface FooterLink {
  label: string;
  path: string;
}

type PopularSearchItem = string | FooterLink;

interface RoleBasedFooterLinks {
  heading: string;
  links: FooterLink[];
}

type FooterIconName =
  | "apple"
  | "facebook"
  | "twitterX"
  | "youtube"
  | "instagram"
  | "patchCheck"
  | "arrowRepeat"
  | "truck";

interface SocialLink {
  label: string;
  url: string;
  icon: FooterIconName;
}

interface StoreLink {
  label: string;
  url: string;
  icon: "apple" | "googlePlay";
}

interface RegisteredOffice {
  companyName: string;
  addressLines: string[];
  cin?: string;
  telephone?: string;
  email?: string;
}

/* ==========================================================================
   Configuration

   Configure real URLs and verified company information before publishing.
   Empty URLs are intentionally not rendered as active links.
   ========================================================================== */

const FOOTER_CONFIG = {
  googlePlayUrl: "https://play.google.com/store",
  appStoreUrl: "https://www.apple.com/app-store/",

  facebookUrl: "https://www.facebook.com/",
  twitterXUrl: "https://x.com/?lang=en-in",
  youtubeUrl: "https://www.youtube.com/",
  instagramUrl: "https://www.instagram.com/",

  showRegisteredOffice: false,

  registeredOffice: {
    companyName: "ShopEase Commerce Private Limited",

    addressLines: [
      "Digital Commerce Park",
      "Financial District",
      "Nanakramguda, Serilingampally",
      "Hyderabad, Telangana 500032",
      "India",
    ],

    // Add only verified details.
    cin: "U47912TG2026PTC000001",
    telephone: "+91 40 4001 1450",
    email: "support@shopease.com",
  } satisfies RegisteredOffice,
} as const;

/* ==========================================================================
   Inline SVG Icons
   ========================================================================== */

const FOOTER_ICONS: Record<FooterIconName, ReactNode> = {
  apple: (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
    </svg>
  ),

  facebook: (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M13.5 22v-8.2h2.76l.41-3.2H13.5V8.55c0-.93.26-1.56 1.59-1.56h1.7V4.12c-.3-.04-1.31-.12-2.48-.12-2.45 0-4.13 1.5-4.13 4.25v2.35H7.4v3.2h2.78V22h3.32z" />
    </svg>
  ),

  twitterX: (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),

  youtube: (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.12C19.54 3.58 12 3.58 12 3.58s-7.54 0-9.4.5A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.12c1.86.5 9.4.5 9.4.5s7.54 0 9.4-.5a3 3 0 0 0 2.1-2.12A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z" />
    </svg>
  ),

  instagram: (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle
        cx="17.5"
        cy="6.5"
        r="0.8"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  ),

  patchCheck: (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2.5l2.4 1.8 3-.2 1.1 2.8 2.6 1.6-.8 2.9 1.2 2.7-2.2 2-.2 3-2.9.8L14 22l-2-1.9L9.8 22l-2.2-2.1-2.9-.8-.2-3-2.2-2 1.2-2.7-.8-2.9 2.6-1.6 1.1-2.8 3 .2L12 2.5z" />
      <path d="M8.8 12.2l2.1 2.1 4.4-4.5" />
    </svg>
  ),

  arrowRepeat: (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 12a9 9 0 0 0-15.4-6.4L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 15.4 6.4L21 16" />
      <path d="M16 16h5v5" />
    </svg>
  ),

  truck: (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="6" width="12" height="10" rx="1" />
      <path d="M14 9h4.2l2.8 3.2V16h-7V9z" />
      <circle cx="6.5" cy="17.5" r="2" />
      <circle cx="17.5" cy="17.5" r="2" />
    </svg>
  ),
};

const FooterIcon = ({ name }: { name: FooterIconName }) => (
  <span
    className="myn-footer-inline-icon"
    style={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
    }}
    aria-hidden="true"
  >
    {FOOTER_ICONS[name]}
  </span>
);

/* ==========================================================================
   Google Play SVG
   ========================================================================== */

const GooglePlayIcon = () => (
  <svg
    className="myn-footer-play-icon"
    aria-hidden="true"
    viewBox="0 0 40 40"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path fill="none" d="M0,0h40v40H0V0z" />

    <g>
      <path
        d="M19.7,19.2L4.3,35.3c.5,1.7,2.1,3,4,3 .8,0,1.5-.2,2.1-.6l17.4-9.9-8.1-8.6z"
        fill="#EA4335"
      />

      <path
        d="M35.3,16.4l-7.5-4.3-8.4,7.4 8.5,8.3 7.5-4.2c1.3-.7,2.2-2.1,2.2-3.6 0-1.5-.9-2.9-2.2-3.6z"
        fill="#FBBC04"
      />

      <path
        d="M4.3,4.7c-.1.3-.1.7-.1,1.1v28.5c0,.4,0,.7.1,1.1l16-15.7L4.3,4.7z"
        fill="#4285F4"
      />

      <path
        d="M19.8,20l8-7.9L10.5,2.3c-.6-.4-1.4-.6-2.2-.6-1.9,0-3.6,1.3-4,3L19.8,20z"
        fill="#34A853"
      />
    </g>
  </svg>
);

/* ==========================================================================
   Popular Searches
   ========================================================================== */

const popularSearches: string[] = [
  "Smartphones",
  "Laptops",
  "Running Shoes",
  "T-Shirts",
  "Headphones",
  "Backpacks",
  "Watches",
  "Books",
  "Bluetooth Speakers",
  "Formal Shoes",
  "Casual Shirts",
  "Jeans",
  "Fitness Bands",
  "Gaming Accessories",
  "Travel Bags",
  "Kitchen Essentials",
  "Office Chairs",
  "Wireless Earbuds",
  "Power Banks",
  "Sunglasses",
  "Ethnic Wear",
  "Sneakers",
  "Home Decor",
  "Stationery",
  "Smart Watches",
];

/* ==========================================================================
   Footer Navigation Data
   ========================================================================== */

const guestOnlineShoppingLinks: FooterLink[] = [
  { label: "All Products", path: "/products" },
  { label: "Electronics", path: "/categories/Electronics" },
  { label: "Clothing", path: "/categories/Clothing" },
  { label: "Footwear", path: "/categories/Footwear" },
  { label: "Books", path: "/categories/Books" },
  { label: "Accessories", path: "/categories/Accessories" },
  { label: "Beauty", path: "/categories/Beauty" },
  { label: "Grocery", path: "/categories/Grocery" },
];

const guestUsefulLinks: FooterLink[] = [
  { label: "Explore Products", path: "/products" },
  { label: "Compare Products", path: "/compare" },
  { label: "Login", path: "/login" },
  { label: "Register", path: "/register" },
];

const customerLinks: FooterLink[] = [
  { label: "My Profile", path: "/profile" },
  { label: "My Orders", path: "/orders" },
  { label: "Support Tickets", path: "/support-tickets" },
  { label: "Address Book", path: "/addresses" },
  { label: "Wishlist", path: "/wishlist" },
  { label: "Cart", path: "/cart" },
  { label: "Wallet", path: "/wallet" },
  { label: "Rewards", path: "/rewards" },
  { label: "Savings", path: "/savings" },
  { label: "Coupon History", path: "/coupon-history" },
  { label: "Recommended", path: "/recommended" },
];

const adminLinks: FooterLink[] = [
  { label: "Admin Dashboard", path: "/admin/dashboard" },
  { label: "Products", path: "/admin/products" },
  { label: "Orders", path: "/admin/orders" },
  { label: "Order Fulfillment", path: "/admin/order-fulfillment" },
  { label: "Coupons", path: "/admin/coupons" },
  { label: "Refunds", path: "/admin/refunds" },
  { label: "Return Requests", path: "/admin/return-requests" },
  { label: "Wallet Credits", path: "/admin/wallet-credits" },
  { label: "Reward Rules", path: "/admin/reward-rules" },
  { label: "Analytics", path: "/admin/analytics" },
];

const sellerLinks: FooterLink[] = [
  { label: "Seller Dashboard", path: "/seller/dashboard" },
  { label: "My Products", path: "/seller/products" },
  { label: "Seller Orders", path: "/seller/orders" },
  { label: "Product Questions", path: "/seller/questions" },
];

const supportLinks: FooterLink[] = [
  { label: "Support Dashboard", path: "/support/dashboard" },
  { label: "Support Orders", path: "/support/orders" },
  { label: "Support Tickets", path: "/support/tickets" },
  { label: "Help Center", path: "/help-center" },
  { label: "Customer Contact", path: "/contact-support" },
];

const pickupAgentLinks: FooterLink[] = [
  { label: "Agent Dashboard", path: "/agent/dashboard" },
  { label: "Pickup Tasks", path: "/agent/returns" },
];

const deliveryAgentLinks: FooterLink[] = [
  { label: "Agent Dashboard", path: "/agent/dashboard" },
  { label: "Delivery Tasks", path: "/agent/deliveries" },
];

const policyLinks: FooterLink[] = [
  { label: "Help Center", path: "/help-center" },
  { label: "FAQ", path: "/faqs" },
  { label: "Contact Support", path: "/contact-support" },
  { label: "Terms of Use", path: "/terms-and-conditions" },
  { label: "Privacy Policy", path: "/privacy-policy" },
  { label: "Track Orders", path: "/orders" },
  { label: "Shipping & Delivery", path: "/help-center" },
  { label: "Returns & Exchanges", path: "/orders" },
  { label: "Account Security", path: "/profile" },
];

const guestPolicyLinks: FooterLink[] = [
  { label: "Help Center", path: "/help-center" },
  { label: "FAQ", path: "/faqs" },
  { label: "Contact Support", path: "/contact-support" },
  { label: "Terms of Use", path: "/terms-and-conditions" },
  { label: "Privacy Policy", path: "/privacy-policy" },
  { label: "Login Help", path: "/help-center" },
  { label: "Create Account", path: "/register" },
];

/* ==========================================================================
   Role-Based Navigation
   ========================================================================== */

const getRoleBasedPrimaryLinks = (
  role?: string,
): RoleBasedFooterLinks => {
  switch (role) {
    case "ADMIN":
      return {
        heading: "Admin Workspace",
        links: adminLinks,
      };

    case "SELLER":
      return {
        heading: "Seller Workspace",
        links: sellerLinks,
      };

    case "SUPPORT":
      return {
        heading: "Support Workspace",
        links: supportLinks,
      };

    case "PICKUP_AGENT":
      return {
        heading: "Pickup Workspace",
        links: pickupAgentLinks,
      };

    case "DELIVERY_AGENT":
      return {
        heading: "Delivery Workspace",
        links: deliveryAgentLinks,
      };

    case "CUSTOMER":
      return {
        heading: "My Account",
        links: customerLinks,
      };

    default:
      return {
        heading: "Useful Links",
        links: guestUsefulLinks,
      };
  }
};

/* ==========================================================================
   Helpers
   ========================================================================== */

const renderFooterLinks = (links: FooterLink[]) =>
  links.map((link) => (
    <Link
      to={link.path}
      key={`${link.label}-${link.path}`}
    >
      {link.label}
    </Link>
  ));

const getPopularSearchPath = (
  item: PopularSearchItem,
): string => {
  if (typeof item === "string") {
    return `/products?search=${encodeURIComponent(item)}`;
  }

  return item.path;
};

const getPopularSearchLabel = (
  item: PopularSearchItem,
): string =>
  typeof item === "string" ? item : item.label;

/* ==========================================================================
   Social Links
   ========================================================================== */

const getSocialLinks = (): SocialLink[] => {
  const links: SocialLink[] = [
    {
      label: "Facebook",
      url: FOOTER_CONFIG.facebookUrl,
      icon: "facebook",
    },
    {
      label: "X",
      url: FOOTER_CONFIG.twitterXUrl,
      icon: "twitterX",
    },
    {
      label: "YouTube",
      url: FOOTER_CONFIG.youtubeUrl,
      icon: "youtube",
    },
    {
      label: "Instagram",
      url: FOOTER_CONFIG.instagramUrl,
      icon: "instagram",
    },
  ];

  return links.filter((link) => link.url.trim().length > 0);
};

/* ==========================================================================
   App Store Buttons
   ========================================================================== */

const FooterStoreButtons = () => {
  const stores: StoreLink[] = [
    {
      label: "Google Play",
      url: FOOTER_CONFIG.googlePlayUrl,
      icon: "googlePlay",
    },
    {
      label: "App Store",
      url: FOOTER_CONFIG.appStoreUrl,
      icon: "apple",
    },
  ];

  return (
    <div className="myn-footer-app-buttons">
      {stores.map((store) => {
        const hasUrl = store.url.trim().length > 0;

        const content = (
          <>
            {store.icon === "googlePlay" ? (
              <GooglePlayIcon />
            ) : (
              <FooterIcon name="apple" />
            )}

            <span className="myn-footer-store-text">
              <small>
                {hasUrl
                  ? store.icon === "googlePlay"
                    ? "GET IT ON"
                    : "Download on the"
                  : "COMING SOON"}
              </small>

              {store.label}
            </span>
          </>
        );

        if (!hasUrl) {
          return (
            <span
              key={store.label}
              className="myn-footer-store-btn"
              aria-label={`${store.label} coming soon`}
              style={{
                opacity: 0.65,
                cursor: "default",
              }}
            >
              {content}
            </span>
          );
        }

        return (
          <a
            key={store.label}
            href={store.url}
            className="myn-footer-store-btn"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Get ShopEase on ${store.label}`}
          >
            {content}
          </a>
        );
      })}
    </div>
  );
};

/* ==========================================================================
   Trust Indicators
   ========================================================================== */

const FooterTrustIndicators = () => (
  <div className="myn-footer-trust-list">
    <div className="myn-footer-trust-item">
      <FooterIcon name="patchCheck" />

      <div>
        <strong>QUALITY-VERIFIED PRODUCTS</strong>

        <span>
          Products sourced from trusted marketplace sellers.
        </span>
      </div>
    </div>

    <div className="myn-footer-trust-item">
      <FooterIcon name="arrowRepeat" />

      <div>
        <strong>EASY RETURNS</strong>

        <span>
          Return eligibility depends on the product category
          and applicable policy.
        </span>
      </div>
    </div>

    <div className="myn-footer-trust-item">
      <FooterIcon name="truck" />

      <div>
        <strong>DELIVERY TRACKING</strong>

        <span>
          Follow eligible orders from dispatch to delivery.
        </span>
      </div>
    </div>
  </div>
);

/* ==========================================================================
   Registered Office
   ========================================================================== */

const FooterRegisteredOffice = () => {
  if (!FOOTER_CONFIG.showRegisteredOffice) {
    return null;
  }

  const office = FOOTER_CONFIG.registeredOffice;

  return (
    <section
      className="myn-footer-section myn-footer-registered-office"
      aria-labelledby="footer-registered-office-title"
    >
      <div className="myn-footer-registered-office-content">
        <h2
          id="footer-registered-office-title"
          className="myn-footer-heading"
        >
          Registered Office Address
        </h2>

        <address className="myn-footer-office-address">
          <span>{office.companyName}</span>

          {office.addressLines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </address>
      </div>

      <dl className="myn-footer-office-legal-details">
        {office.cin ? (
          <div className="myn-footer-office-legal-row">
            <dt>CIN</dt>
            <dd>{office.cin}</dd>
          </div>
        ) : null}

        {office.telephone ? (
          <div className="myn-footer-office-legal-row">
            <dt>Telephone</dt>
            <dd>
              <a href={`tel:${office.telephone}`}>
                {office.telephone}
              </a>
            </dd>
          </div>
        ) : null}

        {office.email ? (
          <div className="myn-footer-office-legal-row">
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${office.email}`}>
                {office.email}
              </a>
            </dd>
          </div>
        ) : null}

        <div className="myn-footer-office-legal-row">
          <dt>Support</dt>

          <dd>
            <Link to="/contact-support">
              Contact ShopEase Support
            </Link>
          </dd>
        </div>
      </dl>
    </section>
  );
};

/* ==========================================================================
   Default Storefront SEO Content
   ========================================================================== */

interface SeoSection {
  heading: string;
  paragraphs?: string[];
  bullets?: Array<{
    title: string;
    description: string;
  }>;
}

const defaultSeoSections: SeoSection[] = [
  {
    heading: "Online Shopping Made Easy At ShopEase",

    paragraphs: [
      "ShopEase brings products from multiple categories together in one convenient online marketplace. Customers can discover electronics, clothing, footwear, books, accessories, beauty products, groceries, home essentials, and everyday necessities without moving between different shopping platforms.",

      "Product search, category browsing, advanced filters, price sorting, ratings, availability, comparisons, and personalized recommendations help customers find suitable products efficiently. Detailed product pages provide descriptions, specifications, seller information, size options, delivery checks, available offers, customer reviews, and product questions.",
    ],
  },

  {
    heading: "A Complete Marketplace For Everyday Shopping",

    paragraphs: [
      "ShopEase supports a broad marketplace experience designed for different shopping requirements, budgets, and product preferences.",
    ],

    bullets: [
      {
        title: "Electronics and technology",
        description:
          "Discover smartphones, laptops, audio devices, computer accessories, smart wearables, power banks, speakers, and other technology products from marketplace sellers.",
      },
      {
        title: "Clothing and fashion",
        description:
          "Browse casual clothing, formal wear, seasonal collections, ethnic styles, everyday basics, and apparel for different age groups.",
      },
      {
        title: "Footwear",
        description:
          "Explore running shoes, sports footwear, formal shoes, casual shoes, sandals, slippers, and other category-specific options.",
      },
      {
        title: "Accessories",
        description:
          "Find watches, bags, backpacks, wallets, sunglasses, belts, fashion accessories, and useful travel products.",
      },
      {
        title: "Books and learning",
        description:
          "Shop for textbooks, reference materials, fiction, educational books, stationery, and learning resources.",
      },
      {
        title: "Home and living",
        description:
          "Discover home decoration, kitchen essentials, furniture, storage products, office equipment, furnishing items, and household requirements.",
      },
      {
        title: "Beauty and personal care",
        description:
          "Browse skin care, hair care, grooming, personal-care essentials, and beauty products from supported sellers.",
      },
      {
        title: "Grocery and daily essentials",
        description:
          "Find packaged food, household supplies, personal necessities, and frequently purchased everyday products.",
      },
    ],
  },

  {
    heading: "Affordable Shopping For Different Budgets",

    paragraphs: [
      "ShopEase allows customers to compare listed prices, product discounts, seller options, and eligible coupon benefits before placing an order. Price filters and sorting tools make it easier to browse products within a preferred spending range.",

      "Active coupon eligibility, minimum cart value, maximum discount limits, product-level discounts, wallet balances, and reward benefits are calculated using the applicable checkout rules. Final pricing and eligibility are confirmed before payment.",
    ],
  },

  {
    heading: "ShopEase Rewards, Wallet, And Savings",

    paragraphs: [
      "Eligible registered customers can use ShopEase rewards, wallet balances, available coupons, and shopping benefits through their account. Reward points may be earned or redeemed according to the active reward rules, transaction limits, and expiry conditions.",
    ],

    bullets: [
      {
        title: "Earn rewards",
        description:
          "Earn reward points from eligible purchases and promotional activities.",
      },
      {
        title: "Redeem points",
        description:
          "Redeem available points according to the minimum and maximum redemption rules.",
      },
      {
        title: "Wallet transactions",
        description:
          "Review wallet transactions, promotional credits, expiry dates, and order adjustments.",
      },
      {
        title: "Coupon history",
        description:
          "Track coupon history, discount usage, and applicable savings from the customer account.",
      },
      {
        title: "Savings dashboard",
        description:
          "View consolidated savings from product discounts, coupons, rewards, and wallet usage.",
      },
    ],
  },

  {
    heading: "Personalized Product Discovery",

    paragraphs: [
      "ShopEase uses browsing activity, recently viewed products, categories, wishlist selections, and shopping interactions to present relevant product suggestions. The goal is to reduce unnecessary searching and help customers rediscover products that may match their current interests.",

      "Customers can review similar products, compare selected items, open Quick View, save products to a wishlist, and view recommendations without interrupting the main shopping workflow. Recommendation availability depends on the products and data currently available in the marketplace.",
    ],
  },

  {
    heading: "Product Information For Better Decisions",

    paragraphs: [
      "ShopEase product pages are designed to present useful purchasing information in a structured format. Depending on available product data, customers can review:",
    ],

    bullets: [
      {
        title: "Product media",
        description:
          "Product images, media previews, and available color variants.",
      },
      {
        title: "Specifications",
        description:
          "Product descriptions, specifications, material information, and care instructions.",
      },
      {
        title: "Size selection",
        description:
          "Available sizes, size charts, and measurement recommendations.",
      },
      {
        title: "Customer feedback",
        description:
          "Product ratings, published reviews, and customer questions.",
      },
      {
        title: "Seller information",
        description:
          "Seller name, seller details, tax information, and marketplace verification indicators.",
      },
      {
        title: "Delivery and returns",
        description:
          "Product stock, available offers, pincode-based delivery checks, and applicable return rules.",
      },
    ],
  },

  {
    heading: "Order Tracking, Delivery, And Support",

    paragraphs: [
      "Registered customers can follow orders through the available fulfillment and delivery stages. Delivery estimates, warehouse assignments, service zones, payment availability, and shipping charges may depend on the delivery location, seller, product category, and current inventory.",

      "Customers can raise support tickets for order, delivery, payment, coupon, wallet, reward, return, and refund concerns. Support activities, replies, escalation status, and resolution history are maintained through the ShopEase support workflow.",
    ],
  },

  {
    heading: "Returns, Replacements, And Refunds",

    paragraphs: [
      "Return eligibility is determined by the applicable product-category policy. Return windows, replacement options, pickup availability, quality checks, refund methods, and settlement timelines can vary between products and orders.",

      "Eligible return requests may include pickup scheduling, proof collection, warehouse quality checks, item-condition assessment, seller review, refund processing, wallet adjustment, or replacement handling. Customers should review the applicable policy displayed for the product and order before submitting a request.",
    ],
  },

  {
    heading: "ShopEase Marketplace For Sellers",

    paragraphs: [
      "ShopEase provides seller workflows for product management, order fulfillment, inventory coordination, customer questions, returns, disputes, restocking, settlement adjustments, and operational reporting.",

      "Product availability, seller information, warehouse mapping, tax details, fulfillment capacity, and return processing depend on the information maintained by the seller and the ShopEase marketplace operations team.",
    ],
  },

  {
    heading: "Secure And Transparent Shopping",

    paragraphs: [
      "ShopEase organizes product, pricing, payment, delivery, return, and support information to make each shopping step easier to understand. Customers can review cart totals, discounts, delivery charges, wallet usage, reward redemptions, payment status, and order details before completing a transaction.",

      "Account access and administrative features are controlled through role-based permissions. Customers, sellers, support users, administrators, pickup agents, delivery agents, warehouse users, and logistics users receive access only to the workflows relevant to their assigned role.",
    ],
  },

  {
    heading: "ShopEase Mobile Shopping Experience",

    paragraphs: [
      "The ShopEase responsive experience is designed to support product browsing, wishlist management, cart updates, checkout, order tracking, returns, rewards, wallet activity, and support workflows across desktop, tablet, and mobile screens.",

      "Agent-focused mobile workflows can also support assigned delivery and pickup tasks, geolocation coordinates, proof uploads, task status updates, and operational notifications where those features are enabled.",
    ],
  },

  {
    heading: "About The ShopEase Platform",

    paragraphs: [
      "ShopEase is a marketplace project developed to demonstrate a scalable Indian ecommerce experience with multiple users, sellers, warehouses, support operations, delivery agents, pickup agents, return processing, inventory workflows, and administrative controls.",

      "The platform continues to evolve through modular enhancements covering product discovery, checkout, delivery, customer support, returns, refunds, seller operations, audit records, compliance exports, automation rules, service monitoring, escalation management, and mobile agent experiences.",
    ],
  },

  {
    heading: "Shop Online With Greater Convenience",

    paragraphs: [
      "ShopEase combines product discovery, detailed catalog information, responsive design, secure shopping workflows, and post-order support in one application. Customers can browse products, compare choices, select sizes, check delivery, apply eligible benefits, complete checkout, and manage orders from one account.",

      "Product availability, pricing, offers, delivery estimates, payment methods, tax values, return eligibility, and refund options may change based on seller information, inventory, location, category rules, promotional validity, and order status. Customers should review final information during checkout and on the relevant product or order page.",
    ],
  },
];

/* ==========================================================================
   Default SEO Renderer
   ========================================================================== */

const DefaultFooterSeoContent = () => (
  <>
    {defaultSeoSections.map((section, index) => {
      const HeadingTag = index === 0 ? "h2" : "h3";

      return (
        <div
          className="myn-footer-content-block"
          key={section.heading}
        >
          <HeadingTag
            id={
              index === 0
                ? "footer-shopping-made-easy-title"
                : undefined
            }
            className={
              index === 0
                ? "myn-footer-content-title"
                : "myn-footer-content-subtitle"
            }
          >
            {section.heading}
          </HeadingTag>

          {section.paragraphs?.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}

          {section.bullets && section.bullets.length > 0 ? (
            <ul className="myn-footer-content-list">
              {section.bullets.map((bullet) => (
                <li key={bullet.title}>
                  <strong>{bullet.title}:</strong>{" "}
                  {bullet.description}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      );
    })}
  </>
);

/* ==========================================================================
   Main Footer Component
   ========================================================================== */

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const { isAuthenticated, currentUser } = useAuth();

  const location = useLocation();

  const pathname = location.pathname.toLowerCase();
  const searchParams = new URLSearchParams(location.search);
  const categoryParam = (searchParams.get("category") ?? "").trim().toLowerCase();
  const categoriesParam = (searchParams.get("categories") ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  const isBeautyCategoryQuery =
    pathname === "/products" &&
    (categoryParam === "beauty" ||
      categoryParam === "personal care" ||
      categoryParam === "personal-care" ||
      (categoriesParam.length === 1 &&
        (categoriesParam[0] === "beauty" ||
          categoriesParam[0] === "personal care" ||
          categoriesParam[0] === "personal-care")));

  const isMenStorefront =
    pathname === "/shop/men" ||
    pathname.startsWith("/shop/men/");

  const isWomenStorefront =
    pathname === "/shop/women" ||
    pathname.startsWith("/shop/women/");

  const isKidsStorefront =
    pathname === "/shop/kids" ||
    pathname.startsWith("/shop/kids/");

  const isHomeStorefront =
    pathname === "/shop/home-living" ||
    pathname.startsWith("/shop/home-living/");

  const isBeautyStorefront =
    pathname === "/shop/beauty" ||
    pathname.startsWith("/shop/beauty/") ||
    pathname === "/shop/personal-care" ||
    pathname.startsWith("/shop/personal-care/") ||
    pathname === "/personal-care" ||
    pathname.startsWith("/personal-care/") ||
    pathname === "/products/beauty" ||
    pathname.startsWith("/products/beauty/") ||
    pathname === "/products/personal-care" ||
    pathname.startsWith("/products/personal-care/") ||
    isBeautyCategoryQuery;

  const isGenZStorefront =
    pathname === "/shop/genz" ||
    pathname.startsWith("/shop/genz/") ||
    pathname === "/shop/fwd-women" ||
    pathname.startsWith("/shop/fwd-women/");

  const activePopularSearches: PopularSearchItem[] =
    isMenStorefront
      ? MEN_POPULAR_SEARCHES
      : isWomenStorefront
        ? WOMEN_POPULAR_SEARCHES
        : isKidsStorefront
          ? KIDS_POPULAR_SEARCHES
          : isHomeStorefront
            ? HOME_POPULAR_SEARCHES
            : isBeautyStorefront
              ? BEAUTY_POPULAR_SEARCHES
              : isGenZStorefront
                ? GENZ_POPULAR_SEARCHES
                : popularSearches;

  const beautySeoContent: BeautySeoContent | null = isBeautyStorefront
    ? BEAUTY_SEO_CONTENT
    : null;

  const activeSeoContent = isMenStorefront
    ? MEN_SEO_CONTENT
    : isWomenStorefront
      ? WOMEN_SEO_CONTENT
      : isKidsStorefront
        ? KIDS_SEO_CONTENT
        : isHomeStorefront
          ? HOME_SEO_CONTENT
          : beautySeoContent;

  const seoHeadingId = isMenStorefront
    ? "footer-men-shopping-title"
    : isWomenStorefront
      ? "footer-women-shopping-title"
      : isKidsStorefront
        ? "footer-kids-shopping-title"
        : isHomeStorefront
          ? "footer-home-shopping-title"
          : isBeautyStorefront
            ? "footer-beauty-shopping-title"
            : "footer-shopping-made-easy-title";

  const role = currentUser?.role;

  const roleBasedLinks = getRoleBasedPrimaryLinks(role);

  const isAdmin = role === "ADMIN";
  const isCustomer = role === "CUSTOMER";

  const shouldShowCustomerShoppingLinks =
    !isAuthenticated || isCustomer || isAdmin;

  const socialLinks = getSocialLinks();

  return (
    <footer className="myn-footer">
      <div className="myn-footer-container">

        {/* ================================================================
            Main Footer Grid
           ================================================================ */}

        {/* ================================================================
            Beauty / Personal Care Split SEO + Price List (above footer grid)
           ================================================================ */}

        {isBeautyStorefront && beautySeoContent ? (
          <section
            className="myn-beauty-footer-seo-grid"
            aria-labelledby={seoHeadingId}
          >
            <div className="myn-beauty-footer-seo-left">
              <p className="myn-beauty-footer-kicker">BUY PERSONAL CARE</p>

              <div className="myn-beauty-footer-block">
                <h2
                  id={seoHeadingId}
                  className="myn-beauty-footer-title"
                >
                  {beautySeoContent.heading}
                </h2>
                <p className="myn-beauty-footer-paragraph">
                  {beautySeoContent.intro}
                </p>
              </div>

              <div className="myn-beauty-footer-block">
                <h3 className="myn-beauty-footer-subtitle">
                  {beautySeoContent.subHeading}
                </h3>
                <p className="myn-beauty-footer-paragraph">
                  {beautySeoContent.subIntro}
                </p>

                <div className="myn-beauty-footer-stack">
                  {beautySeoContent.items.map((item) => {
                    const colonIndex = item.indexOf(":");
                    if (colonIndex === -1) {
                      return (
                        <p key={item} className="myn-beauty-footer-item-text">
                          {item}
                        </p>
                      );
                    }
                    return (
                      <div key={item} className="myn-beauty-footer-item">
                        <h4 className="myn-beauty-footer-item-heading">
                          {item.slice(0, colonIndex).toUpperCase()}
                        </h4>
                        <p className="myn-beauty-footer-item-text">
                          {item.slice(colonIndex + 1).trim()}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {beautySeoContent.topBrands &&
              beautySeoContent.topBrands.length > 0 ? (
                <div className="myn-beauty-footer-block">
                  {beautySeoContent.topBrandsHeading ? (
                    <h3 className="myn-beauty-footer-subtitle">
                      {beautySeoContent.topBrandsHeading}
                    </h3>
                  ) : null}

                  {beautySeoContent.topBrandsIntro ? (
                    <p className="myn-beauty-footer-paragraph">
                      {beautySeoContent.topBrandsIntro}
                    </p>
                  ) : null}

                  <div className="myn-beauty-footer-stack">
                    {beautySeoContent.topBrands.map((brand) => (
                      <div key={brand.name} className="myn-beauty-footer-item">
                        <h4 className="myn-beauty-footer-item-heading">
                          {brand.name.toUpperCase()}
                        </h4>
                        <p className="myn-beauty-footer-item-text">
                          {brand.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="myn-beauty-footer-block">
                <h3 className="myn-beauty-footer-subtitle">
                  {beautySeoContent.closingHeading}
                </h3>
                <p className="myn-beauty-footer-paragraph">
                  {beautySeoContent.closingBody}
                </p>
              </div>

              {beautySeoContent.faqs && beautySeoContent.faqs.length > 0 ? (
                <div className="myn-beauty-footer-block myn-beauty-footer-faq-block">
                  <h3 className="myn-beauty-footer-subtitle">FAQs</h3>

                  <div className="myn-beauty-footer-faq-list">
                    {beautySeoContent.faqs.map((faq) => (
                      <div
                        className="myn-beauty-footer-faq-item"
                        key={faq.question}
                      >
                        <h4 className="myn-beauty-footer-faq-question">
                          {faq.question}
                        </h4>
                        <p className="myn-beauty-footer-faq-answer">
                          {faq.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            {BEAUTY_PRICE_LIST.length > 0 ? (
              <aside
                className="myn-beauty-footer-seo-right"
                aria-label="Personal Care Price List"
              >
                <p className="myn-beauty-footer-kicker">
                  PERSONAL CARE PRICE LIST
                </p>

                <div className="myn-beauty-footer-price-table-wrap">
                  <table className="myn-beauty-footer-price-table">
                    <thead>
                      <tr>
                        <th scope="col">Personal Care</th>
                        <th scope="col">PRICE (RS)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {BEAUTY_PRICE_LIST.map((item) => (
                        <tr key={item.label}>
                          <td>
                            <Link to={item.path}>{item.label}</Link>
                          </td>
                          <td>Rs. {item.price}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p className="myn-beauty-footer-price-updated">
                  Data last updated on {BEAUTY_PRICE_LIST_UPDATED_ON}
                </p>
              </aside>
            ) : null}
          </section>
        ) : null}

                <div className="myn-footer-grid">

          {/* Online Shopping */}

          <div className="myn-footer-col">
            <h2 className="myn-footer-heading">
              Online Shopping
            </h2>

            <div className="myn-footer-link-list">
              {renderFooterLinks(guestOnlineShoppingLinks)}

              {isAuthenticated &&
              shouldShowCustomerShoppingLinks ? (
                <>
                  <Link to="/wishlist">Wishlist</Link>
                  <Link to="/cart">Cart</Link>
                </>
              ) : null}
            </div>
          </div>

          {/* Role-Based Links */}

          <div className="myn-footer-col">
            <h2 className="myn-footer-heading">
              {isAuthenticated
                ? roleBasedLinks.heading
                : "Useful Links"}
            </h2>

            <div className="myn-footer-link-list">
              {renderFooterLinks(
                isAuthenticated
                  ? roleBasedLinks.links
                  : guestUsefulLinks,
              )}
            </div>
          </div>

          {/* Customer Policies */}

          <div className="myn-footer-col">
            <h2 className="myn-footer-heading">
              Customer Policies
            </h2>

            <div className="myn-footer-link-list">
              {renderFooterLinks(
                isAuthenticated
                  ? policyLinks
                  : guestPolicyLinks,
              )}
            </div>
          </div>

          {/* Experience ShopEase */}

          <div className="myn-footer-col">
            <h2 className="myn-footer-heading">
              Experience ShopEase
            </h2>

            <p className="myn-footer-muted myn-footer-experience-text">
              Shop faster, track orders, manage your wishlist,
              payments, wallet, rewards, and personalized
              product recommendations.
            </p>

            <FooterStoreButtons />
          </div>

          {/* Social Links and Trust Indicators */}

          <div className="myn-footer-col myn-footer-col-trust">

            {socialLinks.length > 0 ? (
              <>
                <h2 className="myn-footer-heading">
                  Keep In Touch
                </h2>

                <div className="myn-footer-social-links">
                  {socialLinks.map((social) => (
                    <a
                      key={social.label}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit ShopEase on ${social.label}`}
                      title={social.label}
                    >
                      <FooterIcon name={social.icon} />
                    </a>
                  ))}
                </div>
              </>
            ) : null}

            <FooterTrustIndicators />

          </div>
        </div>

        {/* ================================================================
            Popular Searches
           ================================================================ */}

        {shouldShowCustomerShoppingLinks ? (
          <section className="myn-footer-section myn-footer-popular-searches">
            <h2 className="myn-footer-popular-title">
              <span>Popular Searches</span>
            </h2>

            <div className="myn-footer-search-tags">
              {activePopularSearches.map((item) => {
                const label = getPopularSearchLabel(item);
                const path = getPopularSearchPath(item);

                return (
                  <Link
                    to={path}
                    key={`${label}-${path}`}
                  >
                    {label}
                  </Link>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* ================================================================
            Support and Copyright
           ================================================================ */}

        <div className="myn-footer-section myn-footer-support-row">
          <p className="myn-footer-muted">
            In case of any concern,{" "}
            <Link
              to="/contact-support"
              className="myn-footer-contact"
            >
              Contact Us
            </Link>
            .
          </p>

          <p className="myn-footer-muted">
            © {currentYear} ShopEase. All rights reserved.
          </p>

          <p className="myn-footer-muted">
            A ShopEase Commerce Platform
          </p>
        </div>

        {/* ================================================================
            Registered Office

            Hidden on Men/Women/Kids/Home storefronts and until verified.
           ================================================================ */}

        {!activeSeoContent ? (
          <FooterRegisteredOffice />
        ) : null}

        {/* ================================================================
            SEO Content
           ================================================================ */}

        {!isBeautyStorefront && !isGenZStorefront ? (
        <section
          className="myn-footer-section myn-footer-content-section"
          aria-labelledby={seoHeadingId}
        >
          {activeSeoContent ? (
            <>
              <div className="myn-footer-content-block">
                <h2
                  id={seoHeadingId}
                  className="myn-footer-content-title"
                >
                  {activeSeoContent.heading}
                </h2>

                <p>{activeSeoContent.intro}</p>
              </div>

              <div className="myn-footer-content-block">
                <h3 className="myn-footer-content-subtitle">
                  {activeSeoContent.subHeading}
                </h3>

                <p>{activeSeoContent.subIntro}</p>

                <ol className="myn-footer-content-list">
                  {activeSeoContent.items.map((item) => {
                    const colonIndex = item.indexOf(":");

                    if (colonIndex === -1) {
                      return (
                        <li key={item}>
                          {item}
                        </li>
                      );
                    }

                    return (
                      <li key={item}>
                        <strong>
                          {item.slice(0, colonIndex + 1)}
                        </strong>

                        {item.slice(colonIndex + 1)}
                      </li>
                    );
                  })}
                </ol>

                {beautySeoContent?.topBrands &&
                beautySeoContent.topBrands.length > 0 ? (
                  <div className="myn-footer-content-block">
                    {beautySeoContent.topBrandsHeading ? (
                      <h3 className="myn-footer-content-subtitle">
                        {beautySeoContent.topBrandsHeading}
                      </h3>
                    ) : null}

                    {beautySeoContent.topBrandsIntro ? (
                      <p>{beautySeoContent.topBrandsIntro}</p>
                    ) : null}

                    <ul className="myn-footer-content-list">
                      {beautySeoContent.topBrands.map((brand) => (
                        <li key={brand.name}>
                          <strong>{brand.name}</strong>
                          <p>{brand.description}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {activeSeoContent.paragraphs.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </div>

              <div className="myn-footer-content-block">
                <h3 className="myn-footer-content-subtitle">
                  {activeSeoContent.closingHeading}
                </h3>

                <p>{activeSeoContent.closingBody}</p>
              </div>

              {beautySeoContent?.faqs && beautySeoContent.faqs.length > 0 ? (
                <div className="myn-footer-content-block myn-footer-faq-section">
                  <h3 className="myn-footer-content-subtitle">FAQs</h3>

                  <div className="myn-footer-faq-list">
                    {beautySeoContent.faqs.map((faq) => (
                      <div
                        className="myn-footer-faq-item"
                        key={faq.question}
                      >
                        <h4 className="myn-footer-faq-question">
                          {faq.question}
                        </h4>
                        <p className="myn-footer-faq-answer">{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </>
          ) : (
            <DefaultFooterSeoContent />
          )}
        </section>
        ) : null}

        {/* ================================================================
            Bottom Links
           ================================================================ */}

        <nav
          className="myn-footer-section myn-footer-bottom-links"
          aria-label="Footer legal and support links"
        >
          <Link to="/help-center">
            Help Center
          </Link>

          <Link to="/faqs">
            FAQ
          </Link>

          <Link to="/contact-support">
            Contact Support
          </Link>

          <Link to="/terms-and-conditions">
            Terms of Use
          </Link>

          <Link to="/privacy-policy">
            Privacy Policy
          </Link>

          <span>
            ShopEase Commerce Platform
          </span>
        </nav>

      </div>
    </footer>
  );
};

export default Footer;