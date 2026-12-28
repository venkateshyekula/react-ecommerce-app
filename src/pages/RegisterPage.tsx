import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { useCustomToast } from "../context/useCustomToast";
import type { RegisterPayload } from "../types/auth";
import {
  validateRegisterForm,
  type ValidationErrors,
} from "../utils/validation";
import "../styles/auth.css";

type RegisterErrorKey =
  | "name"
  | "email"
  | "password"
  | "mobile"
  | "address";

type PasswordStrengthLevel = "weak" | "medium" | "strong";

const initialRegisterValues: RegisterPayload = {
  name: "",
  email: "",
  password: "",
  mobile: "",
  address: "",
};

const getPasswordStrength = (password: string): PasswordStrengthLevel => {
  let score = 0;

  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

  if (score >= 3) return "strong";
  if (score === 2) return "medium";
  return "weak";
};

const RegisterPage = () => {
  const { register } = useAuth();
  const { showToast } = useCustomToast();
  const navigate = useNavigate();

  const [values, setValues] =
    useState<RegisterPayload>(initialRegisterValues);
  const [errors, setErrors] =
    useState<ValidationErrors<RegisterErrorKey>>({});
  const [serverError, setServerError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const passwordStrength = useMemo(
    () => (values.password ? getPasswordStrength(values.password) : null),
    [values.password],
  );

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = event.target;
    const fieldName = name as keyof RegisterPayload;

    // Fixed bug from repo: previously wrote literal key `value` instead of `[fieldName]`
    setValues((previousValues) => ({
      ...previousValues,
      [fieldName]: value,
    }));

    setErrors((previousErrors) => {
      const nextErrors = { ...previousErrors };
      delete nextErrors[fieldName as RegisterErrorKey];
      return nextErrors;
    });

    setServerError("");
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();

    const validationErrors = validateRegisterForm(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      showToast(
        "Please fix the highlighted fields",
        "Complete all required fields before creating your account.",
        "warning",
      );
      return;
    }

    try {
      setIsSubmitting(true);
      setServerError("");

      await register(values);

      showToast(
        "Account created",
        "Your ShopEase account has been created successfully.",
        "success",
      );

      navigate("/home", {
        replace: true,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to register. Please try again.";

      setServerError(message);
      showToast("Registration failed", message, "danger");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-container auth-container--narrow">
        <section className="auth-card" aria-labelledby="register-heading">
          <div className="auth-promo-banner">
            <div>
              <p className="auth-promo-title">Join ShopEase</p>
              <p className="auth-promo-subtitle">
                Faster checkout, wishlist sync, and easy order tracking.
              </p>
            </div>
            <span className="auth-promo-badge" aria-hidden="true">
              <i className="bi bi-person-plus" />
            </span>
          </div>

          <div className="auth-card-body">
            <h1 id="register-heading" className="auth-heading">
              Create account <span className="auth-heading-light">&amp; start shopping</span>
            </h1>
            <p className="auth-subheading">
              Fill in your details below to set up your ShopEase account.
            </p>

            {serverError ? (
              <div className="auth-alert" role="alert">
                <i className="bi bi-exclamation-circle" aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            ) : null}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="auth-field">
                <label htmlFor="register-name" className="auth-label">
                  Full Name
                </label>
                <input
                  id="register-name"
                  name="name"
                  type="text"
                  className={`auth-input ${
                    errors.name ? "auth-input--error" : ""
                  }`}
                  placeholder="Enter your full name"
                  value={values.name}
                  onChange={handleChange}
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "register-name-error" : undefined}
                />
                {errors.name ? (
                  <span id="register-name-error" className="auth-field-error">
                    {errors.name}
                  </span>
                ) : null}
              </div>

              <div className="auth-field">
                <label htmlFor="register-email" className="auth-label">
                  Email Address
                </label>
                <input
                  id="register-email"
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
                  aria-describedby={
                    errors.email ? "register-email-error" : undefined
                  }
                />
                {errors.email ? (
                  <span id="register-email-error" className="auth-field-error">
                    {errors.email}
                  </span>
                ) : null}
              </div>

              <div className="auth-field">
                <label htmlFor="register-password" className="auth-label">
                  Password
                </label>
                <div className="auth-input-wrap">
                  <input
                    id="register-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    className={`auth-input auth-input--with-toggle ${
                      errors.password ? "auth-input--error" : ""
                    }`}
                    placeholder="Create a password"
                    value={values.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? "register-password-error" : undefined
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
                {passwordStrength ? (
                  <div className="auth-strength" aria-live="polite">
                    <div className="auth-strength-track">
                      <div
                        className={`auth-strength-fill auth-strength-fill--${passwordStrength}`}
                      />
                    </div>
                    <span
                      className={`auth-strength-label auth-strength-label--${passwordStrength}`}
                    >
                      {passwordStrength}
                    </span>
                  </div>
                ) : null}
                {errors.password ? (
                  <span id="register-password-error" className="auth-field-error">
                    {errors.password}
                  </span>
                ) : null}
              </div>

              <div className="auth-field">
                <label htmlFor="register-mobile" className="auth-label">
                  Mobile Number
                </label>
                <input
                  id="register-mobile"
                  name="mobile"
                  type="tel"
                  className={`auth-input ${
                    errors.mobile ? "auth-input--error" : ""
                  }`}
                  placeholder="Enter mobile number"
                  value={values.mobile}
                  onChange={handleChange}
                  autoComplete="tel"
                  aria-invalid={Boolean(errors.mobile)}
                  aria-describedby={
                    errors.mobile ? "register-mobile-error" : undefined
                  }
                />
                {errors.mobile ? (
                  <span id="register-mobile-error" className="auth-field-error">
                    {errors.mobile}
                  </span>
                ) : null}
              </div>

              <div className="auth-field">
                <label htmlFor="register-address" className="auth-label">
                  Address
                </label>
                <input
                  id="register-address"
                  name="address"
                  type="text"
                  className={`auth-input ${
                    errors.address ? "auth-input--error" : ""
                  }`}
                  placeholder="Enter address"
                  value={values.address}
                  onChange={handleChange}
                  autoComplete="street-address"
                  aria-invalid={Boolean(errors.address)}
                  aria-describedby={
                    errors.address ? "register-address-error" : undefined
                  }
                />
                {errors.address ? (
                  <span id="register-address-error" className="auth-field-error">
                    {errors.address}
                  </span>
                ) : null}
              </div>

              <label htmlFor="registerTerms" className="auth-agreement">
                <input
                  id="registerTerms"
                  type="checkbox"
                  checked={hasAcceptedTerms}
                  onChange={(event) =>
                    setHasAcceptedTerms(event.target.checked)
                  }
                />
                <span>
                  By continuing, I agree to the{" "}
                  <Link
                    to="/terms-and-conditions"
                    className="auth-policy-link"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Terms of Use
                  </Link>{" "}
                  &amp;{" "}
                  <Link
                    to="/privacy-policy"
                    className="auth-policy-link"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Privacy Policy
                  </Link>{" "}
                  and I am above 18 years old.
                </span>
              </label>

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={!hasAcceptedTerms || isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm"
                      role="status"
                      aria-hidden="true"
                    />
                    Creating account...
                  </>
                ) : (
                  "Continue"
                )}
              </button>
            </form>

            <div className="auth-footer">
              <p>
                Already have an account?{" "}
                <Link to="/login" className="auth-policy-link">
                  Login
                </Link>
              </p>
              <p>
                Need help creating an account?{" "}
                <Link to="/help-center" className="auth-policy-link">
                  Get help
                </Link>
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default RegisterPage;