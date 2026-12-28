import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useCustomToast } from "../../context/useCustomToast";

export type OtpTargetField = "mobile" | "email";

interface OtpChannel {
  id: string;
  label: string;
  value: string;
  masked: string;
}

interface TwoStepOtpModalProps {
  targetField: OtpTargetField;
  currentMobile?: string;
  alternateMobile?: string;
  currentEmail?: string;
  onClose: () => void;
  onVerified: (field: OtpTargetField, newEmail?: string) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const maskMobile = (mobile: string): string => {
  const digits = mobile.replace(/\D/g, "");
  if (digits.length < 4) return mobile;
  return `${"•".repeat(Math.max(digits.length - 4, 2))}${digits.slice(-4)}`;
};

const maskEmail = (email: string): string => {
  const [name, domain] = email.split("@");
  if (!name || !domain) return email;
  const visible = name.slice(0, Math.min(2, name.length));
  return `${visible}${"•".repeat(Math.max(name.length - visible.length, 3))}@${domain}`;
};

const generateOtp = (): string =>
  String(Math.floor(100000 + Math.random() * 900000));

const RESEND_SECONDS = 30;

const TwoStepOtpModal = ({
  targetField,
  currentMobile,
  alternateMobile,
  currentEmail,
  onClose,
  onVerified,
}: TwoStepOtpModalProps) => {
  const { showToast } = useCustomToast();
  const isEmailFlow = targetField === "email";

  // Mobile 2-step channels
  const mobileChannels = useMemo<OtpChannel[]>(() => {
    const list: OtpChannel[] = [];
    const seen = new Set<string>();

    const addMobile = (raw: string | undefined, label: string, id: string) => {
      const value = (raw ?? "").trim();
      if (!value || seen.has(value)) return;
      seen.add(value);
      list.push({
        id,
        label,
        value,
        masked: maskMobile(value),
      });
    };

    addMobile(currentMobile, "Mobile Number", "mobile-primary");
    addMobile(alternateMobile, "Alternate Mobile", "mobile-alt");

    return list;
  }, [currentMobile, alternateMobile]);

  const [selectedChannelId, setSelectedChannelId] = useState<string>("");
  const [step, setStep] = useState<"INPUT" | "VERIFY">("INPUT");
  const [newEmail, setNewEmail] = useState<string>("");
  const [generatedOtp, setGeneratedOtp] = useState<string>("");
  const [enteredOtp, setEnteredOtp] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [secondsLeft, setSecondsLeft] = useState<number>(0);

  const selectedChannel = mobileChannels.find(
    (c) => c.id === selectedChannelId,
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (step !== "VERIFY" || secondsLeft <= 0) return;

    const timer = window.setTimeout(() => {
      setSecondsLeft((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [step, secondsLeft]);

  const handleRequestMobileOtp = (): void => {
    if (!selectedChannel) return;

    const otp = generateOtp();
    setGeneratedOtp(otp);
    setEnteredOtp("");
    setErrorMessage("");
    setSecondsLeft(RESEND_SECONDS);
    setStep("VERIFY");

    showToast(
      "OTP Sent (Demo)",
      `Verification code ${otp} sent to ${selectedChannel.masked}.`,
      "info",
    );
  };

  const handleSendEmailVerification = (
    event?: FormEvent<HTMLFormElement>,
  ): void => {
    event?.preventDefault();
    const cleaned = newEmail.trim().toLowerCase();

    if (!cleaned || !EMAIL_REGEX.test(cleaned)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (currentEmail && cleaned === currentEmail.trim().toLowerCase()) {
      setErrorMessage("Please enter a different email address.");
      return;
    }

    const otp = generateOtp();
    setGeneratedOtp(otp);
    setEnteredOtp("");
    setErrorMessage("");
    setSecondsLeft(RESEND_SECONDS);
    setStep("VERIFY");

    showToast(
      "Verification Sent (Demo)",
      `Verification code ${otp} sent to ${maskEmail(cleaned)}.`,
      "info",
    );
  };

  const handleVerifyOtp = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    if (!/^\d{6}$/.test(enteredOtp.trim())) {
      setErrorMessage("Please enter the 6-digit OTP.");
      return;
    }

    if (enteredOtp.trim() !== generatedOtp) {
      setErrorMessage("Incorrect OTP. Please try again.");
      return;
    }

    if (isEmailFlow) {
      const cleaned = newEmail.trim().toLowerCase();
      showToast(
        "Email verified",
        "Your new email address is verified. Click Save Details to apply.",
        "success",
      );
      onVerified("email", cleaned);
    } else {
      showToast(
        "Verification successful",
        "You can now update your mobile number.",
        "success",
      );
      onVerified("mobile");
    }
  };

  const modalTitle = isEmailFlow
    ? "Update Your Email Address"
    : "2-Step Verification Required";

  const maskedTarget = isEmailFlow
    ? maskEmail(newEmail.trim())
    : selectedChannel?.masked ?? "";

  return (
    <div
      className="otp-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="otp-modal-title"
      onClick={onClose}
    >
      <div className="otp-modal" onClick={(event) => event.stopPropagation()}>
        <div className="otp-modal-header">
          <h2 id="otp-modal-title" className="otp-modal-title">
            {modalTitle}
          </h2>
          <button
            type="button"
            className="otp-modal-close"
            onClick={onClose}
            aria-label="Close verification modal"
          >
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>

        {step === "INPUT" && isEmailFlow ? (
          <form onSubmit={handleSendEmailVerification} noValidate>
            <p className="otp-modal-subtitle">
              We&apos;ll send a verification link to this address
            </p>

            {errorMessage ? (
              <div className="acct-alert-error" role="alert">
                <i className="bi bi-exclamation-circle" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            ) : null}

            <div className="acct-field" style={{ marginBottom: 20 }}>
              <input
                type="email"
                className="acct-input"
                placeholder="Email"
                value={newEmail}
                autoFocus
                onChange={(event) => {
                  setNewEmail(event.target.value);
                  setErrorMessage("");
                }}
                aria-label="New email address"
              />
            </div>

            <button
              type="submit"
              className="otp-requestBtn"
              disabled={!EMAIL_REGEX.test(newEmail.trim())}
            >
              SEND VERIFICATION CODE
            </button>
          </form>
        ) : step === "INPUT" ? (
          <>
            <p className="otp-modal-subtitle">
              For better security, OTP is sent to a previously used number on
              your account.
            </p>

            <p className="otp-section-label">Select a mobile number</p>

            <div className="otp-option-list" role="radiogroup">
              {mobileChannels.map((channel) => (
                <label key={channel.id} className="otp-option-row">
                  <input
                    type="radio"
                    name="otp-channel"
                    value={channel.id}
                    checked={selectedChannelId === channel.id}
                    onChange={() => setSelectedChannelId(channel.id)}
                  />
                  <span className="otp-option-meta">
                    <span>{channel.value}</span>
                    <span className="otp-option-tag">{channel.label}</span>
                  </span>
                </label>
              ))}
            </div>

            <button
              type="button"
              className="otp-requestBtn"
              disabled={!selectedChannelId}
              onClick={handleRequestMobileOtp}
            >
              REQUEST OTP
            </button>
          </>
        ) : (
          <form onSubmit={handleVerifyOtp} noValidate>
            <p className="otp-modal-subtitle">
              Enter the 6-digit OTP sent to <strong>{maskedTarget}</strong> to
              verify your {isEmailFlow ? "new email address" : "account"}.
            </p>

            <div className="otp-demo-hint">
              <i className="bi bi-info-circle" aria-hidden="true" />
              <span>
                Demo mode OTP: <strong>{generatedOtp}</strong>
              </span>
            </div>

            {errorMessage ? (
              <div className="acct-alert-error" role="alert">
                <i className="bi bi-exclamation-circle" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            ) : null}

            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              autoFocus
              className="otp-input"
              placeholder="••••••"
              value={enteredOtp}
              onChange={(event) => {
                setEnteredOtp(event.target.value.replace(/\D/g, "").slice(0, 6));
                setErrorMessage("");
              }}
              aria-label="Enter 6-digit OTP"
            />

            <div className="otp-meta-row">
              <button
                type="button"
                className="otp-linkBtn"
                onClick={() => {
                  setStep("INPUT");
                  setErrorMessage("");
                }}
              >
                {isEmailFlow ? "Change email" : "Change number"}
              </button>

              <button
                type="button"
                className="otp-linkBtn"
                disabled={secondsLeft > 0}
                onClick={
                  isEmailFlow
                    ? () => handleSendEmailVerification()
                    : handleRequestMobileOtp
                }
              >
                {secondsLeft > 0 ? `Resend in ${secondsLeft}s` : "Resend OTP"}
              </button>
            </div>

            <button
              type="submit"
              className="otp-requestBtn"
              disabled={enteredOtp.length !== 6}
            >
              VERIFY &amp; CONTINUE
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default TwoStepOtpModal;