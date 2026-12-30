import { Link } from "react-router-dom";
import { useComparison } from "../../context/useComparison";
import "./ComparisonBar.css";

const ComparisonBar = () => {
  const { compareItems, compareCount, removeFromCompare, clearCompare } =
    useComparison();

  if (compareCount === 0) {
    return null;
  }

  const canCompare = compareCount >= 2;

  return (
    <div className="myn-cmpbar-wrap" role="region" aria-label="Product comparison tray">
      <div className="myn-cmpbar">
        <div className="myn-cmpbar-left">
          <div className="myn-cmpbar-heading">
            <span className="myn-cmpbar-title">Compare</span>
            <span className="myn-cmpbar-count">{compareCount} / 4 selected</span>
          </div>

          <div className="myn-cmpbar-list">
            {compareItems.map((product) => (
              <div className="myn-cmpbar-chip" key={product.id}>
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="myn-cmpbar-thumb"
                    loading="lazy"
                  />
                ) : (
                  <span className="myn-cmpbar-thumb-fallback" aria-hidden="true">
                    <i className="bi bi-image" />
                  </span>
                )}

                <span className="myn-cmpbar-name" title={product.name}>
                  {product.name}
                </span>

                <button
                  type="button"
                  className="myn-cmpbar-remove"
                  onClick={() => removeFromCompare(product.id)}
                  aria-label={`Remove ${product.name} from comparison`}
                >
                  <i className="bi bi-x-lg" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="myn-cmpbar-actions">
          <Link
            to="/compare"
            aria-disabled={!canCompare}
            onClick={(e) => {
              if (!canCompare) {
                e.preventDefault();
              }
            }}
            className={`myn-cmpbar-btn myn-cmpbar-btn-primary${
              !canCompare ? " is-disabled" : ""
            }`}
          >
            Compare Now
          </Link>

          <button
            type="button"
            className="myn-cmpbar-btn myn-cmpbar-btn-outline"
            onClick={clearCompare}
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
};

export default ComparisonBar;