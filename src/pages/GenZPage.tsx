import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import OfferSidebarBanner from "../components/common/OfferSidebarBanner";
import {
  GENZ_DRIP_DEALS,
  GENZ_HERO_SLIDES,
  GENZ_PROMO_BANNERS,
} from "../data/genzPageData";

import "./genzPage.css";

const AUTO_SLIDE_INTERVAL_MS = 5000;

const GenZPage = () => {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const slideCount = GENZ_HERO_SLIDES.length;

  const goToPreviousSlide = useCallback(() => {
    setActiveSlideIndex((prev) => (prev === 0 ? slideCount - 1 : prev - 1));
  }, [slideCount]);

  const goToNextSlide = useCallback(() => {
    setActiveSlideIndex((prev) => (prev + 1) % slideCount);
  }, [slideCount]);

  useEffect(() => {
    if (isPaused || slideCount <= 1) {
      return undefined;
    }

    const timerId = window.setInterval(goToNextSlide, AUTO_SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timerId);
  }, [isPaused, slideCount, goToNextSlide]);

  const activeSlide = GENZ_HERO_SLIDES[activeSlideIndex];

  return (
    <main className="gz-page">
      <OfferSidebarBanner />

      {/* ====================================================================
          Hero Carousel (7 Slides)
         ==================================================================== */}
      <section
        className="gz-hero-section"
        aria-label="GenZ featured collections"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={() => setIsPaused(false)}
      >
        <div
          className="gz-hero-stage"
          style={{ background: activeSlide.themeBg }}
        >
          <Link to={activeSlide.path} className="gz-hero-link">
            <div className="gz-hero-media">
              {activeSlide.image ? (
                <img
                  src={activeSlide.image}
                  alt={activeSlide.alt}
                  className="gz-hero-image"
                />
              ) : (
                <div className="gz-hero-fallback-art" aria-hidden="true">
                  <span
                    className="gz-hero-fallback-mark"
                    style={{ color: activeSlide.themeAccent }}
                  >
                    {activeSlide.badge}
                  </span>
                  <span className="gz-hero-fallback-sub">
                    {activeSlide.subtitle}
                  </span>
                </div>
              )}
            </div>

            <div className="gz-hero-brand-pill">{activeSlide.badge}</div>

            <div className="gz-hero-copy">
              <h1 className="gz-hero-title">{activeSlide.title}</h1>
              <p className="gz-hero-subtitle">{activeSlide.subtitle}</p>
              <div className="gz-hero-price-block">
                <span className="gz-hero-price-label">
                  {activeSlide.priceLabel}
                </span>
                <span className="gz-hero-price-value">
                  {activeSlide.priceValue}
                </span>
              </div>
              <span className="gz-hero-cta">{activeSlide.ctaLabel}</span>
            </div>
          </Link>

          <button
            type="button"
            className="gz-hero-nav gz-hero-nav--prev"
            onClick={goToPreviousSlide}
            aria-label="Previous slide"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <button
            type="button"
            className="gz-hero-nav gz-hero-nav--next"
            onClick={goToNextSlide}
            aria-label="Next slide"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>

        <div className="gz-hero-dots" role="tablist" aria-label="Carousel slides">
          {GENZ_HERO_SLIDES.map((slide, index) => {
            const isActive = index === activeSlideIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Show slide ${index + 1}: ${slide.title}`}
                className={`gz-hero-dot${isActive ? " gz-hero-dot--active" : ""}`}
                onClick={() => setActiveSlideIndex(index)}
              />
            );
          })}
        </div>
      </section>

      {/* ====================================================================
          2-Column Scalloped Ticket Promo Strip
         ==================================================================== */}
      <section className="gz-promo-section" aria-label="GenZ offers">
        <div className="gz-promo-grid">
          {GENZ_PROMO_BANNERS.map((banner) => (
            <Link
              key={banner.id}
              to={banner.path}
              className={`gz-ticket-card gz-ticket-card--${banner.variant}`}
            >
              <span className="gz-ticket-notch gz-ticket-notch--left" aria-hidden="true" />
              <span className="gz-ticket-notch gz-ticket-notch--right" aria-hidden="true" />

              {banner.variant === "coupon" ? (
                <div className="gz-ticket-coupon-layout">
                  <div className="gz-ticket-copy">
                    <span className="gz-ticket-eyebrow">{banner.eyebrow}</span>
                    <span className="gz-ticket-title">{banner.title}</span>
                    <span className="gz-ticket-subtitle">{banner.subtitle}</span>
                  </div>
                  {banner.codeLabel ? (
                    <span className="gz-ticket-code-pill">{banner.codeLabel}</span>
                  ) : null}
                </div>
              ) : (
                <div className="gz-ticket-app-layout">
                  <span className="gz-ticket-app-wordmark">{banner.eyebrow}</span>
                  <div className="gz-ticket-app-meta">
                    <span className="gz-ticket-title">{banner.title}</span>
                    <span className="gz-ticket-subtitle">{banner.subtitle}</span>
                  </div>
                  {banner.ctaLabel ? (
                    <span className="gz-ticket-app-cta">{banner.ctaLabel}</span>
                  ) : null}
                </div>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* ====================================================================
          Biggest Deals on Top Drips (3x5 Grid)
         ==================================================================== */}
      <section
        className="gz-deals-section"
        aria-labelledby="gz-deals-heading"
      >
        <div className="gz-section-header">
          <h2 id="gz-deals-heading" className="gz-section-heading">
            BIGGEST DEALS ON TOP DRIPS
          </h2>
        </div>

        <div className="gz-deals-grid">
          {GENZ_DRIP_DEALS.map((deal) => (
            <Link key={deal.id} to={deal.path} className="gz-deal-card">
              <div
                className="gz-deal-media"
                style={{ backgroundColor: deal.placeholderBg }}
              >
                {deal.image ? (
                  <img
                    src={deal.image}
                    alt={deal.alt}
                    className="gz-deal-image"
                    loading="lazy"
                  />
                ) : (
                  <div
                    className="gz-deal-fallback"
                    style={{ color: deal.placeholderInk }}
                  >
                    <span className="gz-deal-fallback-hint">
                      {deal.categoryHint}
                    </span>
                    <span className="gz-deal-fallback-title">{deal.title}</span>
                  </div>
                )}
              </div>

              <div className="gz-deal-meta">
                <span className="gz-deal-title">{deal.title}</span>
                <span className="gz-deal-price">{deal.priceTag}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
};

export default GenZPage;