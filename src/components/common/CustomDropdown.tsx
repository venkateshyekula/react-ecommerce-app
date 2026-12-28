import { useEffect, useRef, useState } from "react";

export type CustomDropdownOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

type CustomDropdownProps = {
  id?: string;
  value: string;
  options: CustomDropdownOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  iconClassName?: string;
  disabled?: boolean;
  invalid?: boolean;
  ariaLabel?: string;
};

const CustomDropdown = ({
  id,
  value,
  options,
  onChange,
  placeholder = "Select an option",
  iconClassName,
  disabled = false,
  invalid = false,
  ariaLabel,
}: CustomDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (event: MouseEvent): void => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const selected = options.find((opt) => opt.value === value);

  return (
    <div
      className={`cs-dd${disabled ? " is-disabled" : ""}`}
      ref={rootRef}
    >
      <button
        id={id}
        type="button"
        disabled={disabled}
        className={`cs-dd__trigger${isOpen ? " is-open" : ""}${
          invalid ? " is-invalid" : ""
        }`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
      >
        <span className="cs-dd__left">
          {iconClassName ? (
            <i className={`${iconClassName} cs-dd__icon`} aria-hidden="true" />
          ) : null}
          <span
            className={`cs-dd__label${!selected ? " is-placeholder" : ""}`}
          >
            {selected ? selected.label : placeholder}
          </span>
        </span>

        <i
          className={`bi bi-chevron-down cs-dd__chevron${
            isOpen ? " is-open" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen ? (
        <ul className="cs-dd__menu" role="listbox">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="none">
                <button
                  type="button"
                  role="option"
                  disabled={opt.disabled}
                  aria-selected={isSelected}
                  className={`cs-dd__option${
                    isSelected ? " is-selected" : ""
                  }`}
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                >
                  <span>{opt.label}</span>
                  {isSelected ? (
                    <i className="bi bi-check2 cs-dd__check" aria-hidden="true" />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
};

export default CustomDropdown;