import { useEffect, useId, useRef, useState } from "react";
import type { LegalLanguageCode, LegalLanguageOption } from "../../types/legal";
import "../../styles/legalFlat.css";

interface LegalLanguageDropdownProps {
  selectedLanguage: LegalLanguageCode;
  onLanguageChange: (language: LegalLanguageCode) => void;
}

const legalLanguageOptions: LegalLanguageOption[] = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "te", label: "Telugu", nativeLabel: "తెలుగు" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी" },
  { code: "ta", label: "Tamil", nativeLabel: "தமிழ்" },
  { code: "ml", label: "Malayalam", nativeLabel: "മലയാളം" },
  { code: "kn", label: "Kannada", nativeLabel: "ಕನ್ನಡ" },
];

const GlobeIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="mleg-globe-icon"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M3.6 9h16.8" />
    <path d="M3.6 15h16.8" />
    <path d="M12 3a13.5 13.5 0 0 0 0 18" />
    <path d="M12 3a13.5 13.5 0 0 1 0 18" />
  </svg>
);

const ChevronDownIcon = ({ isOpen }: { isOpen: boolean }) => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`mleg-chevron-icon${isOpen ? " is-open" : ""}`}
    aria-hidden="true"
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const CheckIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const LegalLanguageDropdown = ({
  selectedLanguage,
  onLanguageChange,
}: LegalLanguageDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const listboxId = useId();

  const selectedOption =
    legalLanguageOptions.find((option) => option.code === selectedLanguage) ??
    legalLanguageOptions[0];

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: MouseEvent): void => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="mleg-dropdown" ref={wrapperRef}>
      <button
        type="button"
        className="mleg-dropdown-toggle"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <GlobeIcon />
        <span>{selectedOption.label}</span>
        <ChevronDownIcon isOpen={isOpen} />
      </button>

      {isOpen ? (
        <ul
          id={listboxId}
          role="listbox"
          aria-label="Select legal document language"
          className="mleg-dropdown-menu"
        >
          {legalLanguageOptions.map((option) => {
            const isSelected = option.code === selectedLanguage;

            return (
              <li key={option.code} role="none">
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`mleg-dropdown-option${isSelected ? " is-selected" : ""}`}
                  onClick={() => {
                    onLanguageChange(option.code);
                    setIsOpen(false);
                  }}
                >
                  <span>
                    {option.label}{" "}
                    <small className="mleg-native-label">
                      ({option.nativeLabel})
                    </small>
                  </span>

                  {isSelected ? <CheckIcon /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
};

export default LegalLanguageDropdown;