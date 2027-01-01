import { Link } from "react-router-dom";

import {
  HOME_CATEGORY_CARDS,
  HOME_FEATURED_BRANDS,
  HOME_HERO_BANNER,
  HOME_INSPIRATION_CARDS,
  HOME_SIDEBAR_GROUPS,
} from "../data/homePageData";

import "./homeLivingPage.css";
import OfferSidebarBanner from "../components/common/OfferSidebarBanner";

const HomeLivingPage = () => {
  return (
    <main className="hl-page">
      {/* ====================================================================
          Hero Banner
         ==================================================================== */}
      <section className="hl-hero-section">
        <Link to={HOME_HERO_BANNER.path} className="hl-hero-card">
          <div className="hl-hero-image-wrap">
            <img
              src={HOME_HERO_BANNER.image}
              alt={HOME_HERO_BANNER.alt}
              className="hl-hero-image"
            />
          </div>

          <div className="hl-hero-overlay">
            <h1 className="hl-hero-title">
              {HOME_HERO_BANNER.heading.split("\n").map((line, index) => (
                <span key={line}>
                  {index > 0 ? <br /> : null}
                  {line}
                </span>
              ))}
            </h1>
            <p className="hl-hero-subtitle">{HOME_HERO_BANNER.subheading}</p>
            <span className="hl-hero-cta">{HOME_HERO_BANNER.ctaLabel}</span>
          </div>
        </Link>
      </section>

      {/* ====================================================================
          Main Split Layout: Left 2x3 Grid + Right Category Directory Sidebar
         ==================================================================== */}
      <section className="hl-main-split">
        <div className="hl-main-left">
          <h2 className="hl-section-heading">NICE TO SEE YOU, COME ON IN!</h2>

          <div className="hl-category-grid">
            {HOME_CATEGORY_CARDS.map((card) => (
              <Link
                key={card.id}
                to={card.path}
                className="hl-category-card"
              >
                <div className="hl-category-image-wrap">
                  <img
                    src={card.image}
                    alt={card.alt}
                    className="hl-category-image"
                    loading="lazy"
                  />
                </div>
                <span className="hl-category-title">{card.title}</span>
              </Link>
            ))}
          </div>
        </div>

        <aside
          className="hl-sidebar"
          aria-label="Home and living categories"
        >
          {HOME_SIDEBAR_GROUPS.map((group) => (
            <div key={group.id} className="hl-sidebar-group">
              {group.path ? (
                <Link to={group.path} className="hl-sidebar-heading hl-sidebar-heading--link">
                  <span>{group.heading}</span>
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
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </Link>
              ) : (
                <h3 className="hl-sidebar-heading">{group.heading}</h3>
              )}

              <ul className="hl-sidebar-list">
                {group.links.map((link) => (
                  <li key={`${group.id}-${link.label}`}>
                    <Link to={link.path} className="hl-sidebar-link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </aside>
      </section>

      {/* ====================================================================
          Trends To Take Home ("Get Inspired..")
         ==================================================================== */}
      <section className="hl-inspired-section">
        <div className="hl-inspired-banner">
          <span className="hl-inspired-script">Get Inspired..</span>
          <span className="hl-inspired-sub">Trends to Take Home</span>
        </div>

        <div className="hl-inspired-grid">
          {HOME_INSPIRATION_CARDS.map((card) => (
            <Link
              key={card.id}
              to={card.path}
              className="hl-inspired-card"
            >
              <div className="hl-inspired-image-wrap">
                <img
                  src={card.image}
                  alt={card.alt}
                  className="hl-inspired-image"
                  loading="lazy"
                />
              </div>
              <div className="hl-inspired-meta">
                <span className="hl-inspired-title">{card.title}</span>
                <span className="hl-inspired-subtitle">{card.subtitle}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ====================================================================
          Featured Brands
         ==================================================================== */}
      <section className="hl-brands-section">
        <h2 className="hl-section-heading hl-brands-heading">
          FEATURED BRANDS
        </h2>

        <div className="hl-brands-grid">
          {HOME_FEATURED_BRANDS.map((brand) => (
            <Link
              key={brand.id}
              to={brand.path}
              className={`hl-brand-card hl-brand-card--${brand.variant}`}
              aria-label={`Shop ${brand.name}`}
            >
              <span className="hl-brand-name">{brand.name}</span>
              {brand.tagline ? (
                <span className="hl-brand-tagline">{brand.tagline}</span>
              ) : null}
            </Link>
          ))}
        </div>
      </section>
      <OfferSidebarBanner />
    </main>
  );
};

export default HomeLivingPage;