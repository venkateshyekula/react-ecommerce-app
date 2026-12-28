import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import "../styles/helpCenter.css";

type HelpTopicKey =
  | "orders"
  | "returns"
  | "payments"
  | "wallet"
  | "coupons"
  | "account"
  | "delivery";

interface HelpTopic {
  key: HelpTopicKey;
  title: string;
  description: string;
  iconClassName: string;
}

interface HelpQuestion {
  question: string;
  answer: string;
}

interface HelpQuestionWithTopic extends HelpQuestion {
  topicKey: HelpTopicKey;
  topicTitle: string;
}

const helpTopics: HelpTopic[] = [
  {
    key: "orders",
    title: "Orders",
    description: "Track, change or manage orders",
    iconClassName: "bi bi-box-seam"
  },
  {
    key: "returns",
    title: "Returns & Refunds",
    description: "Initiate returns, track refunds",
    iconClassName: "bi bi-arrow-return-left"
  },
  {
    key: "payments",
    title: "Payments",
    description: "Payment methods, failures & billing",
    iconClassName: "bi bi-credit-card"
  },
  {
    key: "wallet",
    title: "Wallet & Rewards",
    description: "ShopEase Wallet, rewards & cashbacks",
    iconClassName: "bi bi-wallet2"
  },
  {
    key: "coupons",
    title: "Coupons & Offers",
    description: "Apply coupons, offers & promotions",
    iconClassName: "bi bi-tag"
  },
  {
    key: "account",
    title: "Account & Profile",
    description: "Manage your account, details & security",
    iconClassName: "bi bi-person"
  },
  {
    key: "delivery",
    title: "Shipping & Delivery",
    description: "Delivery timelines, tracking & issues",
    iconClassName: "bi bi-truck"
  }
];

const helpQuestions: Record<HelpTopicKey, HelpQuestion[]> = {
  orders: [
    {
      question: "How do I track my order?",
      answer:
        "You can track your order from the Orders section in your account. Select the order and click Track Order to see the latest delivery status and tracking details."
    },
    {
      question: "Can I cancel an order?",
      answer:
        "Cancellation is available only for eligible orders. If the order has already moved into later fulfillment stages, cancellation may not be available."
    },
    {
      question: "Can I reorder previously purchased items?",
      answer:
        "Yes. Open Orders & Returns and use the Reorder action. Available products will be added back to your cart."
    }
  ],
  returns: [
    {
      question: "What is your return and refund policy?",
      answer:
        "Open Orders & Returns, find the eligible delivered order and start the return request from the order card. Refund status is updated as soon as pickup and verification complete."
    },
    {
      question: "Where can I see refund status?",
      answer:
        "Refund status is shown inside the order card and order success details where applicable."
    },
    {
      question: "How are wallet refunds handled?",
      answer:
        "If a refund is processed as wallet credit, it appears in My Wallet as a credit transaction."
    }
  ],
  payments: [
    {
      question: "Which payment methods are supported?",
      answer:
        "ShopEase supports configured checkout payment methods such as card, UPI, cash on delivery, wallet and reward-based adjustments."
    },
    {
      question: "Can wallet and rewards be used together?",
      answer:
        "Yes. Reward points are applied first as a discount. Wallet balance can then be used for the remaining payable amount."
    },
    {
      question: "Why is payment method not required sometimes?",
      answer:
        "If rewards and wallet fully cover the payable amount, no additional payment method is required."
    }
  ],
  wallet: [
    {
      question: "Where can I see wallet balance?",
      answer:
        "Open My Wallet to view wallet balance, credits, debits, expiry alerts and wallet ledger."
    },
    {
      question: "Where can I see reward points?",
      answer:
        "Open Rewards to view available points, earned points, redeemed points and expiry alerts."
    },
    {
      question: "Where can I see total savings?",
      answer:
        "Open My Savings to view coupon savings, reward savings, wallet credits and refund benefits."
    }
  ],
  coupons: [
    {
      question: "Where can I see used coupons?",
      answer:
        "Open Coupon History to view coupon redemptions, order references and total coupon savings."
    },
    {
      question: "Why is a coupon not applicable?",
      answer:
        "A coupon may be expired, inactive, below minimum cart value, user-specific, or already used up to its allowed limit."
    },
    {
      question: "Can coupon usage be tracked?",
      answer:
        "Yes. Coupon redemption history is stored when an order is placed using a valid coupon."
    }
  ],
  account: [
    {
      question: "Can I change my delivery address after placing an order?",
      answer:
        "Open Address Book to manage saved delivery addresses before placing an order. Once an order is packed or shipped, address edits may no longer be available."
    },
    {
      question: "How do I manage my profile?",
      answer:
        "Open My Profile to view account details, contact information and quick account actions."
    },
    {
      question: "How do I keep my account secure?",
      answer:
        "Keep your login credentials private and log out from shared devices after using your account."
    }
  ],
  delivery: [
    {
      question: "How is delivery promise calculated?",
      answer:
        "Delivery promise is based on pincode, delivery zone, warehouse, seller fulfillment mapping and delivery SLA rules."
    },
    {
      question: "Where can I see delivery timeline?",
      answer:
        "Open the order card to view fulfillment timeline, tracking steps and tracking events."
    },
    {
      question: "Why did my delivery timeline change?",
      answer:
        "Timeline can change when fulfillment status is updated by admin, seller fulfillment changes, or operational events are synced."
    }
  ]
};

