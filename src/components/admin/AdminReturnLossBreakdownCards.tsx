import type { ReturnLossBreakdownItem } from "../../types/returnLossDashboard";

type AdminReturnLossBreakdownCardsProps = {
  breakdown: ReturnLossBreakdownItem[];
};

const AdminReturnLossBreakdownCards = ({
  breakdown,
}: AdminReturnLossBreakdownCardsProps) => {
  if (!breakdown || breakdown.length === 0) {
    return null;
  }

  return (
    <div className="myn-admin-panel" style={{ marginBottom: 16 }}>
      <div className="myn-admin-panel-head">
        <h3 className="myn-admin-panel-title">Return Loss Breakdown</h3>
      </div>

      <div style={{ padding: 16 }}>
        <div className="myn-admin-status-3-grid">
          {breakdown.map((item, index) => (
            <div
              className="myn-admin-risk-card"
              key={item.label ?? index}
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div className="myn-admin-cell-sub">{item.label}</div>
                <div
                  className="myn-admin-risk-value"
                  style={{ marginTop: 4 }}
                >
                  {item.formattedValue}
                </div>
              </div>

              {item.description ? (
                <p
                  className="myn-admin-risk-sub"
                  style={{ marginTop: 8, marginBottom: 0 }}
                >
                  {item.description}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminReturnLossBreakdownCards;