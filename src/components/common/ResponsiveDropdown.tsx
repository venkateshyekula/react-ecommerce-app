import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import "../../styles/sellerPortal.css";

export interface DropdownOption<T extends string> {
  value: T;
  label: string;
}

interface ResponsiveDropdownProps<T extends string> {
  id?: string;
  label?: string;
  value: T;
  options: DropdownOption<T>[];
  disabled?: boolean;
  isLoading?: boolean;
  placeholder?: string;
  ariaLabel?: string;
  onChange: (value: T) => void;
}

const ResponsiveDropdown = <T extends string>({
  id,
  label,
  value,
  options,
  disabled = false,
  isLoading = false,
  placeholder = "Select...",
  ariaLabel,
  onChange,
}: ResponsiveDropdownProps<T>) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({});
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  const updatePosition = useCallback((): void => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    if (window.innerWidth <= 639) {
      setMenuStyle({});
      return;
    }

    const rect = trigger.getBoundingClientRect();
    const estimatedHeight = Math.min(options.length * 38 + 16, 280);
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward =
      spaceBelow < estimatedHeight && rect.top > estimatedHeight;

    setMenuStyle({
      top: openUpward
        ? Math.max(8, rect.top - estimatedHeight - 4)
        : rect.bottom + 4,
      left: Math.max(8, rect.left),
      minWidth: Math.max(rect.width, 180),
      maxHeight: 280,
      overflowY: "auto",
    });
  }, [options.length]);

  useEffect(() => {
    if (!isOpen) return;

    updatePosition();

    const handlePointerDown = (event: MouseEvent): void => {
      const target = event.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isOpen, updatePosition]);

  const handleSelect = (nextValue: T): void => {
    setIsOpen(false);
    if (nextValue !== value) {
      onChange(nextValue);
    }
  };

  return (
    <div className="myn-dd myn-dd-block">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className={`myn-dd-trigger${isOpen ? " is-open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel ?? label}
        disabled={disabled || isLoading}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className="myn-dd-label">
          {selectedOption?.label ?? placeholder}
        </span>
        {isLoading ? (
          <span
            className="spinner-border spinner-border-sm text-danger"
            aria-hidden="true"
          />
        ) : (
          <i className="bi bi-chevron-down myn-dd-caret" aria-hidden="true" />
        )}
      </button>

      {isOpen
        ? createPortal(
            <>
              <div
                className="myn-dd-backdrop"
                aria-hidden="true"
                onClick={() => setIsOpen(false)}
              />

              <ul
                ref={menuRef}
                className="myn-dd-menu"
                role="listbox"
                style={menuStyle}
              >
                <li className="myn-dd-sheet-title" aria-hidden="true">
                  <span>{label ?? "Select Option"}</span>
                  <i className="bi bi-x-lg" onClick={() => setIsOpen(false)} />
                </li>

                {options.map((opt) => {
                  const isSelected = opt.value === value;
                  return (
                    <li
                      key={opt.value}
                      role="option"
                      aria-selected={isSelected}
                    >
                      <button
                        type="button"
                        className={`myn-dd-option${
                          isSelected ? " is-selected" : ""
                        }`}
                        onClick={() => handleSelect(opt.value)}
                      >
                        <span>{opt.label}</span>
                        {isSelected ? (
                          <i
                            className="bi bi-check2 myn-dd-check"
                            aria-hidden="true"
                          />
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>,
            document.body
          )
        : null}
    </div>
  );
};

export default ResponsiveDropdown;