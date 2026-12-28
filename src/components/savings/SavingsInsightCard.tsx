import { formatCurrency } from "../../utils/currencyFormatter";
import "../../styles/accountBenefits.css";

interface SavingsInsightCardProps {
  title: string;
  value: number;
  iconClassName: string;
  variant?: "primary" | "success" | "warning" | "info" | "danger";
  description?: string;
  isCurrency?: boolean;
}

const SavingsInsightCard = ({
  title,
  value,
  iconClassName,
  variant = "primary",
  description,
  isCurrency = true,
}: SavingsInsightCardProps) => {
  return (
    <div className="myn-insight-card">
      <div>
        <p className="myn-insight-title">{title}</p>

        <h4 className={`myn-insight-value is-${variant}`}>
          {isCurrency ? formatCurrency(value) : value}
        </h4>

        {description ? (
          <p className="myn-insight-desc">{description}</p>
        ) : null}
      </div>

      <span className={`myn-insight-icon is-${variant}`} aria-hidden="true">
        <i className={iconClassName} />
      </span>
    </div>
  );
};

export default SavingsInsightCard;