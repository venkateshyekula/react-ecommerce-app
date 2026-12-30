import { Link } from "react-router-dom";
import EmptyState from "../components/common/EmptyState";
import "./secondaryPagesFlat.css";

const HomeIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
  </svg>
);

const NotFoundPage = () => {
  return (
    <main className="not-found-page">
      <div className="not-found-inner">
        <EmptyState
          title="404 - Page Not Found"
          message="The page you are looking for might have been removed, had its name changed, or is temporarily unavailable."
          action={
            <div className="not-found-actions">
              <Link to="/home" className="flat-page-btn flat-page-btn-primary">
                <HomeIcon />
                <span>Go Home</span>
              </Link>

              <Link
                to="/products"
                className="flat-page-btn flat-page-btn-outline"
              >
                Browse Products
              </Link>
            </div>
          }
        />
      </div>
    </main>
  );
};

export default NotFoundPage;