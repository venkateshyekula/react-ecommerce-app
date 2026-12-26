import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { useToast } from "../context/useToast";
import type { LoginPayload } from "../types/auth";
import { validateLoginForm, type ValidationErrors } from "../utils/validation";
import "../styles/auth.css";

type LoginErrorKey = "email" | "password";

interface RouteLocationState {
  from?: {
    pathname?: string;
    search?: string;
    hash?: string;
  };
}

interface DemoAccount {
  id: string;
  role: string;
  email: string;
  password: string;
  icon: string;
  iconVariant: "customer" | "admin" | "seller" | "support";
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: "customer",
    role: "Customer",
    email: "test@example.com",
    password: "password123",
    icon: "bi-person",
    iconVariant: "customer",
  },
  {
    id: "admin",
    role: "Admin",
    email: "admin@shopease.com",
    password: "Admin123",
    icon: "bi-speedometer2",
    iconVariant: "admin",
  },
  {
    id: "seller",
    role: "Seller",
    email: "seller@samsung.com",
    password: "Seller123",
    icon: "bi-shop",
    iconVariant: "seller",
  },
  {
    id: "support",
    role: "Support",
    email: "support@shopease.com",
    password: "Support123",
    icon: "bi-headset",
    iconVariant: "support",
  },
];

const initialLoginValues: LoginPayload = {
  email: "",
  password: "",
};

const getSafeRedirectPath = (
  from?: RouteLocationState["from"],
): string => {
  const { pathname, search = "", hash = "" } = from ?? {};

  if (
    !pathname ||
    !pathname.startsWith("/") ||
    pathname.startsWith("//") ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/products"
  ) {
    return "/home";
  }

  return `${pathname}${search}${hash}`;
};

