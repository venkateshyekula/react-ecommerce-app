import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { useCustomToast } from "../context/useCustomToast";
import type { LoginPayload } from "../types/auth";
import { validateLoginForm, type ValidationErrors } from "../utils/validation";
import "../styles/auth.css";

type LoginErrorKey = "email" | "password";

type RoleGroupKey =
  | "customer"
  | "admin"
  | "seller"
  | "support"
  | "pickup-agent"
  | "delivery-agent"
  | "logistics-agent"
  | "warehouse-agent";

interface RouteLocationState {
  from?: {
    pathname?: string;
    search?: string;
    hash?: string;
  };
}

interface DemoUser {
  id: string;
  name: string;
  email: string;
  password: string;
  tag?: string;
}

interface RoleGroup {
  key: RoleGroupKey;
  label: string;
  icon: string;
  variant: "customer" | "admin" | "seller" | "support";
  users: DemoUser[];
}

const ROLE_GROUPS: RoleGroup[] = [
  {
    key: "customer",
    label: "Customer",
    icon: "bi-person",
    variant: "customer",
    users: [
      {
        id: "user-001",
        name: "Test User",
        email: "test@example.com",
        password: "password123",
      },
      {
        id: "user-01",
        name: "Arjun Sharma",
        email: "arjun.sharma@mail.com",
        password: "password123",
      },
      {
        id: "user-02",
        name: "Priya Nair",
        email: "priya.nair@mail.com",
        password: "password123",
      },
    ],
  },
  {
    key: "admin",
    label: "Admin",
    icon: "bi-speedometer2",
    variant: "admin",
    users: [
      {
        id: "admin-001",
        name: "Administrator",
        email: "admin@shopease.com",
        password: "Admin123",
      },
    ],
  },
  {
    key: "seller",
    label: "Seller",
    icon: "bi-shop",
    variant: "seller",
    users: [
      {
        id: "seller-001",
        name: "Samsung Store",
        email: "seller@samsung.com",
        password: "Seller123",
      },
      {
        id: "seller-002",
        name: "Apple Authorized Store",
        email: "seller@apple.com",
        password: "Seller123",
      },
      {
        id: "seller-003",
        name: "Sony Electronics Store",
        email: "seller@sony.com",
        password: "Seller123",
      },
      {
        id: "seller-004",
        name: "Dell Official Store",
        email: "seller@dell.com",
        password: "Seller123",
      },
      {
        id: "seller-005",
        name: "HP Laptop Store",
        email: "seller@hp.com",
        password: "Seller123",
      },
      {
        id: "seller-006",
        name: "Levi's Fashion Store",
        email: "seller@levis.com",
        password: "Seller123",
      },
      {
        id: "seller-007",
        name: "Nike Sports Store",
        email: "seller@nike.com",
        password: "Seller123",
      },
      {
        id: "seller-008",
        name: "Adidas Official Store",
        email: "seller@adidas.com",
        password: "Seller123",
      },
      {
        id: "seller-009",
        name: "Puma Sports Store",
        email: "seller@puma.com",
        password: "Seller123",
      },
      {
        id: "seller-010",
        name: "Penguin Books Store",
        email: "seller@penguin.com",
        password: "Seller123",
      },
      {
        id: "seller-011",
        name: "Jaico Books Store",
        email: "seller@jaico.com",
        password: "Seller123",
      },
      {
        id: "seller-012",
        name: "Pearson Books Store",
        email: "seller@pearson.com",
        password: "Seller123",
      },
      {
        id: "seller-013",
        name: "Random House Books Store",
        email: "seller@randomhouse.com",
        password: "Seller123",
      },
      {
        id: "seller-014",
        name: "Bata Footwear Store",
        email: "seller@bata.com",
        password: "Seller123",
      },
      {
        id: "seller-015",
        name: "Fastrack Accessories Store",
        email: "seller@fastrack.com",
        password: "Seller123",
      },
      {
        id: "seller-016",
        name: "Boat Lifestyle Store",
        email: "seller@boat.com",
        password: "Seller123",
      },
      {
        id: "seller-017",
        name: "JBL Audio Store",
        email: "seller@jbl.com",
        password: "Seller123",
      },
      {
        id: "seller-999",
        name: "ShopEase Default Seller",
        email: "seller@shopease.com",
        password: "Seller123",
      },
    ],
  },
  {
    key: "support",
    label: "Support",
    icon: "bi-headset",
    variant: "support",
    users: [
      {
        id: "support-001",
        name: "Support Agent",
        email: "support@shopease.com",
        password: "Support123",
        tag: "GENERAL",
      },
      {
        id: "support-payment-001",
        name: "Payment Analyst",
        email: "payment.analyst@shopease.local",
        password: "Support@123",
        tag: "PAYMENT_FINANCE",
      },
      {
        id: "support-refund-001",
        name: "Refund Specialist",
        email: "refund.specialist@shopease.local",
        password: "Support@123",
        tag: "REFUND_TEAM",
      },
      {
        id: "support-delivery-001",
        name: "Delivery Coordinator",
        email: "delivery.coordinator@shopease.local",
        password: "Support@123",
        tag: "DELIVERY_TEAM",
      },
      {
        id: "support-fulfillment-001",
        name: "Fulfillment Coordinator",
        email: "fulfillment.coordinator@shopease.local",
        password: "Support@123",
        tag: "SELLER_FULFILLMENT",
      },
      {
        id: "support-wallet-001",
        name: "Wallet Rewards Analyst",
        email: "wallet.rewards@shopease.local",
        password: "Support@123",
        tag: "WALLET_REWARDS",
      },
      {
        id: "support-coupon-001",
        name: "Promotion Analyst",
        email: "promotion.analyst@shopease.local",
        password: "Support@123",
        tag: "COUPON_PROMOTIONS",
      },
      {
        id: "support-tech-001",
        name: "Tech Support Analyst",
        email: "tech.support@shopease.local",
        password: "Support@123",
        tag: "TECH_SUPPORT",
      },
      {
        id: "support-operations-001",
        name: "Customer Operations Analyst",
        email: "customer.operations@shopease.local",
        password: "Support@123",
        tag: "CUSTOMER_OPERATIONS",
      },
    ],
  },
  {
    key: "pickup-agent",
    label: "Pickup Agent",
    icon: "bi-box-arrow-up",
    variant: "support",
    users: [
      {
        id: "pickup-agent-user-001",
        name: "Naveen Pickup Services",
        email: "pickup.agent1@shopease.demo",
        password: "Pickup@123",
        tag: "RPP-001",
      },
      {
        id: "pickup-agent-user-002",
        name: "QuickReturn Logistics",
        email: "pickup.agent2@shopease.demo",
        password: "Pickup@123",
        tag: "RPP-002",
      },
      {
        id: "pickup-agent-user-003",
        name: "Metro Reverse Pickup",
        email: "pickup.agent3@shopease.demo",
        password: "Pickup@123",
        tag: "RPP-003",
      },
    ],
  },
  {
    key: "delivery-agent",
    label: "Delivery Agent",
    icon: "bi-truck",
    variant: "customer",
    users: [
      {
        id: "delivery-agent-user-001",
        name: "FastShip Delivery Partner",
        email: "delivery.agent1@shopease.demo",
        password: "Delivery@123",
        tag: "DLA-001",
      },
      {
        id: "delivery-agent-user-002",
        name: "QuickDrop Logistics",
        email: "delivery.agent2@shopease.demo",
        password: "Delivery@123",
        tag: "DLA-002",
      },
    ],
  },
  {
    key: "logistics-agent",
    label: "Logistics Agent",
    icon: "bi-diagram-3",
    variant: "seller",
    users: [
      {
        id: "user-logistics-001",
        name: "Logistics Agent",
        email: "logistics@shopease.com",
        password: "Logistics123",
        tag: "logistics-001",
      },
    ],
  },
  {
    key: "warehouse-agent",
    label: "Warehouse Agent",
    icon: "bi-buildings",
    variant: "admin",
    users: [
      {
        id: "warehouse-agent-user-001",
        name: "Return Warehouse QC Agent",
        email: "warehouse.agent1@shopease.demo",
        password: "Warehouse@123",
        tag: "RETURN_QC",
      },
      {
        id: "warehouse-agent-user-002",
        name: "Warehouse Inventory Agent",
        email: "warehouse.agent2@shopease.demo",
        password: "Warehouse@123",
        tag: "INVENTORY",
      },
    ],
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
  const { showToast } = useCustomToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [values, setValues] = useState<LoginPayload>(initialLoginValues);
  const [errors, setErrors] = useState<ValidationErrors<LoginErrorKey>>({});
  const [serverError, setServerError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [selectedRole, setSelectedRole] = useState<RoleGroupKey>("customer");
  const [selectedUserId, setSelectedUserId] = useState<string>("");

  const locationState = location.state as RouteLocationState | null;
  const redirectPath = getSafeRedirectPath(locationState?.from);

  const activeGroup =
    ROLE_GROUPS.find((group) => group.key === selectedRole) ?? ROLE_GROUPS[0];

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

    setSelectedUserId("");
    setServerError("");
  };

  const handleSelectUser = (user: DemoUser): void => {
    setSelectedUserId(user.id);
    setValues({
      email: user.email,
      password: user.password,
    });
    setErrors({});
    setServerError("");

    showToast(
      "Demo credentials filled",
      `${user.name} selected. Click Login to continue.`,
      "info",
    );
  };

  const handleSelectRole = (group: RoleGroup): void => {
    setSelectedRole(group.key);
    const firstUser = group.users[0];
    if (firstUser) {
      handleSelectUser(firstUser);
    }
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
                  Pick a role card, then select an account to autofill.
                </p>
              </div>
              <span className="demo-rbac-badge">RBAC</span>
            </div>

            <div className="demo-role-grid" role="tablist" aria-label="Demo login roles">
              {ROLE_GROUPS.map((group) => {
                const isActive = group.key === activeGroup.key;
                return (
                  <button
                    key={group.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`demo-role-card ${isActive ? "demo-role-card--active" : ""}`}
                    onClick={() => handleSelectRole(group)}
                  >
                    <span
                      className={`demo-login-icon demo-login-icon--${group.variant}`}
                      aria-hidden="true"
                    >
                      <i className={`bi ${group.icon}`} />
                    </span>
                    <span className="demo-role-card-meta">
                      <span className="demo-role-card-name">{group.label}</span>
                      <span className="demo-role-card-count">
                        {group.users.length}{" "}
                        {group.users.length === 1 ? "user" : "users"}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <fieldset className="demo-radio-section">
              <legend className="demo-radio-legend">
                {activeGroup.label} Accounts ({activeGroup.users.length})
              </legend>

              <div className="demo-radio-list">
                {activeGroup.users.map((user) => {
                  const isChecked = selectedUserId === user.id;
                  return (
                    <label
                      key={user.id}
                      className={`demo-radio-item ${isChecked ? "demo-radio-item--active" : ""}`}
                    >
                      <input
                        type="radio"
                        name="demo-user-select"
                        className="demo-radio-input"
                        checked={isChecked}
                        onChange={() => handleSelectUser(user)}
                      />
                      <span className="demo-radio-content">
                        <span className="demo-radio-top">
                          <span className="demo-radio-name">{user.name}</span>
                          {user.tag ? (
                            <span className="demo-radio-tag">{user.tag}</span>
                          ) : null}
                        </span>
                        <span className="demo-radio-creds">
                          {user.email} / {user.password}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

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