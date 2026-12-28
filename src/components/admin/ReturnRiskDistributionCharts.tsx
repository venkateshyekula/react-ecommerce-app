import { returnAnalyticsService } from "../../services/returnAnalyticsRiskService";
import type { ReturnReasonTrendRow } from "../../types/returnAnalyticsRisk";

type ReturnAnalyticsChartsProps = {
  reasonTrends: ReturnReasonTrendRow[];
};

const ReturnAnalyticsCharts = ({
  reasonTrends
}: ReturnAnalyticsChartsProps) => {
  const topReasons = reasonTrends.slice(0, 6);
  const maxCount = Math.max(...topReasons.map((reason) => reason.count), 1);

  return (
    <section className="myn-admin-panel">
      <div className="myn-admin-panel-head">
        <div>
          <h2 className="myn-admin-panel-title">Return Reason Trend</h2>
          <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
            Top return reasons by number of return requests and associated
            refund value.
          </p>
        </div>
      </div>

      {topReasons.length === 0 ? (
        <div className="myn-admin-empty-box">
          No return reason trend data available.
        </div>
      ) : (
        <div className="myn-admin-bar-list">
          {topReasons.map((reason) => {
            const percentage = Math.round((reason.count / maxCount) * 100);
            const widthPercent = Math.max(percentage, 8);

            return (
              <div key={reason.reason}>
                <div className="myn-admin-bar-head">
                  <span className="myn-admin-bar-label" title={reason.reason}>
                    {reason.reason}
                  </span>
                  <span className="myn-admin-bar-meta">
                    <strong>{reason.count}</strong> returns ·{" "}
                    {returnAnalyticsService.formatCurrency(reason.refundValue)}
                  </span>
                </div>

                <div
                  className="myn-admin-bar-track"
                  role="progressbar"
                  aria-label={reason.reason}
                  aria-valuenow={reason.count}
                  aria-valuemin={0}
                  aria-valuemax={maxCount}
                >
                  <div
                    className="myn-admin-bar-fill is-charcoal"
                    style={{ width: `${widthPercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default ReturnAnalyticsCharts;