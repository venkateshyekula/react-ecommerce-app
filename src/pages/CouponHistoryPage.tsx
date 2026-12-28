import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import { useAuth } from "../context/useAuth";
import { couponRedemptionService } from "../services/couponRedemptionService";
import type { CouponRedemption } from "../types/couponRedemption";
import { formatCurrency } from "../utils/currencyFormatter";
import "../styles/accountBenefits.css";

const CouponHistoryPage = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [redemptions, setRedemptions] = useState<CouponRedemption[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    const loadCouponHistory = async (): Promise<void> => {
      if (!currentUser) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        setIsLoading(true);
        setErrorMessage("");

        const data = await couponRedemptionService.getRedemptionsByUserId(
          currentUser.id
        );

        setRedemptions(
          data.sort(
            (first, second) =>
              new Date(second.redeemedAt).getTime() -
              new Date(first.redeemedAt).getTime()
          )
        );
      } catch {
        setErrorMessage(
          "Unable to load coupon history. Please make sure JSON Server is running."
        );
      } finally {
        setIsLoading(false);
      }
    };

    void loadCouponHistory();
  }, [currentUser, navigate]);

  const totalSavings = useMemo(() => {
    return redemptions.reduce(
      (sum, redemption) => sum + redemption.discountAmount,
      0
    );
  }, [redemptions]);

  if (isLoading) {
    return (
      <main className="myn-page">
        <div className="myn-container">
          <Loader message="Loading coupon history..." />
        </div>
      </main>
    );
  }

  if (!currentUser) {
    return null;
  }

  return (
    <main className="myn-page">
      <div className="myn-container">
        <header className="myn-page-header">
          <div>
            <h1 className="myn-page-title">Coupon History</h1>
            <p className="myn-page-subtitle">
              Track coupons used during checkout and your total coupon savings.
            </p>
          </div>

          <div className="myn-header-actions">
            <Link to="/products" className="myn-btn-outline">
              <i className="bi bi-bag" aria-hidden="true" />
              Shop More
            </Link>
          </div>
        </header>

        {errorMessage ? (
          <div className="myn-alert-error" role="alert">
            {errorMessage}
          </div>
        ) : null}

        <div className="myn-summary-hero">
          <div className="myn-summary-hero-top">
            <div>
              <p className="myn-summary-hero-label">Total Coupon Savings</p>
              <h2 className="myn-summary-hero-amount">
                {formatCurrency(totalSavings)}
              </h2>
            </div>

            <div className="myn-summary-hero-icon" aria-hidden="true">
              <i className="bi bi-ticket-perforated" />
            </div>
          </div>
        </div>

        <section className="myn-panel">
          <div className="myn-panel-header">
            <h2 className="myn-panel-title">Used Coupons</h2>
            <p className="myn-panel-subtitle">
              Coupon redemption activity from your orders.
            </p>
          </div>

          {redemptions.length === 0 ? (
            <EmptyState
              title="No coupon history"
              message="Coupons used during checkout will appear here."
              iconClassName="bi bi-ticket-perforated"
            />
          ) : (
            <div className="myn-ledger-list">
              {redemptions.map((redemption) => (
                <div className="myn-ledger-row" key={redemption.id}>
                  <div className="myn-ledger-left">
                    <span className="myn-ledger-icon is-coupon">
                      <i className="bi bi-ticket-perforated" />
                    </span>

                    <div>
                      <span className="myn-coupon-tag">
                        {redemption.couponCode}
                      </span>
                      <p className="myn-ledger-meta">
                        Order: {redemption.orderId}
                      </p>
                      <p className="myn-ledger-meta">
                        Redeemed on{" "}
                        {new Date(redemption.redeemedAt).toLocaleString(
                          "en-IN"
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="myn-ledger-right">
                    <span className="myn-pill is-success">Saved</span>
                    <p className="myn-ledger-amount is-positive">
                      {formatCurrency(redemption.discountAmount)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default CouponHistoryPage;