import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  MEN_BIGGEST_BRAND_DEALS,
  MEN_CATEGORIES_TO_BAG,
  MEN_EXPLORE_TOP_BRANDS,
  MEN_HERO_SLIDES,
  MEN_LUXE_BRANDS,
  MEN_TRENDING_ACCESSORIES,
  MEN_TRENDING_FOOTWEAR,
  MEN_TRENDING_INDIAN_WEAR,
  MEN_TRENDING_SPORTS_WEAR,
  type MenEditorialCard,
} from "../data/menPageData";

import "./MenPage.css";

const HERO_AUTOPLAY_MS = 4500;

interface EditorialSectionProps {
  title: string;
  items: MenEditorialCard[];
}

const EditorialSection = ({ title, items }: EditorialSectionProps) => (
  <section className="myn-men-section">
    <h2 className="myn-men-section-title">{title}</h2>
    <div className="myn-men-editorial-grid">
      {items.map((item) => (
        <Link key={item.id} to={item.to} className="myn-men-editorial-card">
          <div className="myn-men-editorial-media">
            <img src={item.image} alt={item.title} loading="lazy" />
            {item.badge ? (
              <span className="myn-men-badge">{item.badge}</span>
            ) : null}
          </div>
          <div className="myn-men-editorial-body">
            <h3>{item.title}</h3>
            <p>{item.subtitle}</p>
            <span className="myn-men-explore-link">+ Explore</span>
          </div>
        </Link>
      ))}
    </div>
  </section>
);

const MenPage = () => {
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const slideCount = MEN_HERO_SLIDES.length;

  useEffect(() => {
    if (isPaused || slideCount <= 1) {
      return;
    }

    const timerId = window.setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % slideCount);
    }, HERO_AUTOPLAY_MS);

    return () => window.clearInterval(timerId);
  }, [isPaused, slideCount]);

  const handlePrev = (): void => {
    setActiveSlideIndex((prev) => (prev - 1 + slideCount) % slideCount);
  };

  const handleNext = (): void => {
    setActiveSlideIndex((prev) => (prev + 1) % slideCount);
  };

  const activeSlide = MEN_HERO_SLIDES[activeSlideIndex];

  return (
    <main className="myn-men-page">
      {/* Hero Carousel */}
      <section
        className="myn-men-hero"
        aria-label="Featured Men collections"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="myn-men-hero-slide">
          <img
            src={activeSlide.image}
            alt={activeSlide.imageAlt}
            className="myn-men-hero-img"
          />
          <div className="myn-men-hero-overlay">
            <span className="myn-men-hero-eyebrow">{activeSlide.eyebrow}</span>
            <h1 className="myn-men-hero-title">{activeSlide.title}</h1>
            <p className="myn-men-hero-subtitle">{activeSlide.subtitle}</p>
            <Link to={activeSlide.to} className="myn-men-hero-cta">
              {activeSlide.ctaLabel}
            </Link>
          </div>
        </div>

        <button
          type="button"
          className="myn-men-hero-nav is-prev"
          aria-label="Previous slide"
          onClick={handlePrev}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M11 4L6 9l5 5" />
          </svg>
        </button>

        <button
          type="button"
          className="myn-men-hero-nav is-next"
          aria-label="Next slide"
          onClick={handleNext}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M7 4l5 5-5 5" />
          </svg>
        </button>

        <div className="myn-men-hero-dots" role="tablist" aria-label="Slides">
          {MEN_HERO_SLIDES.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={index === activeSlideIndex}
              aria-label={`Go to slide ${index + 1}`}
              className={`myn-men-hero-dot ${
                index === activeSlideIndex ? "is-active" : ""
              }`}
              onClick={() => setActiveSlideIndex(index)}
            />
          ))}
        </div>
      </section>

      {/* Bank / Store Offer Strip */}
      <section className="myn-men-offer-strip">
        <span className="myn-men-offer-tag">Limited Offer</span>
        <p className="myn-men-offer-text">
          Extra 10% instant discount on select men's essentials with ShopEase
          partner cards.
        </p>
        <Link to="/products?gender=men" className="myn-men-offer-link">
          Shop All Men
        </Link>
      </section>

      {/* Biggest Deals On Top Brands */}
      <section className="myn-men-section">
        <h2 className="myn-men-section-title">Biggest Deals On Top Brands</h2>
        <div className="myn-men-brand-grid is-4-col">
          {MEN_BIGGEST_BRAND_DEALS.map((deal) => (
            <Link key={deal.id} to={deal.to} className="myn-men-brand-card">
              <div
                className="myn-men-brand-media"
                style={{ backgroundColor: deal.tone }}
              >
                <img src={deal.image} alt={deal.brand} loading="lazy" />
              </div>
              <div className="myn-men-brand-body">
                <strong className="myn-men-brand-name">{deal.brand}</strong>
                <span className="myn-men-brand-offer">{deal.offerText}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Categories To Bag */}
      <section className="myn-men-section">
        <h2 className="myn-men-section-title">Categories To Bag</h2>
        <div className="myn-men-cat-grid">
          {MEN_CATEGORIES_TO_BAG.map((cat) => (
            <Link key={cat.id} to={cat.to} className="myn-men-cat-card">
              <div
                className="myn-men-cat-circle"
                style={{ backgroundColor: cat.tone }}
              >
                <img src={cat.image} alt={cat.label} loading="lazy" />
              </div>
              <span className="myn-men-cat-label">{cat.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Explore Top Brands */}
      <section className="myn-men-section">
        <h2 className="myn-men-section-title">Explore Top Brands</h2>
        <div className="myn-men-brand-grid is-5-col">
          {MEN_EXPLORE_TOP_BRANDS.map((deal) => (
            <Link key={deal.id} to={deal.to} className="myn-men-brand-card">
              <div
                className="myn-men-brand-media"
                style={{ backgroundColor: deal.tone }}
              >
                <img src={deal.image} alt={deal.brand} loading="lazy" />
              </div>
              <div className="myn-men-brand-body">
                <strong className="myn-men-brand-name">{deal.brand}</strong>
                <span className="myn-men-brand-offer">{deal.offerText}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ShopEase Luxe */}
      <section className="myn-men-section">
        <h2 className="myn-men-section-title">ShopEase Luxe</h2>
        <div className="myn-men-luxe-grid">
          {MEN_LUXE_BRANDS.map((item) => (
            <Link key={item.id} to={item.to} className="myn-men-luxe-card">
              <img src={item.image} alt={item.brand} loading="lazy" />
              <div className="myn-men-luxe-overlay">
                <span className="myn-men-luxe-kicker">ShopEase Luxe</span>
                <strong className="myn-men-luxe-brand">{item.brand}</strong>
                <span className="myn-men-luxe-tagline">{item.tagline}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Editorial Sections */}
      <EditorialSection
        title="Trending In Indian Wear"
        items={MEN_TRENDING_INDIAN_WEAR}
      />
      <EditorialSection
        title="Trending In Sports Wear"
        items={MEN_TRENDING_SPORTS_WEAR}
      />
      <EditorialSection
        title="Trending In Footwear"
        items={MEN_TRENDING_FOOTWEAR}
      />
      <EditorialSection
        title="Trending In Accessories"
        items={MEN_TRENDING_ACCESSORIES}
      />
    </main>
  );
};

export default MenPage;