import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import OfferSidebarBanner from "../components/common/OfferSidebarBanner";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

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
  useDocumentTitle("Kids Clothing, Footwear & Baby Essentials — ShopEase");

  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState<boolean>(false);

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
                  <div
                    key={slide.id}
                    className="myn-kids-hero-slide"
                    style={{ backgroundColor: slide.panelTone }}
                  >
                    <Link to={slide.to} className="myn-kids-hero-media">
                      <img src={slide.image} alt={slide.imageAlt} loading="lazy" />
                    </Link>
                    <div className="myn-kids-hero-panel">
                      <span className="myn-kids-hero-brand">
                        {slide.brandTag}
                      </span>
                      <span className="myn-kids-hero-eyebrow">
                        {slide.eyebrow}
                      </span>
                      <h1 className="myn-kids-hero-title">{slide.title}</h1>
                      <p className="myn-kids-hero-subtitle">{slide.subtitle}</p>
                      <strong className="myn-kids-hero-offer">
                        {slide.offer}
                      </strong>
                      <Link to={slide.to} className="myn-kids-hero-cta">
                        {slide.ctaLabel}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="myn-kids-carousel-arrow myn-kids-carousel-arrow-prev"
              onClick={showPreviousSlide}
              aria-label="Previous slide"
            >
              <ChevronLeftIcon />
            </button>
            <button
              type="button"
              className="myn-kids-carousel-arrow myn-kids-carousel-arrow-next"
              onClick={showNextSlide}
              aria-label="Next slide"
            >
              <ChevronRightIcon />
            </button>

            <div className="myn-kids-carousel-dots" role="tablist">
              {KIDS_HERO_SLIDES.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={index === activeSlideIndex}
                  aria-label={`Go to slide ${index + 1}: ${slide.title}`}
                  className={`myn-kids-carousel-dot ${
                    index === activeSlideIndex ? "is-active" : ""
                  }`}
                  onClick={() => setActiveSlideIndex(index)}
                />
              ))}
            </div>
          </div>

          <div className="myn-kids-offer-strip">
            <span className="myn-kids-offer-strip-badge">SHOPEASE KIDS</span>
            <span>
              Flat ₹200 off first kids order above ₹999 · Code{" "}
              <strong>KIDS200</strong>
            </span>
          </div>
        </section>

        {/* 2. Favourite Brands (9 Circular Badges) */}
        <section className="myn-kids-section">
          <h2 className="myn-kids-section-title">Favourite Brands</h2>
          <div className="myn-kids-brand-circle-row">
            {KIDS_FAVOURITE_BRANDS.map((item) => (
              <Link
                key={item.id}
                to={item.to}
                className="myn-kids-brand-circle-card"
              >
                <div
                  className="myn-kids-brand-circle"
                  style={{ borderColor: item.accentColor }}
                >
                  <span style={{ color: item.accentColor }}>
                    {item.monogram}
                  </span>
                </div>
                <span className="myn-kids-brand-circle-name">{item.brand}</span>
                <span className="myn-kids-brand-circle-badge">
                  {item.badgeText}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 3. Top Picks (6-Column Portrait Grid) */}
        <section className="myn-kids-section">
          <h2 className="myn-kids-section-title">Top Picks</h2>
          <div className="myn-kids-top-picks-grid">
            {KIDS_TOP_PICKS.map((item) => (
              <Link key={item.id} to={item.to} className="myn-kids-pick-card">
                <div className="myn-kids-pick-media">
                  <img src={item.image} alt={item.title} loading="lazy" />
                </div>
                <div className="myn-kids-pick-body">
                  <h3>{item.title}</h3>
                  <span>{item.subtitle}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 4. Iconic Brands (5-Column Peach-Framed Cards) */}
        <section className="myn-kids-section">
          <h2 className="myn-kids-section-title">Iconic Brands</h2>
          <div className="myn-kids-iconic-grid">
            {KIDS_ICONIC_BRANDS.map((item) => (
              <Link key={item.id} to={item.to} className="myn-kids-iconic-card">
                <div className="myn-kids-iconic-frame">
                  <div className="myn-kids-iconic-media">
                    <img src={item.image} alt={item.brand} loading="lazy" />
                  </div>
                </div>
                <div className="myn-kids-iconic-body">
                  <strong className="myn-kids-iconic-brand">
                    {item.brand}
                  </strong>
                  <span className="myn-kids-iconic-subtitle">
                    {item.subtitle}
                  </span>
                  <span className="myn-kids-iconic-offer">{item.offer}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 5. Fashion & Essentials (5 x 2 Grid) */}
        <section className="myn-kids-section">
          <h2 className="myn-kids-section-title">Fashion &amp; Essentials</h2>
          <div className="myn-kids-essentials-grid">
            {KIDS_FASHION_ESSENTIALS.map((item) => (
              <Link
                key={item.id}
                to={item.to}
                className="myn-kids-essential-card"
                style={{ backgroundColor: item.tone }}
              >
                <div className="myn-kids-essential-media">
                  <img src={item.image} alt={item.title} loading="lazy" />
                </div>
                <div className="myn-kids-essential-body">
                  <h3>{item.title}</h3>
                  <p>{item.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 6. Explore More (2-Column Numbered Editorial Splits 1-6) */}
        <section className="myn-kids-section">
          <h2 className="myn-kids-section-title">Explore More</h2>
          <div className="myn-kids-explore-grid">
            {KIDS_EXPLORE_MORE.map((item) => (
              <Link
                key={item.id}
                to={item.to}
                className="myn-kids-explore-card"
                style={{ backgroundColor: item.panelTone }}
              >
                <div className="myn-kids-explore-media">
                  <img src={item.image} alt={item.title} loading="lazy" />
                </div>
                <div className="myn-kids-explore-copy">
                  <span className="myn-kids-explore-index">{item.index}</span>
                  <span className="myn-kids-explore-tagline">
                    {item.tagline}
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.subtitle}</p>
                  <span className="myn-kids-explore-cta">+ Explore</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 7. The Kids Space (2-Column Wide Lifestyle Tiles) */}
        <section className="myn-kids-section">
          <h2 className="myn-kids-section-title">The Kids Space</h2>
          <div className="myn-kids-space-grid">
            {KIDS_SPACE_ITEMS.map((item) => (
              <Link key={item.id} to={item.to} className="myn-kids-space-card">
                <div className="myn-kids-space-media">
                  <img src={item.image} alt={item.title} loading="lazy" />
                </div>
                <div className="myn-kids-space-body">
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.subtitle}</p>
                  </div>
                  <span className="myn-kids-space-cta">{item.ctaLabel}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 8. Budget Buy (6-Column Sunny Yellow/Orange Price-Cap Tiles) */}
        <section className="myn-kids-section">
          <h2 className="myn-kids-section-title">Budget Buy</h2>
          <div className="myn-kids-budget-grid">
            {KIDS_BUDGET_BUYS.map((item) => (
              <Link
                key={item.id}
                to={item.to}
                className="myn-kids-budget-card"
                style={{ backgroundColor: item.tone }}
              >
                <span className="myn-kids-budget-title">{item.title}</span>
                <strong className="myn-kids-budget-price">
                  {item.priceCap}
                </strong>
                <span className="myn-kids-budget-link">Shop Now</span>
              </Link>
            ))}
          </div>
        </section>

        {/* 9. Shop More Brands (5 Circular Tiles) */}
        <section className="myn-kids-section">
          <h2 className="myn-kids-section-title">Shop More Brands</h2>
          <div className="myn-kids-more-brands-row">
            {KIDS_MORE_BRANDS.map((item) => (
              <Link
                key={item.id}
                to={item.to}
                className="myn-kids-more-brand-card"
              >
                <div
                  className="myn-kids-more-brand-circle"
                  style={{ borderColor: item.accentColor }}
                >
                  <span style={{ color: item.accentColor }}>
                    {item.monogram}
                  </span>
                </div>
                <strong className="myn-kids-more-brand-name">
                  {item.brand}
                </strong>
                <span className="myn-kids-more-brand-offer">{item.offer}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* 10. Shared Fixed Right-Edge Collapsible Offer Sidebar */}
      <OfferSidebarBanner />
    </main>
  );
};

export default KidsPage;