const LoginPage = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [values, setValues] = useState<LoginPayload>(initialLoginValues);
  const [errors, setErrors] = useState<ValidationErrors<LoginErrorKey>>({});
  const [serverError, setServerError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const locationState = location.state as RouteLocationState | null;
  const redirectPath = getSafeRedirectPath(locationState?.from);

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = event.target;
    const fieldName = name as keyof LoginPayload;

    setValues((previousValues) => ({
      ...previousValues,
      [fieldName]: value,
    }));

    setErrors((previousErrors) => {
      const nextErrors = { ...previousErrors };
      delete nextErrors[fieldName];
      return nextErrors;
    });

    setServerError("");
  };

  const handleDemoLogin = (email: string, password: string): void => {
    setValues({
      email,
      password,
    });

    setErrors({});
    setServerError("");

    showToast(
      "Demo credentials filled",
      "Click Login to continue.",
      "info",
    );
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();

    const validationErrors = validateLoginForm(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      showToast(
        "Please fix the highlighted fields",
        "Complete your email and password before logging in.",
        "warning",
      );
      return;
    }

    try {
      setIsSubmitting(true);
      setServerError("");

      const loggedInUser = await login(values.email, values.password);

      showToast(
        "Login successful",
        "Welcome back to ShopEase!",
        "success",
      );

      if (
        loggedInUser?.role === "SUPPORT" &&
        loggedInUser?.supportTeamCode
      ) {
        navigate("/support/escalations", {
          replace: true,
        });
        return;
      }

      navigate(redirectPath, {
        replace: true,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to login. Please try again.";

      setServerError(message);
      showToast("Login failed", message, "danger");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-container">
        <div className="auth-grid">
          <section className="auth-card" aria-labelledby="login-heading">
            <div className="auth-promo-banner">
              <div>
                <p className="auth-promo-title">Welcome back to ShopEase</p>
                <p className="auth-promo-subtitle">
                  Track orders, manage returns, and unlock member offers.
                </p>
              </div>
              <span className="auth-promo-badge" aria-hidden="true">
                <i className="bi bi-bag-heart" />
              </span>
            </div>

            <div className="auth-card-body">
              <h1 id="login-heading" className="auth-heading">
                Login <span className="auth-heading-light">to your account</span>
              </h1>
              <p className="auth-subheading">
                Enter your email address and password to continue shopping.
              </p>

              {serverError ? (
                <div className="auth-alert" role="alert">
                  <i className="bi bi-exclamation-circle" aria-hidden="true" />
                  <span>{serverError}</span>
                </div>
              ) : null}

              <form className="auth-form" onSubmit={handleSubmit} noValidate>
                <div className="auth-field">
                  <label htmlFor="login-email" className="auth-label">
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    className={`auth-input ${
                      errors.email ? "auth-input--error" : ""
                    }`}
                    placeholder="Enter your email"
                    value={values.email}
                    onChange={handleChange}
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "login-email-error" : undefined}
                  />
                  {errors.email ? (
                    <span id="login-email-error" className="auth-field-error">
                      {errors.email}
                    </span>
                  ) : null}
                </div>

                <div className="auth-field">
                  <label htmlFor="login-password" className="auth-label">
                    Password
                  </label>
                  <div className="auth-input-wrap">
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      className={`auth-input auth-input--with-toggle ${
                        errors.password ? "auth-input--error" : ""
                      }`}
                      placeholder="Enter your password"
                      value={values.password}
                      onChange={handleChange}
                      autoComplete="current-password"
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={
                        errors.password ? "login-password-error" : undefined
                      }
                    />
                    <button
                      type="button"
                      className="auth-password-toggle"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      <i
                        className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                  {errors.password ? (
                    <span id="login-password-error" className="auth-field-error">
                      {errors.password}
                    </span>
                  ) : null}
                </div>

                <button
                  type="submit"
                  className="auth-submit-btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm"
                        role="status"
                        aria-hidden="true"
                      />
                      Logging in...
                    </>
                  ) : (
                    "Login"
                  )}
                </button>
              </form>

              <p className="auth-legal-note">
                By continuing, you agree to the{" "}
                <Link
                  to="/terms-and-conditions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="auth-policy-link"
                >
                  Terms of Use
                </Link>{" "}
                &amp;{" "}
                <Link
                  to="/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="auth-policy-link"
                >
                  Privacy Policy
                </Link>
                .
              </p>

              <div className="auth-footer">
                <p>
                  New to ShopEase?{" "}
                  <Link to="/register" className="auth-policy-link">
                    Create an account
                  </Link>
                </p>
                <p>
                  Have trouble logging in?{" "}
                  <Link to="/help-center" className="auth-policy-link">
                    Get help
                  </Link>
                </p>
              </div>
            </div>
          </section>

          <aside className="demo-login-card" aria-labelledby="demo-login-heading">
            <div className="demo-login-header">
              <div>
                <h2 id="demo-login-heading" className="demo-login-title">
                  Demo Logins
                </h2>
                <p className="demo-login-subtitle">
                  Select any role below to autofill login credentials.
                </p>
              </div>
              <span className="demo-rbac-badge">RBAC</span>
            </div>

            <div className="demo-login-list">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.id}
                  type="button"
                  className="demo-login-item"
                  onClick={() => handleDemoLogin(account.email, account.password)}
                >
                  <span
                    className={`demo-login-icon demo-login-icon--${account.iconVariant}`}
                    aria-hidden="true"
                  >
                    <i className={`bi ${account.icon}`} />
                  </span>

                  <span className="demo-login-meta">
                    <span className="demo-login-role">{account.role}</span>
                    <span className="demo-login-creds">
                      {account.email} / {account.password}
                    </span>
                  </span>

                  <span className="demo-login-action">Use</span>
                </button>
              ))}
            </div>

            <div className="demo-login-note">
              <i className="bi bi-info-circle" aria-hidden="true" />
              <span>
                Make sure these users exist in <strong>db.json</strong> and JSON
                Server is running.
              </span>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
};

export default LoginPage;