import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  KIDS_BUDGET_BUYS,
  KIDS_EXPLORE_MORE,
  KIDS_FASHION_ESSENTIALS,
  KIDS_FAVOURITE_BRANDS,
  KIDS_HERO_SLIDES,
  KIDS_ICONIC_BRANDS,
  KIDS_MORE_BRANDS,
  KIDS_SPACE_ITEMS,
  KIDS_TOP_PICKS,
} from "../data/kidsPageData";

import "./KidsPage.css";

const HERO_AUTOPLAY_MS = 5000;

const ChevronLeftIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg
    width="16"
    height="16"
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
);

const KidsPage = () => {
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState<boolean>(false);
  const [isOfferSidebarOpen, setIsOfferSidebarOpen] = useState<boolean>(false);

  const slideCount = KIDS_HERO_SLIDES.length;

  useEffect(() => {
    if (isCarouselPaused || slideCount <= 1) {
      return;
    }

    const timerId = window.setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % slideCount);
    }, HERO_AUTOPLAY_MS);

    return () => window.clearInterval(timerId);
  }, [isCarouselPaused, slideCount]);

  const showPreviousSlide = (): void => {
    setActiveSlideIndex((prev) => (prev - 1 + slideCount) % slideCount);
  };

  const showNextSlide = (): void => {
    setActiveSlideIndex((prev) => (prev + 1) % slideCount);
  };

  return (
    <main className="myn-kids-page">
      <div className="myn-kids-inner">
        {/* 1. Full-Bleed Split-Panel Hero Carousel (72% Left Image / 28% Right Copy) */}
        <section
          className="myn-kids-hero-section"
          aria-label="Kids featured offers"
          onMouseEnter={() => setIsCarouselPaused(true)}
          onMouseLeave={() => setIsCarouselPaused(false)}
        >
          <div className="myn-kids-carousel">
            <div className="myn-kids-carousel-viewport">
              <div
                className="myn-kids-carousel-track"
                style={{
                  transform: `translate3d(-${activeSlideIndex * 100}%, 0, 0)`,
                }}
              >
                {KIDS_HERO_SLIDES.map((slide) => (
                  <div className="myn-kids-carousel-slide" key={slide.id}>
                    <Link
                      to={slide.path}
                      className={`myn-kids-hero-banner is-theme-${slide.theme}`}
                      aria-label={`${slide.tag} — ${slide.offer}`}
                    >
                      <div className="myn-kids-hero-media">
                        <img
                          src={slide.image}
                          alt={slide.alt}
                          className="myn-kids-hero-img"
                        />
                      </div>

                      <div className="myn-kids-hero-copy">
                        <span className="myn-kids-hero-tag">{slide.tag}</span>
                        <h1 className="myn-kids-hero-headline">
                          {slide.title}
                        </h1>
                        <div className="myn-kids-hero-offer">{slide.offer}</div>
                        <p className="myn-kids-hero-subtext">
                          {slide.subtitle}
                        </p>
                        <span className="myn-kids-hero-cta">
                          + {slide.ctaLabel}
                        </span>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>

              {slideCount > 1 ? (
                <>
                  <button
                    type="button"
                    className="myn-kids-carousel-nav is-prev"
                    onClick={showPreviousSlide}
                    aria-label="Previous slide"
                  >
                    <ChevronLeftIcon />
                  </button>

                  <button
                    type="button"
                    className="myn-kids-carousel-nav is-next"
                    onClick={showNextSlide}
                    aria-label="Next slide"
                  >
                    <ChevronRightIcon />
                  </button>
                </>
              ) : null}
            </div>

            {slideCount > 1 ? (
              <ul
                className="myn-kids-carousel-dots"
                role="group"
                aria-label="Kids hero slides"
              >
                {KIDS_HERO_SLIDES.map((slide, idx) => {
                  const isActive = idx === activeSlideIndex;
                  return (
                    <li key={slide.id} className={isActive ? "is-active" : ""}>
                      <button
                        type="button"
                        aria-pressed={isActive}
                        aria-label={`Slide ${idx + 1}: ${slide.title}`}
                        onClick={() => setActiveSlideIndex(idx)}
                      />
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        </section>

        {/* 2. Thin Horizontal Offer Strip Banner */}
        <section
          className="myn-kids-promo-wrap"
          aria-label="Current offer for kids"
        >
          <Link to="/products?category=Kids" className="myn-kids-promo-strip">
            <div className="myn-kids-promo-strip-inner">
              <span className="myn-kids-promo-strip-badge">FLAT ₹400 OFF</span>
              <span className="myn-kids-promo-strip-text">
                On your first kids&apos; order above ₹1,999 — Use code{" "}
                <strong>SHOPEASE400</strong>
              </span>
              <span className="myn-kids-promo-strip-action">
                SHOP NOW
                <ChevronRightIcon />
              </span>
            </div>
          </Link>
        </section>

        {/* 3. Favourite Brands (Circular Badges) */}
        <section className="myn-kids-section">
          <h2 className="myn-kids-section-title">FAVOURITE BRANDS</h2>
          <div className="myn-kids-brand-circles">
            {KIDS_FAVOURITE_BRANDS.map((brand) => (
              <Link
                key={brand.id}
                to={brand.path}
                className="myn-kids-circle-link"
              >
                <div
                  className="myn-kids-circle-badge"
                  style={{ borderColor: brand.accentColor, color: brand.accentColor }}
                >
                  <span>{brand.shortLabel}</span>
                </div>
                <span className="myn-kids-circle-name">{brand.name}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* 4. Top Picks (6-col) */}
        <section className="myn-kids-section">
          <h2 className="myn-kids-section-title">TOP PICKS</h2>
          <div className="myn-kids-grid-6">
            {KIDS_TOP_PICKS.map((item) => (
              <Link key={item.id} to={item.path} className="myn-kids-card">
                <div className="myn-kids-card-media is-landscape">
                  <img src={item.image} alt={item.alt} loading="lazy" />
                </div>
                <div className="myn-kids-card-body">
                  <h3>{item.title}</h3>
                  <p>{item.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 5. Iconic Brands (5-col) */}
        <section className="myn-kids-section">
          <h2 className="myn-kids-section-title">ICONIC BRANDS</h2>
          <div className="myn-kids-grid-5">
            {KIDS_ICONIC_BRANDS.map((item) => (
              <Link key={item.id} to={item.path} className="myn-kids-iconic-card">
                <div className="myn-kids-card-media is-portrait">
                  <img src={item.image} alt={item.alt} loading="lazy" />
                </div>
                <div className="myn-kids-iconic-footer">
                  <strong>{item.title}</strong>
                  <span>{item.subtitle}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 6. Fashion & Essentials (5-col x 2 rows) */}
        <section className="myn-kids-section">
          <h2 className="myn-kids-section-title">FASHION &amp; ESSENTIALS</h2>
          <div className="myn-kids-grid-5">
            {KIDS_FASHION_ESSENTIALS.map((item) => (
              <Link key={item.id} to={item.path} className="myn-kids-card">
                <div className="myn-kids-card-media is-square">
                  <img src={item.image} alt={item.alt} loading="lazy" />
                </div>
                <div className="myn-kids-card-body is-centered">
                  <span className="myn-kids-essential-link">+ {item.title}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 7. Explore More (2-col Editorial Splits) */}
        <section className="myn-kids-section">
          <h2 className="myn-kids-section-title">EXPLORE MORE</h2>
          <div className="myn-kids-grid-2">
            {KIDS_EXPLORE_MORE.map((block) => (
              <Link
                key={block.id}
                to={block.path}
                className="myn-kids-explore-block"
                style={{ backgroundColor: block.tone }}
              >
                <div className="myn-kids-explore-copy">
                  <span className="myn-kids-explore-num">
                    {block.indexLabel}
                  </span>
                  <h3>{block.title}</h3>
                  <p>{block.subtitle}</p>
                  <span className="myn-kids-explore-cta">+ EXPLORE</span>
                </div>
                <div className="myn-kids-explore-media">
                  <img src={block.image} alt={block.alt} loading="lazy" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 8. The Kids Space (2-col) */}
        <section className="myn-kids-section">
          <h2 className="myn-kids-section-title">THE KIDS SPACE</h2>
          <div className="myn-kids-grid-2">
            {KIDS_SPACE_ITEMS.map((item) => (
              <Link key={item.id} to={item.path} className="myn-kids-space-card">
                <div className="myn-kids-space-media">
                  <img src={item.image} alt={item.alt} loading="lazy" />
                </div>
                <div className="myn-kids-space-body">
                  <h3>{item.title}</h3>
                  <p>{item.subtitle}</p>
                  <span className="myn-kids-explore-cta">+ EXPLORE</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 9. Budget Buy (6-col Price-Cap Tiles) */}
        <section className="myn-kids-section">
          <h2 className="myn-kids-section-title">BUDGET BUY</h2>
          <div className="myn-kids-grid-6">
            {KIDS_BUDGET_BUYS.map((tile) => (
              <Link
                key={tile.id}
                to={tile.path}
                className="myn-kids-budget-tile"
                style={{ backgroundColor: tile.tone }}
              >
                <span className="myn-kids-budget-label">{tile.label}</span>
                <span className="myn-kids-budget-under">UNDER</span>
                <strong className="myn-kids-budget-price">
                  {tile.priceCap}
                </strong>
              </Link>
            ))}
          </div>
        </section>

        {/* 10. Shop More Brands (5-col Circles) */}
        <section className="myn-kids-section">
          <h2 className="myn-kids-section-title">SHOP MORE BRANDS</h2>
          <div className="myn-kids-grid-5">
            {KIDS_MORE_BRANDS.map((brand) => (
              <Link
                key={brand.id}
                to={brand.path}
                className="myn-kids-more-brand-card"
              >
                <div
                  className="myn-kids-more-circle"
                  style={{ borderColor: brand.accentColor, color: brand.accentColor }}
                >
                  <span>{brand.shortLabel}</span>
                </div>
                <span className="myn-kids-circle-name">{brand.name}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* 11. Fixed Right-Edge Collapsible Special Discount Sidebar */}
      <aside
        className={`myn-kids-offer-sidebar${
          isOfferSidebarOpen ? " is-expanded" : ""
        }`}
        aria-label="Special discount banner"
      >
        <button
          type="button"
          className="myn-kids-offer-sidebar-handle"
          aria-expanded={isOfferSidebarOpen}
          onClick={() => setIsOfferSidebarOpen((prev) => !prev)}
        >
          <span
            className={`myn-kids-offer-sidebar-arrow${
              isOfferSidebarOpen ? " is-open" : ""
            }`}
            aria-hidden="true"
          />
          <span className="myn-kids-offer-sidebar-label">UPTO ₹400 OFF</span>
        </button>

        {isOfferSidebarOpen ? (
          <div className="myn-kids-offer-sidebar-panel">
            <p className="myn-kids-offer-sidebar-eyebrow">
              AVAILABLE ON FIRST ORDER
            </p>
            <h5 className="myn-kids-offer-sidebar-title">UPTO ₹400 OFF</h5>
            <div className="myn-kids-offer-sidebar-code-row">
              <span>Coupon Code:</span>
              <strong>SHOPEASE400</strong>
            </div>
            <Link
              to="/products?category=Kids"
              className="myn-kids-offer-sidebar-cta"
              onClick={() => setIsOfferSidebarOpen(false)}
            >
              SHOP NOW
            </Link>
          </div>
        ) : null}
      </aside>
    </main>
  );
};

export default KidsPage;