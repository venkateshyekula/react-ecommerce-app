import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { faqSections } from "../data/faqData";
import "./secondaryPagesFlat.css";

const SearchIcon = ({
  size = 15,
  className = "",
}: {
  size?: number;
  className?: string;
}) => (
  <svg
    className={className}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const ChevronDownIcon = ({ className = "" }: { className?: string }) => (
  <svg
    className={className}
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const FaqPage = () => {
  const [activeSectionId, setActiveSectionId] = useState<string>(
    faqSections[0]?.id ?? "topQueries",
  );
  const [searchText, setSearchText] = useState<string>("");
  const [openQuestionKeys, setOpenQuestionKeys] = useState<
    Record<string, boolean>
  >({});

  const filteredSections = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();

    if (!normalizedSearch) {
      return faqSections;
    }

    return faqSections
      .map((section) => ({
        ...section,
        questions: section.questions.filter((item) =>
          `${item.question} ${item.answer ?? ""}`
            .toLowerCase()
            .includes(normalizedSearch),
        ),
      }))
      .filter(
        (section) =>
          section.title.toLowerCase().includes(normalizedSearch) ||
          section.description?.toLowerCase().includes(normalizedSearch) ||
          section.questions.length > 0,
      );
  }, [searchText]);

  useEffect(() => {
    if (filteredSections.length === 0) {
      return;
    }

    const hasActiveSection = filteredSections.some(
      (section) => section.id === activeSectionId,
    );

    if (!hasActiveSection) {
      setActiveSectionId(filteredSections[0].id);
    }
  }, [filteredSections, activeSectionId]);

  useEffect(() => {
    const sectionElements = filteredSections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => Boolean(element));

    if (sectionElements.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (first, second) =>
              first.boundingClientRect.top - second.boundingClientRect.top,
          );

        const activeEntry = visibleEntries[0];

        if (activeEntry?.target.id) {
          setActiveSectionId(activeEntry.target.id);
        }
      },
      {
        root: null,
        rootMargin: "-145px 0px -55% 0px",
        threshold: 0.1,
      },
    );

    sectionElements.forEach((element) => observer.observe(element));

    return () => {
      sectionElements.forEach((element) => observer.unobserve(element));
    };
  }, [filteredSections]);

  const handleSectionClick = (sectionId: string): void => {
    const sectionElement = document.getElementById(sectionId);

    if (!sectionElement) {
      return;
    }

    setActiveSectionId(sectionId);

    sectionElement.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const toggleQuestion = (key: string): void => {
    setOpenQuestionKeys((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <main className="faq-page">
      <section className="faq-page-header">
        <div className="faq-container">
          <div className="faq-header-top">
            <div>
              <h1 className="faq-title">Frequently Asked Questions</h1>
              <p className="faq-subtitle">
                Find answers about orders, payments, returns, refunds, wallet,
                rewards, coupons and account settings.
              </p>
            </div>

            <div className="faq-contact-box">
              <p>Still need help?</p>
              <Link
                to="/contact-support"
                className="flat-page-btn flat-page-btn-outline flat-page-btn-sm"
              >
                Contact us
              </Link>
            </div>
          </div>

          <div className="faq-search-wrapper">
            <SearchIcon size={15} className="faq-search-icon" />
            <input
              type="search"
              className="faq-search-input"
              placeholder="Search FAQs..."
              aria-label="Search FAQs"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="faq-body">
        <div className="faq-container">
          {filteredSections.length === 0 ? (
            <div className="faq-empty-state">
              <SearchIcon size={32} />
              <h5>No FAQs found</h5>
              <p>Try another keyword or clear your search.</p>
              <button
                type="button"
                className="flat-page-btn flat-page-btn-outline"
                onClick={() => setSearchText("")}
              >
                Clear Search
              </button>
            </div>
          ) : (
            <div className="faq-vertical-layout">
              <aside className="faq-vertical-sidebar">
                <div className="faq-vertical-sidebar-card">
                  <div className="faq-sidebar-header">
                    <h6>FAQ Categories</h6>
                    <p>Select a category or scroll the page.</p>
                  </div>

                  <ul className="faq-vertical-tabs">
                    {filteredSections.map((section) => (
                      <li key={section.id}>
                        <button
                          type="button"
                          className={`faq-vertical-tab ${
                            activeSectionId === section.id ? "active" : ""
                          }`}
                          onClick={() => handleSectionClick(section.id)}
                        >
                          <span className="faq-vertical-tab-marker" />
                          <span>{section.title}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>

              <section className="faq-vertical-content">
                {filteredSections.map((section) => (
                  <section
                    id={section.id}
                    className="faq-flow-section"
                    key={section.id}
                  >
                    <div className="faq-flow-section-header">
                      <div>
                        <h2>{section.title}</h2>
                        {section.description ? (
                          <p>{section.description}</p>
                        ) : null}
                      </div>

                      {section.quickLinks?.length ? (
                        <div className="faq-flow-section-actions">
                          {section.quickLinks.map((link) => (
                            <Link
                              to={link.path}
                              className="flat-page-btn flat-page-btn-outline flat-page-btn-sm"
                              key={`${section.id}-${link.label}`}
                            >
                              {link.label}
                            </Link>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    <div className="faq-flow-section-body">
                      {section.questions.length === 0 ? (
                        <div className="faq-no-matches">
                          No matching questions found in this category.
                        </div>
                      ) : (
                        <div className="faq-query-list">
                          {section.questions.map((item, index) => {
                            const questionKey = `faq-${section.id}-${index}`;
                            const isOpen = Boolean(
                              openQuestionKeys[questionKey],
                            );

                            return (
                              <div className="faq-query" key={item.question}>
                                <button
                                  className={`faq-question ${
                                    isOpen ? "is-open" : ""
                                  }`}
                                  type="button"
                                  aria-expanded={isOpen}
                                  aria-controls={questionKey}
                                  onClick={() => toggleQuestion(questionKey)}
                                >
                                  <span>{item.question}</span>
                                  <ChevronDownIcon className="faq-question-chevron" />
                                </button>

                                {isOpen ? (
                                  <div id={questionKey} className="faq-answer">
                                    {item.answer ??
                                      "More details will be added soon."}
                                  </div>
                                ) : null}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </section>
                ))}
              </section>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default FaqPage;