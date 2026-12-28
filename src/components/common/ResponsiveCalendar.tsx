import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface ResponsiveCalendarProps {
  id?: string;
  value: string; // YYYY-MM-DD
  onChange: (nextValue: string) => void;
  placeholder?: string;
  minDate?: string; // YYYY-MM-DD
  maxDate?: string; // YYYY-MM-DD
  disabled?: boolean;
  ariaLabel?: string;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const formatIso = (year: number, monthIndex: number, day: number): string => {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
};

const parseIso = (iso: string): Date | null => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    return null;
  }
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  if (
    dt.getFullYear() !== y ||
    dt.getMonth() !== m - 1 ||
    dt.getDate() !== d
  ) {
    return null;
  }
  return dt;
};

const formatDisplayDate = (iso: string): string => {
  const parsed = parseIso(iso);
  if (!parsed) {
    return "";
  }
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
};

const todayIso = (): string => {
  const now = new Date();
  return formatIso(now.getFullYear(), now.getMonth(), now.getDate());
};

const ResponsiveCalendar = ({
  id,
  value,
  onChange,
  placeholder = "Select date",
  minDate,
  maxDate,
  disabled = false,
  ariaLabel = "Select date",
}: ResponsiveCalendarProps) => {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth <= 639 : false
  );

  const initialDate = parseIso(value) ?? new Date();
  const [viewYear, setViewYear] = useState<number>(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(initialDate.getMonth());

  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    width: number;
  }>({ top: 0, left: 0, width: 292 });

  const updatePosition = useCallback(() => {
    const mobile = window.innerWidth <= 639;
    setIsMobile(mobile);

    if (mobile || !triggerRef.current) {
      return;
    }

    const rect = triggerRef.current.getBoundingClientRect();
    const popWidth = 296;
    const popHeight = 336;
    const gap = 6;

    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < popHeight && rect.top > popHeight;
    const top = openUpward
      ? Math.max(8, rect.top - popHeight - gap)
      : Math.min(window.innerHeight - popHeight - 8, rect.bottom + gap);

    let left = rect.left;
    if (left + popWidth > window.innerWidth - 10) {
      left = Math.max(10, window.innerWidth - popWidth - 10);
    }

    setCoords({ top, left, width: popWidth });
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const anchor = parseIso(value) ?? new Date();
    setViewYear(anchor.getFullYear());
    setViewMonth(anchor.getMonth());
    updatePosition();

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    const handleReposition = () => updatePosition();

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [isOpen, value, updatePosition]);

  const calendarDays = useMemo(() => {
    const firstDayWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ iso: string; day: number } | null> = [];

    for (let i = 0; i < firstDayWeekday; i += 1) {
      cells.push(null);
    }

    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push({ iso: formatIso(viewYear, viewMonth, d), day: d });
    }

    return cells;
  }, [viewYear, viewMonth]);

  const monthHeading = useMemo(() => {
    return new Intl.DateTimeFormat("en-IN", {
      month: "long",
      year: "numeric",
    }).format(new Date(viewYear, viewMonth, 1));
  }, [viewYear, viewMonth]);

  const isDateDisabled = (iso: string): boolean => {
    if (minDate && iso < minDate) return true;
    if (maxDate && iso > maxDate) return true;
    return false;
  };

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const currentToday = todayIso();

  const handleSelectDate = (iso: string) => {
    if (isDateDisabled(iso)) {
      return;
    }
    onChange(iso);
    setIsOpen(false);
  };

  const calendarPanel = (
    <div
      ref={popoverRef}
      className={`myn-cal-popover ${isMobile ? "is-mobile" : ""}`}
      style={
        isMobile
          ? undefined
          : {
              position: "fixed",
              top: coords.top,
              left: coords.left,
              width: coords.width,
            }
      }
      role="dialog"
      aria-label={ariaLabel}
    >
      <div className="myn-cal-head">
        <button
          type="button"
          className="myn-cal-nav-btn"
          onClick={goPrevMonth}
          aria-label="Previous month"
        >
          <i className="bi bi-chevron-left" aria-hidden="true" />
        </button>

        <strong className="myn-cal-month">{monthHeading}</strong>

        <button
          type="button"
          className="myn-cal-nav-btn"
          onClick={goNextMonth}
          aria-label="Next month"
        >
          <i className="bi bi-chevron-right" aria-hidden="true" />
        </button>
      </div>

      <div className="myn-cal-weekdays">
        {WEEKDAYS.map((wd) => (
          <span key={wd} className="myn-cal-weekday">
            {wd}
          </span>
        ))}
      </div>

      <div className="myn-cal-grid">
        {calendarDays.map((cell, index) => {
          if (!cell) {
            return <span key={`empty-${index}`} className="myn-cal-empty" />;
          }

          const isSelected = cell.iso === value;
          const isToday = cell.iso === currentToday;
          const dayDisabled = isDateDisabled(cell.iso);

          return (
            <button
              key={cell.iso}
              type="button"
              disabled={dayDisabled}
              className={`myn-cal-day ${isSelected ? "is-selected" : ""} ${
                isToday ? "is-today" : ""
              }`}
              onClick={() => handleSelectDate(cell.iso)}
            >
              {cell.day}
            </button>
          );
        })}
      </div>

      <div className="myn-cal-foot">
        <button
          type="button"
          className="myn-cal-foot-btn"
          onClick={() => {
            onChange("");
            setIsOpen(false);
          }}
        >
          Clear
        </button>

        <button
          type="button"
          className="myn-cal-foot-btn is-primary"
          disabled={isDateDisabled(currentToday)}
          onClick={() => handleSelectDate(currentToday)}
        >
          Today
        </button>
      </div>
    </div>
  );

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        className={`myn-cal-trigger ${isOpen ? "is-open" : ""} ${
          value ? "" : "is-placeholder"
        }`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
      >
        <span>{value ? formatDisplayDate(value) : placeholder}</span>
        <i className="bi bi-calendar3" aria-hidden="true" />
      </button>

      {isOpen && typeof document !== "undefined"
        ? createPortal(
            isMobile ? (
              <div
                className="myn-cal-backdrop"
                onClick={(event) => {
                  if (event.target === event.currentTarget) {
                    setIsOpen(false);
                  }
                }}
              >
                {calendarPanel}
              </div>
            ) : (
              calendarPanel
            ),
            document.body
          )
        : null}
    </>
  );
};

export default ResponsiveCalendar;