const getFirstName = (fullName?: string): string => {
  const trimmed = fullName?.trim() ?? "";
  if (!trimmed) {
    return "";
  }
  return trimmed.split(/\s+/)[0] ?? "";
};

const HelpCenterPage = () => {
  const { isAuthenticated, currentUser } = useAuth();

  const [activeTopic, setActiveTopic] = useState<HelpTopicKey>("orders");
  const [searchText, setSearchText] = useState<string>("");
  const [openQuestionKey, setOpenQuestionKey] = useState<string>(
    "orders-How do I track my order?"
  );

  const firstName = isAuthenticated ? getFirstName(currentUser?.name) : "";
  const isSearching = searchText.trim().length > 0;

  const activeTopicDetails = helpTopics.find(
    (topic) => topic.key === activeTopic
  );

  const displayedQuestions = useMemo<HelpQuestionWithTopic[]>(() => {
    const query = searchText.trim().toLowerCase();

    if (!query) {
      return helpQuestions[activeTopic].map((item) => ({
        ...item,
        topicKey: activeTopic,
        topicTitle: activeTopicDetails?.title ?? ""
      }));
    }

    const matches: HelpQuestionWithTopic[] = [];

    for (const topic of helpTopics) {
      for (const item of helpQuestions[topic.key]) {
        const haystack =
          `${topic.title} ${topic.description} ${item.question} ${item.answer}`.toLowerCase();
        if (haystack.includes(query)) {
          matches.push({
            ...item,
            topicKey: topic.key,
            topicTitle: topic.title
          });
        }
      }
    }

    return matches;
  }, [activeTopic, activeTopicDetails, searchText]);

  const handleSelectTopic = (topicKey: HelpTopicKey): void => {
    setActiveTopic(topicKey);
    setSearchText("");
    const firstQuestion = helpQuestions[topicKey][0];
    setOpenQuestionKey(firstQuestion ? `${topicKey}-${firstQuestion.question}` : "");
  };

  const handleToggleQuestion = (itemKey: string): void => {
    setOpenQuestionKey((prev) => (prev === itemKey ? "" : itemKey));
  };

  return (
    <main className="hcp-page">
      <div className="hcp-shell">
        {/* Standalone Header */}
        <header className="hcp-header">
          <h1 className="hcp-title">Help Center</h1>
          <p className="hcp-subtitle">
            Find answers, guides and solutions to common questions.
          </p>
        </header>

        {/* Hero Greeting & Search Card */}
        <section className="hcp-card hcp-hero" aria-label="Search help articles">
          <div className="hcp-hero__top">
            <div className="hcp-hero__copy">
              <h2 className="hcp-hero__title">
                {firstName
                  ? `Hi ${firstName}, how can we help you today?`
                  : "How can we help you today?"}
              </h2>
              <p className="hcp-hero__desc">
                Search our help articles or browse topics to find quick answers.
              </p>
            </div>

            <div className="hcp-hero__art" aria-hidden="true">
              <svg
                className="hcp-hero__svg"
                viewBox="0 0 220 120"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M28 74C22 46 52 18 94 14C138 10 182 20 198 48C214 76 196 108 152 110C106 112 36 104 28 74Z"
                  fill="#E8F8F4"
                />
                <circle cx="176" cy="24" r="6" fill="#D4F2EA" />
                <circle cx="44" cy="96" r="5" fill="#D4F2EA" />
                <path
                  d="M36 28L52 44"
                  stroke="#FF3F6C"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M20 50L44 54"
                  stroke="#FF3F6C"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M26 74L48 66"
                  stroke="#FF3F6C"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M84 68V56C84 37.2223 99.2223 22 118 22C136.778 22 152 37.2223 152 56V68"
                  stroke="#03A685"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <rect x="74" y="56" width="16" height="30" rx="8" fill="#03A685" />
                <rect x="146" y="56" width="16" height="30" rx="8" fill="#03A685" />
                <path
                  d="M154 82C154 96 141 102 124 102H118"
                  stroke="#03A685"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <circle cx="115" cy="102" r="5.5" fill="#03A685" />
              </svg>
            </div>
          </div>

          <div className="hcp-search" role="search">
            <i className="bi bi-search hcp-search__icon" aria-hidden="true" />
            <input
              type="search"
              className="hcp-search__input"
              aria-label="Search for help articles, guides or topics"
              placeholder="Search for help articles, guides or topics"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
            {isSearching ? (
              <button
                type="button"
                className="hcp-search__clear"
                onClick={() => setSearchText("")}
                aria-label="Clear search"
              >
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </section>

        {/* Main 2-Column Content */}
        <div className="hcp-grid">
          {/* Left Card: Browse Topics */}
          <section
            className="hcp-card hcp-panel"
            aria-labelledby="browse-topics-heading"
          >
            <h2 id="browse-topics-heading" className="hcp-panel__title">
              Browse Topics
            </h2>

            <div className="hcp-topics" role="list">
              {helpTopics.map((topic) => {
                const isActive = !isSearching && activeTopic === topic.key;
                return (
                  <button
                    type="button"
                    key={topic.key}
                    className={`hcp-topic${isActive ? " is-active" : ""}`}
                    onClick={() => handleSelectTopic(topic.key)}
                    aria-pressed={isActive}
                  >
                    <span
                      className={`hcp-topic__icon hcp-topic__icon--${topic.key}`}
                      aria-hidden="true"
                    >
                      <i className={topic.iconClassName} />
                    </span>

                    <span className="hcp-topic__text">
                      <span className="hcp-topic__title">{topic.title}</span>
                      <span className="hcp-topic__desc">
                        {topic.description}
                      </span>
                    </span>

                    <i
                      className="bi bi-chevron-right hcp-topic__chevron"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </section>

          {/* Right Card: Frequently Asked Questions + Still need help */}
          <section
            className="hcp-card hcp-panel"
            aria-labelledby="faq-heading"
          >
            <h2 id="faq-heading" className="hcp-panel__title">
              Frequently Asked Questions
            </h2>

            {isSearching ? (
              <p className="hcp-panel__meta">
                Showing {displayedQuestions.length} matching{" "}
                {displayedQuestions.length === 1 ? "article" : "articles"} for
                &ldquo;{searchText.trim()}&rdquo;
              </p>
            ) : activeTopicDetails ? (
              <p className="hcp-panel__meta">{activeTopicDetails.title}</p>
            ) : null}

            {displayedQuestions.length === 0 ? (
              <div className="hcp-empty">
                <i
                  className="bi bi-search hcp-empty__icon"
                  aria-hidden="true"
                />
                <h3 className="hcp-empty__title">No help articles found</h3>
                <p className="hcp-empty__desc">
                  Try another keyword or browse a topic on the left.
                </p>
                <button
                  type="button"
                  className="hcp-empty__btn"
                  onClick={() => setSearchText("")}
                >
                  Reset Search
                </button>
              </div>
            ) : (
              <div className="hcp-faq-list">
                {displayedQuestions.map((item) => {
                  const itemKey = `${item.topicKey}-${item.question}`;
                  const isOpen = openQuestionKey === itemKey;
                  const panelId = `hcp-faq-panel-${itemKey
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")}`;

                  return (
                    <div
                      className={`hcp-faq-item${isOpen ? " is-open" : ""}`}
                      key={itemKey}
                    >
                      <h3 className="hcp-faq-heading">
                        <button
                          type="button"
                          className="hcp-faq-trigger"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => handleToggleQuestion(itemKey)}
                        >
                          <span className="hcp-faq-qwrap">
                            {isSearching ? (
                              <span className="hcp-faq-topic-pill">
                                {item.topicTitle}
                              </span>
                            ) : null}
                            <span>{item.question}</span>
                          </span>

                          <i
                            className={`bi ${
                              isOpen ? "bi-chevron-up" : "bi-chevron-down"
                            } hcp-faq-chevron`}
                            aria-hidden="true"
                          />
                        </button>
                      </h3>

                      {isOpen ? (
                        <div
                          id={panelId}
                          className="hcp-faq-body"
                          role="region"
                        >
                          {item.answer}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Soft Pink Still Need Help Card */}
            <div className="hcp-help-card">
              <div className="hcp-help-card__head">
                <i
                  className="bi bi-headset hcp-help-card__icon"
                  aria-hidden="true"
                />
                <h3 className="hcp-help-card__title">Still need help?</h3>
              </div>

              <p className="hcp-help-card__desc">
                Can&apos;t find what you&apos;re looking for? Our support team
                is here to help.
              </p>

              <Link to="/contact-support" className="hcp-cta-btn">
                Contact Support
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default HelpCenterPage;