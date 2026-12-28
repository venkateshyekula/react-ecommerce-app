import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import AccountLayout from "../components/layout/AccountLayout";
import TwoStepOtpModal, { type OtpTargetField } from "../components/profile/TwoStepOtpModal";
import { useAuth } from "../context/useAuth";
import { useCustomToast } from "../context/useCustomToast";
import type { UpdateProfilePayload, UserGender } from "../types/auth";

const NOT_ADDED = "- not added -";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const GENDER_OPTIONS: Array<{
  value: UserGender;
  label: string;
  icon: string;
}> = [
  { value: "MALE", label: "Male", icon: "bi-gender-male" },
  { value: "FEMALE", label: "Female", icon: "bi-gender-female" },
  { value: "OTHER", label: "Other", icon: "bi-gender-ambiguous" },
];

const formatIsoToDisplay = (isoDate?: string): string => {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return isoDate ?? "";
  }
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const toIsoDate = (year: number, monthIndex: number, day: number): string => {
  const mm = String(monthIndex + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
};

const ProfilePage = () => {
  const { currentUser, updateProfile } = useAuth();
  const { showToast } = useCustomToast();

  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const [isGenderOpen, setIsGenderOpen] = useState<boolean>(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState<boolean>(false);
  const [otpTarget, setOtpTarget] = useState<OtpTargetField | null>(null);
  const [isMobileUnlocked, setIsMobileUnlocked] = useState<boolean>(false);
  const [isEmailUnlocked, setIsEmailUnlocked] = useState<boolean>(false);

  const genderDropdownRef = useRef<HTMLDivElement | null>(null);
  const calendarDropdownRef = useRef<HTMLDivElement | null>(null);

  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const currentYear = today.getFullYear();
  const years = useMemo(() => {
    const list: number[] = [];
    for (let y = currentYear; y >= 1920; y -= 1) {
      list.push(y);
    }
    return list;
  }, [currentYear]);

  const [viewYear, setViewYear] = useState<number>(currentYear - 25);
  const [viewMonth, setViewMonth] = useState<number>(today.getMonth());

  const [formValues, setFormValues] = useState<UpdateProfilePayload>(() => ({
    name: currentUser?.name ?? "",
    email: currentUser?.email ?? "",
    mobile: currentUser?.mobile ?? "",
    gender: currentUser?.gender,
    dateOfBirth: currentUser?.dateOfBirth ?? "",
    location: currentUser?.location ?? "",
    alternateMobile: currentUser?.alternateMobile ?? "",
    hintName: currentUser?.hintName ?? "",
    address: currentUser?.address ?? "",
  }));

  // Close Gender dropdown & Calendar popover on outside click / Escape
  useEffect(() => {
    if (!isGenderOpen && !isCalendarOpen) return;

    const handleOutsideClick = (event: MouseEvent): void => {
      const target = event.target as Node;
      if (isGenderOpen && !genderDropdownRef.current?.contains(target)) {
        setIsGenderOpen(false);
      }
      if (isCalendarOpen && !calendarDropdownRef.current?.contains(target)) {
        setIsCalendarOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsGenderOpen(false);
        setIsCalendarOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isGenderOpen, isCalendarOpen]);

  if (!currentUser) {
    return null;
  }

  const handleOpenEdit = (): void => {
    const existingDob = currentUser.dateOfBirth ?? "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(existingDob)) {
      const [y, m] = existingDob.split("-").map(Number);
      setViewYear(y);
      setViewMonth(m - 1);
    } else {
      setViewYear(currentYear - 25);
      setViewMonth(today.getMonth());
    }

    setFormValues({
      name: currentUser.name,
      email: currentUser.email ?? "",
      mobile: currentUser.mobile ?? "",
      gender: currentUser.gender,
      dateOfBirth: existingDob,
      location: currentUser.location ?? "",
      alternateMobile: currentUser.alternateMobile ?? "",
      hintName: currentUser.hintName ?? "",
      address: currentUser.address ?? "",
    });
    setErrorMessage("");
    setIsGenderOpen(false);
    setIsCalendarOpen(false);
    setOtpTarget(null);
    setIsMobileUnlocked(!(currentUser.mobile && currentUser.mobile.trim()));
    setIsEmailUnlocked(!(currentUser.email && currentUser.email.trim()));
    setIsEditing(true);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = event.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: value,
    }));
    setErrorMessage("");
  };

  const handleSelectGender = (gender: UserGender): void => {
    setFormValues((prev) => ({
      ...prev,
      gender,
    }));
    setIsGenderOpen(false);
    setErrorMessage("");
  };

  const handleSelectDate = (day: number): void => {
    const iso = toIsoDate(viewYear, viewMonth, day);
    setFormValues((prev) => ({
      ...prev,
      dateOfBirth: iso,
    }));
    setIsCalendarOpen(false);
    setErrorMessage("");
  };

  const handleClearDate = (): void => {
    setFormValues((prev) => ({
      ...prev,
      dateOfBirth: "",
    }));
    setIsCalendarOpen(false);
  };

  const handlePrevMonth = (): void => {
    if (viewMonth === 0) {
      if (viewYear > 1920) {
        setViewYear((y) => y - 1);
        setViewMonth(11);
      }
      return;
    }
    setViewMonth((m) => m - 1);
  };

  const handleNextMonth = (): void => {
    const isCurrentMonthOrAfter =
      viewYear > currentYear ||
      (viewYear === currentYear && viewMonth >= today.getMonth());
    if (isCurrentMonthOrAfter) {
      return;
    }
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
      return;
    }
    setViewMonth((m) => m + 1);
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();

    if (!formValues.name.trim()) {
      setErrorMessage("Full name is required.");
      return;
    }

    const emailValue = (formValues.email ?? "").trim();
    if (!emailValue || !EMAIL_REGEX.test(emailValue)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage("");
      await updateProfile({
        ...formValues,
        email: emailValue.toLowerCase(),
      });
      setIsEditing(false);
      showToast(
        "Profile updated",
        "Your profile details were saved successfully.",
        "success",
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to update profile. Please try again.";
      setErrorMessage(message);
      showToast("Update failed", message, "danger");
    } finally {
      setIsSaving(false);
    }
  };

  const renderValue = (value?: string) =>
    value && value.trim() ? (
      value
    ) : (
      <span className="profile-not-added">{NOT_ADDED}</span>
    );

  // Calendar grid math
  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const isAtCurrentMonth =
    viewYear === currentYear && viewMonth === today.getMonth();

  const selectedGenderOption = GENDER_OPTIONS.find(
    (opt) => opt.value === formValues.gender,
  );

  return (
    <AccountLayout>
      <div className="page-profile">
        <div className="profile-card">
          <div className="profile-infoLabel">
            {isEditing ? "Edit Profile Details" : "Profile Details"}
          </div>

          {!isEditing ? (
            <>
              <table className="profile-infoTable">
                <tbody>
                  <tr>
                    <td>Full Name</td>
                    <td>{renderValue(currentUser.name)}</td>
                  </tr>
                  <tr>
                    <td>Mobile Number</td>
                    <td>{renderValue(currentUser.mobile)}</td>
                  </tr>
                  <tr>
                    <td>Email ID</td>
                    <td>{renderValue(currentUser.email)}</td>
                  </tr>
                  <tr>
                    <td>Gender</td>
                    <td>{renderValue(currentUser.gender)}</td>
                  </tr>
                  <tr>
                    <td>Date of Birth</td>
                    <td>
                      {currentUser.dateOfBirth
                        ? formatIsoToDisplay(currentUser.dateOfBirth)
                        : renderValue("")}
                    </td>
                  </tr>
                  <tr>
                    <td>Location</td>
                    <td>{renderValue(currentUser.location)}</td>
                  </tr>
                  <tr>
                    <td>Alternate Mobile</td>
                    <td>{renderValue(currentUser.alternateMobile)}</td>
                  </tr>
                  <tr>
                    <td>Hint Name</td>
                    <td>{renderValue(currentUser.hintName)}</td>
                  </tr>
                </tbody>
              </table>

              <button
                type="button"
                className="profile-editButton"
                onClick={handleOpenEdit}
              >
                EDIT
              </button>
            </>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              {errorMessage ? (
                <div className="acct-alert-error" role="alert">
                  <i className="bi bi-exclamation-circle" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
              ) : null}

              <div className="acct-form-grid">
                <div className="acct-field acct-field-full">
                  <label htmlFor="profile-name" className="acct-label">
                    Full Name
                  </label>
                  <input
                    id="profile-name"
                    name="name"
                    type="text"
                    className="acct-input"
                    value={formValues.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="acct-field">
                  <label htmlFor="profile-mobile" className="acct-label">
                    Mobile Number
                    {isMobileUnlocked && currentUser.mobile ? (
                      <span className="profile-verifiedBadge">
                        <i className="bi bi-check-circle-fill" aria-hidden="true" />
                        Verified
                      </span>
                    ) : null}
                  </label>
                  {isMobileUnlocked ? (
                    <input
                      id="profile-mobile"
                      name="mobile"
                      type="tel"
                      className="acct-input"
                      placeholder="10-digit mobile number"
                      value={formValues.mobile ?? ""}
                      onChange={handleChange}
                    />
                  ) : (
                    <div className="profile-lockedRow">
                      <span className="profile-lockedValue">
                        {currentUser.mobile}
                      </span>
                      <button
                        type="button"
                        className="profile-changeBtn"
                        onClick={() => setOtpTarget("mobile")}
                      >
                        CHANGE
                      </button>
                    </div>
                  )}
                </div>

                <div className="acct-field">
                  <label htmlFor="profile-email" className="acct-label">
                    Email ID
                    {isEmailUnlocked && currentUser.email ? (
                      <span className="profile-verifiedBadge">
                        <i className="bi bi-check-circle-fill" aria-hidden="true" />
                        Verified
                      </span>
                    ) : null}
                  </label>
                  {isEmailUnlocked ? (
                    <input
                      id="profile-email"
                      name="email"
                      type="email"
                      className="acct-input"
                      placeholder="Enter email address"
                      value={formValues.email ?? ""}
                      onChange={handleChange}
                      required
                    />
                  ) : (
                    <div className="profile-lockedRow">
                      <span className="profile-lockedValue">
                        {currentUser.email}
                      </span>
                      <button
                        type="button"
                        className="profile-changeBtn"
                        onClick={() => setOtpTarget("email")}
                      >
                        CHANGE
                      </button>
                    </div>
                  )}
                </div>

                {/* Custom Responsive Gender Dropdown */}
                <div className="acct-field">
                  <span className="acct-label" id="profile-gender-label">
                    Gender
                  </span>
                  <div
                    className="acct-custom-dropdown"
                    ref={genderDropdownRef}
                  >
                    <button
                      type="button"
                      className={`acct-dropdown-trigger${
                        isGenderOpen ? " is-open" : ""
                      }`}
                      aria-haspopup="listbox"
                      aria-expanded={isGenderOpen}
                      aria-labelledby="profile-gender-label"
                      onClick={() => {
                        setIsCalendarOpen(false);
                        setIsGenderOpen((prev) => !prev);
                      }}
                    >
                      <span className="acct-dropdown-value">
                        {selectedGenderOption ? (
                          <>
                            <i
                              className={`bi ${selectedGenderOption.icon}`}
                              aria-hidden="true"
                            />
                            <span>{selectedGenderOption.label}</span>
                          </>
                        ) : (
                          <span className="acct-dropdown-placeholder">
                            Select gender
                          </span>
                        )}
                      </span>
                      <i
                        className="bi bi-chevron-down acct-dropdown-chevron"
                        aria-hidden="true"
                      />
                    </button>

                    {isGenderOpen ? (
                      <ul
                        className="acct-dropdown-menu"
                        role="listbox"
                        aria-labelledby="profile-gender-label"
                      >
                        {GENDER_OPTIONS.map((option) => {
                          const isSelected =
                            formValues.gender === option.value;
                          return (
                            <li
                              key={option.value}
                              role="option"
                              aria-selected={isSelected}
                            >
                              <button
                                type="button"
                                className={`acct-dropdown-option${
                                  isSelected ? " is-selected" : ""
                                }`}
                                onClick={() =>
                                  handleSelectGender(option.value)
                                }
                              >
                                <span className="acct-dropdown-optionLeft">
                                  <i
                                    className={`bi ${option.icon}`}
                                    aria-hidden="true"
                                  />
                                  <span>{option.label}</span>
                                </span>
                                {isSelected ? (
                                  <i
                                    className="bi bi-check2"
                                    aria-hidden="true"
                                  />
                                ) : null}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    ) : null}
                  </div>
                </div>

                {/* Custom Responsive Date of Birth Calendar */}
                <div className="acct-field">
                  <span className="acct-label" id="profile-dob-label">
                    Date of Birth
                  </span>
                  <div
                    className="acct-custom-dropdown"
                    ref={calendarDropdownRef}
                  >
                    <button
                      type="button"
                      className={`acct-dropdown-trigger${
                        isCalendarOpen ? " is-open" : ""
                      }`}
                      aria-haspopup="dialog"
                      aria-expanded={isCalendarOpen}
                      aria-labelledby="profile-dob-label"
                      onClick={() => {
                        setIsGenderOpen(false);
                        setIsCalendarOpen((prev) => !prev);
                      }}
                    >
                      <span className="acct-dropdown-value">
                        {formValues.dateOfBirth ? (
                          <span>
                            {formatIsoToDisplay(formValues.dateOfBirth)}
                          </span>
                        ) : (
                          <span className="acct-dropdown-placeholder">
                            Select date of birth
                          </span>
                        )}
                      </span>
                      <i
                        className="bi bi-calendar3 acct-dropdown-chevron"
                        aria-hidden="true"
                      />
                    </button>

                    {isCalendarOpen ? (
                      <div
                        className="dob-calendar-popover"
                        role="dialog"
                        aria-label="Select date of birth"
                      >
                        <div className="dob-calendar-header">
                          <button
                            type="button"
                            className="dob-calendar-navBtn"
                            onClick={handlePrevMonth}
                            aria-label="Previous month"
                          >
                            <i
                              className="bi bi-chevron-left"
                              aria-hidden="true"
                            />
                          </button>

                          <div className="dob-calendar-selects">
                            <select
                              className="dob-calendar-select"
                              aria-label="Month"
                              value={viewMonth}
                              onChange={(event) =>
                                setViewMonth(Number(event.target.value))
                              }
                            >
                              {MONTH_NAMES.map((month, idx) => {
                                const isFutureMonth =
                                  viewYear === currentYear &&
                                  idx > today.getMonth();
                                return (
                                  <option
                                    key={month}
                                    value={idx}
                                    disabled={isFutureMonth}
                                  >
                                    {month.slice(0, 3)}
                                  </option>
                                );
                              })}
                            </select>

                            <select
                              className="dob-calendar-select"
                              aria-label="Year"
                              value={viewYear}
                              onChange={(event) => {
                                const nextYear = Number(event.target.value);
                                setViewYear(nextYear);
                                if (
                                  nextYear === currentYear &&
                                  viewMonth > today.getMonth()
                                ) {
                                  setViewMonth(today.getMonth());
                                }
                              }}
                            >
                              {years.map((year) => (
                                <option key={year} value={year}>
                                  {year}
                                </option>
                              ))}
                            </select>
                          </div>

                          <button
                            type="button"
                            className="dob-calendar-navBtn"
                            onClick={handleNextMonth}
                            disabled={isAtCurrentMonth}
                            aria-label="Next month"
                          >
                            <i
                              className="bi bi-chevron-right"
                              aria-hidden="true"
                            />
                          </button>
                        </div>

                        <div className="dob-calendar-weekdays">
                          {WEEKDAYS.map((day) => (
                            <span key={day} className="dob-calendar-weekday">
                              {day}
                            </span>
                          ))}
                        </div>

                        <div className="dob-calendar-grid">
                          {Array.from({ length: firstDayOfMonth }).map(
                            (_, index) => (
                              <span
                                key={`empty-${index}`}
                                className="dob-calendar-empty"
                              />
                            ),
                          )}

                          {Array.from(
                            { length: daysInMonth },
                            (_, i) => i + 1,
                          ).map((day) => {
                            const dateObj = new Date(viewYear, viewMonth, day);
                            const iso = toIsoDate(viewYear, viewMonth, day);
                            const isFuture = dateObj > today;
                            const isSelected = formValues.dateOfBirth === iso;
                            const isToday =
                              viewYear === currentYear &&
                              viewMonth === today.getMonth() &&
                              day === today.getDate();

                            return (
                              <button
                                key={day}
                                type="button"
                                disabled={isFuture}
                                className={`dob-calendar-day${
                                  isSelected ? " is-selected" : ""
                                }${isToday ? " is-today" : ""}`}
                                onClick={() => handleSelectDate(day)}
                              >
                                {day}
                              </button>
                            );
                          })}
                        </div>

                        <div className="dob-calendar-footer">
                          <button
                            type="button"
                            className="dob-calendar-actionBtn is-clear"
                            onClick={handleClearDate}
                          >
                            Clear
                          </button>
                          <button
                            type="button"
                            className="dob-calendar-actionBtn is-close"
                            onClick={() => setIsCalendarOpen(false)}
                          >
                            Close
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="acct-field">
                  <label htmlFor="profile-location" className="acct-label">
                    Location
                  </label>
                  <input
                    id="profile-location"
                    name="location"
                    type="text"
                    className="acct-input"
                    placeholder="City / State"
                    value={formValues.location ?? ""}
                    onChange={handleChange}
                  />
                </div>

                <div className="acct-field">
                  <label htmlFor="profile-alt-mobile" className="acct-label">
                    Alternate Mobile
                  </label>
                  <input
                    id="profile-alt-mobile"
                    name="alternateMobile"
                    type="tel"
                    className="acct-input"
                    value={formValues.alternateMobile ?? ""}
                    onChange={handleChange}
                  />
                </div>

                <div className="acct-field acct-field-full">
                  <label htmlFor="profile-hint" className="acct-label">
                    Hint Name
                  </label>
                  <input
                    id="profile-hint"
                    name="hintName"
                    type="text"
                    className="acct-input"
                    placeholder="Add a hint name for alternate mobile"
                    value={formValues.hintName ?? ""}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="acct-actions-grid-2">
                <button
                  type="button"
                  className="profile-cancelButton"
                  onClick={() => setIsEditing(false)}
                  disabled={isSaving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="profile-editButton"
                  disabled={isSaving}
                >
                  {isSaving ? "SAVING..." : "SAVE DETAILS"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {otpTarget ? (
        <TwoStepOtpModal
          targetField={otpTarget}
          currentMobile={currentUser.mobile}
          alternateMobile={currentUser.alternateMobile}
          currentEmail={currentUser.email}
          onClose={() => setOtpTarget(null)}
          onVerified={(field: OtpTargetField, verifiedEmail?: string) => {
            if (field === "mobile") {
              setIsMobileUnlocked(true);
            } else {
              setIsEmailUnlocked(true);
              if (verifiedEmail) {
                setFormValues((prev) => ({ ...prev, email: verifiedEmail }));
              }
            }
            setOtpTarget(null);
          }}
        />
      ) : null}
    </AccountLayout>
  );
};

export default ProfilePage;