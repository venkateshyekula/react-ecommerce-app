import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AccountLayout from "../components/layout/AccountLayout";
import { useAuth } from "../context/useAuth";
import { useCustomToast } from "../context/useCustomToast";

type KnowMoreTopic = "BENEFITS" | "ORDERS";

interface KnowMoreContent {
  title: string;
  summary: string;
  body: string;
}

const KNOW_MORE_CONTENT: Record<KnowMoreTopic, KnowMoreContent> = {
  BENEFITS: {
    title: "You'll lose your benefits",
    summary:
      "Your order history, saved details, ShopEase Credit, ShopEase Cash, and all other coupons and benefits,",
    body: "Any account related benefits will be forfeited once the account is deleted and will no longer be available to you. You cannot recover the same. However, you can always create a new account. By deleting your account, you acknowledge you have read our",
  },
  ORDERS: {
    title: "Your order history will get deleted",
    summary:
      "Any pending orders, exchanges, returns or refunds will no longer be accessible via your account,",
    body: "We recommend completing all active deliveries, returns, or refund requests before deactivating your account. You will no longer be able to track or download invoices for past orders. By deleting your account, you acknowledge you have read our",
  },
};

const DeleteAccountPage = () => {
  const { currentUser, deleteAccount } = useAuth();
  const { showToast } = useCustomToast();
  const navigate = useNavigate();

  const [agreed, setAgreed] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [knowMoreTopic, setKnowMoreTopic] = useState<KnowMoreTopic | null>(
    null,
  );

  useEffect(() => {
    if (!knowMoreTopic) return;

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setKnowMoreTopic(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [knowMoreTopic]);

  if (!currentUser) {
    return null;
  }

  const firstName =
    currentUser.name.trim().split(/\s+/)[0] || currentUser.name;
  const activeDialog = knowMoreTopic ? KNOW_MORE_CONTENT[knowMoreTopic] : null;

  const handleDeactivate = async (): Promise<void> => {
    if (!agreed) {
      return;
    }

    try {
      setIsDeleting(true);
      await deleteAccount();
      showToast(
        "Account deactivated",
        "Your account has been deactivated and you have been logged out.",
        "info",
      );
      navigate("/login", { replace: true });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to deactivate account. Please try again.";
      showToast("Action failed", message, "danger");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AccountLayout>
      <div className="page-profile">
        <div className="deleteAccount-card">
          <div className="deleteAccount-infoLabel">Delete Account</div>

          <div className="deleteAccount-greetingSection">
            <div className="deleteAccount-greetingText">
              <div className="deleteAccount-userName">
                {firstName},
                <br />
                <span className="deleteAccount-goodbye">Is this goodbye?</span>
              </div>
              <div className="deleteAccount-reconsider">
                Are you sure you don&apos;t want to reconsider?
              </div>
            </div>

            <div className="deleteAccount-reconsiderArt" aria-hidden="true">
              <i className="bi bi-heartbreak" />
            </div>
          </div>

          <div className="deleteAccount-benefitsCard">
            <div className="deleteAccount-sadHeading">
              We will be sad to see you go!
            </div>

            <div className="deleteAccount-separator" />

            <div className="deleteAccount-benefitMain">
              <div className="deleteAccount-mainArt" aria-hidden="true">
                <div className="deleteAccount-artCircle">
                  <i className="bi bi-bag-heart" />
                </div>
              </div>
              <div>
                <div className="deleteAccount-benefitTitle">
                  You&apos;ll lose your benefits
                </div>
                <div className="deleteAccount-benefitDesc">
                  Your order history, saved details, ShopEase Credit, ShopEase
                  Cash, and all other coupons and benefits,{" "}
                  <button
                    type="button"
                    className="deleteAccount-knowMoreBtn"
                    onClick={() => setKnowMoreTopic("BENEFITS")}
                  >
                    Know more.
                  </button>
                </div>
              </div>
            </div>

            <div className="deleteAccount-separator" />

            <div className="deleteAccount-benefitsRow">
              <div className="deleteAccount-benefitHalf">
                <div
                  className="deleteAccount-artCircle deleteAccount-artCircle-sm deleteAccount-artCircle-amber"
                  aria-hidden="true"
                >
                  <i className="bi bi-box-seam" />
                </div>
                <div className="deleteAccount-benefitTitle">
                  Your order history will get deleted
                </div>
                <div className="deleteAccount-benefitDesc">
                  Any pending orders, exchanges, returns or refunds will no
                  longer be accessible via your account,{" "}
                  <button
                    type="button"
                    className="deleteAccount-knowMoreBtn"
                    onClick={() => setKnowMoreTopic("ORDERS")}
                  >
                    Know more.
                  </button>
                </div>
              </div>

              <div className="deleteAccount-verticalSeparator" />

              <div className="deleteAccount-benefitHalf">
                <div
                  className="deleteAccount-artCircle deleteAccount-artCircle-sm deleteAccount-artCircle-blue"
                  aria-hidden="true"
                >
                  <i className="bi bi-stars" />
                </div>
                <div className="deleteAccount-benefitTitle">
                  Welcome offers won&apos;t repeat
                </div>
                <div className="deleteAccount-benefitDesc">
                  New user perks are reserved for your first sign-up and cannot
                  be claimed again by recreating an account with the same email
                  or phone number.
                </div>
              </div>
            </div>
          </div>

          <div className="deleteAccount-footer">
            <div className="deleteAccount-termsRow">
              <label
                htmlFor="delete-account-terms"
                className="deleteAccount-termsLabel"
              >
                <input
                  id="delete-account-terms"
                  type="checkbox"
                  checked={agreed}
                  onChange={(event) => setAgreed(event.target.checked)}
                />
                <span>
                  I agree to all the{" "}
                  <Link
                    to="/terms-and-conditions"
                    className="deleteAccount-knowMore"
                  >
                    terms and conditions
                  </Link>
                  *
                </span>
              </label>
            </div>

            <div className="deleteAccount-btnRow">
              <button
                type="button"
                className="deleteAccount-deleteAnywayBtn"
                disabled={!agreed || isDeleting}
                onClick={() => void handleDeactivate()}
              >
                {isDeleting ? "DEACTIVATING..." : "DELETE ANYWAY"}
              </button>

              <Link to="/profile" className="deleteAccount-keepAccountBtn">
                KEEP ACCOUNT
              </Link>
            </div>
          </div>
        </div>
      </div>

      {activeDialog ? (
        <div
          className="knowMore-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="know-more-title"
          onClick={() => setKnowMoreTopic(null)}
        >
          <div
            className="knowMore-dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="knowMore-header">
              <h2 id="know-more-title" className="knowMore-title">
                {activeDialog.title}
              </h2>
              <button
                type="button"
                className="knowMore-close"
                onClick={() => setKnowMoreTopic(null)}
                aria-label="Close dialog"
              >
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            </div>

            <p className="knowMore-summary">{activeDialog.summary}</p>

            <p className="knowMore-body">
              {activeDialog.body}{" "}
              <Link to="/privacy-policy" className="deleteAccount-knowMore">
                Privacy Policy
              </Link>
            </p>

            <button
              type="button"
              className="knowMore-okBtn"
              onClick={() => setKnowMoreTopic(null)}
            >
              OK
            </button>
          </div>
        </div>
      ) : null}
    </AccountLayout>
  );
};

export default DeleteAccountPage;