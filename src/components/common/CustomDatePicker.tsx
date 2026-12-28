import { useEffect, useMemo, useRef, useState } from "react";

interface CustomDatePickerProps {
  id?: string;
  value: string; // YYYY-MM-DD
  minDate?: string; // YYYY-MM-DD
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = [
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
  "December"
];

const pad2 = (n: number): string => String(n).padStart(2, "0");

const toDateString = (year: number, monthIndex: number, day: number): string =>
  `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;

const parseDateString = (
  value: string
): { year: number; monthIndex: number; day: number } | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }

  return {
    year: Number(match[1]),
    monthIndex: Number(match[2]) - 1,
    day: Number(match[3])
  };
};

const formatDisplayDate = (value: string): string => {
  const parsed = parseDateString(value);
  if (!parsed) {
    return "";
  }

  const date = new Date(parsed.year, parsed.monthIndex, parsed.day);
  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};

const CustomDatePicker = ({
  id,
  value,
  minDate,
  onChange,
  placeholder = "Select pickup date",
  disabled = false,
  ariaLabel = "Select date"
}: CustomDatePickerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const todayStr = useMemo(() => {
    const now = new Date();
    return toDateString(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const initialAnchor = useMemo(() => {
    const parsedValue = parseDateString(value);
    if (parsedValue) {
      return { year: parsedValue.year, monthIndex: parsedValue.monthIndex };
    }

    const parsedMin = minDate ? parseDateString(minDate) : null;
    if (parsedMin) {
      return { year: parsedMin.year, monthIndex: parsedMin.monthIndex };
    }

    const now = new Date();
    return { year: now.getFullYear(), monthIndex: now.getMonth() };
  }, [value, minDate]);

  const [viewYear, setViewYear] = useState<number>(initialAnchor.year);
  const [viewMonth, setViewMonth] = useState<number>(initialAnchor.monthIndex);

  useEffect(() => {
    if (isOpen) {
      setViewYear(initialAnchor.year);
      setViewMonth(initialAnchor.monthIndex);
    }
  }, [isOpen, initialAnchor.year, initialAnchor.monthIndex]);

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

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number; dateStr: string } | null> = [];

    for (let i = 0; i < firstDayOfWeek; i += 1) {
      cells.push(null);
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push({
        day,
        dateStr: toDateString(viewYear, viewMonth, day)
      });
    }

    return cells;
  }, [viewYear, viewMonth]);

  const goPrevMonth = (): void => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = (): void => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const isDateDisabled = (dateStr: string): boolean => {
    if (!minDate) {
      return false;
    }
    return dateStr < minDate;
  };

  const canSelectToday = !isDateDisabled(todayStr);
  const displayValue = formatDisplayDate(value);

  return (
    <div
      className={`cs-dp${disabled ? " is-disabled" : ""}`}
      ref={rootRef}
    >
      <button
        id={id}
        type="button"
        disabled={disabled}
        className={`cs-dp__trigger${isOpen ? " is-open" : ""}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
      >
        <span className="cs-dp__left">
          <i className="bi bi-calendar3 cs-dp__icon" aria-hidden="true" />
          <span
            className={`cs-dp__label${!displayValue ? " is-placeholder" : ""}`}
          >
            {displayValue || placeholder}
          </span>
        </span>
        <i
          className={`bi bi-chevron-down cs-dp__chevron${
            isOpen ? " is-open" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen ? (
        <div
          className="cs-dp__popover"
          role="dialog"
          aria-label="Choose pickup date"
        >
          <div className="cs-dp__header">
            <button
              type="button"
              className="cs-dp__nav"
              onClick={goPrevMonth}
              aria-label="Previous month"
            >
              <i className="bi bi-chevron-left" aria-hidden="true" />
            </button>

            <span className="cs-dp__month-label">
              {MONTHS[viewMonth]} {viewYear}
            </span>

            <button
              type="button"
              className="cs-dp__nav"
              onClick={goNextMonth}
              aria-label="Next month"
            >
              <i className="bi bi-chevron-right" aria-hidden="true" />
            </button>
          </div>

          <div className="cs-dp__weekdays" aria-hidden="true">
            {WEEKDAYS.map((wd) => (
              <span key={wd} className="cs-dp__weekday">
                {wd}
              </span>
            ))}
          </div>

          <div className="cs-dp__grid" role="grid">
            {calendarCells.map((cell, index) => {
              if (!cell) {
                return <span key={`empty-${index}`} className="cs-dp__blank" />;
              }

              const isDisabled = isDateDisabled(cell.dateStr);
              const isSelected = cell.dateStr === value;
              const isToday = cell.dateStr === todayStr;

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  disabled={isDisabled}
                  aria-pressed={isSelected}
                  className={`cs-dp__day${isSelected ? " is-selected" : ""}${
                    isToday ? " is-today" : ""
                  }`}
                  onClick={() => {
                    onChange(cell.dateStr);
                    setIsOpen(false);
                  }}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          <div className="cs-dp__footer">
            <button
              type="button"
              className="cs-dp__foot-btn"
              disabled={!value}
              onClick={() => {
                onChange("");
                setIsOpen(false);
              }}
            >
              Clear
            </button>
            <button
              type="button"
              className="cs-dp__foot-btn cs-dp__foot-btn--today"
              disabled={!canSelectToday}
              onClick={() => {
                onChange(todayStr);
                setIsOpen(false);
              }}
            >
              Today
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default CustomDatePicker;