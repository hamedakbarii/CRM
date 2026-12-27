import {
  memo,
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { useNavigate, useLocation } from "react-router-dom";
import moment from "jalali-moment";
import { IconButton } from "@mui/material";

import DatePicker, {
  Calendar,
  utils,
  Day,
  DayRange,
  DayValue,
} from "@hassanmojab/react-modern-calendar-datepicker";

import { cn } from "@/shared/lib/utils/cn";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

import { TextFieldUI } from "../textFieldUI";
import { ButtonUI } from "../buttonUI";

import { ICONS } from "@/shared/constants/icons";
import "@hassanmojab/react-modern-calendar-datepicker/lib/DatePicker.css";
import "./css/index.css";

export type PickerValue = {
  single: DayValue;
  multiple: Day[];
  range: DayRange;
};

export type PickerMode = keyof PickerValue;

export interface DateRangePickerUIProps {
  value?: PickerValue[PickerMode];
  mode: PickerMode;
  onChange?: (value: PickerValue[PickerMode]) => void;
  maximumDate?: Day;
  updateUrl?: boolean;
  queryKeys?: {
    from: string;
    upTo: string;
  };
  label?: string;
  minimummDate?: Day;
  fullWidth?: boolean;
  placeholder?: string | null;
  disabled?: boolean;
  required?: boolean;
  calendarPopperPosition?: "auto" | "top" | "bottom";
  portal?: boolean;
}

// تابع کمکی برای مقایسه عمقی دو مقدار تاریخ
const isSameDayValue = (a: any, b: any): boolean => {
  if (a === b) return true;
  if (!a || !b) return false;

  // برای حالت single
  if (a.year !== undefined && b.year !== undefined) {
    return a.year === b.year && a.month === b.month && a.day === b.day;
  }

  // برای حالت range
  if (a.from !== undefined && b.from !== undefined) {
    const fromSame = isSameDayValue(a.from, b.from);
    const toSame = isSameDayValue(a.to, b.to);
    return fromSame && toSame;
  }

  // برای حالت multiple (array)
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((item, index) => isSameDayValue(item, b[index]));
  }

  return false;
};

export const DatePickerUI = memo(
  ({
    value,
    onChange,
    maximumDate,
    minimummDate,
    updateUrl,
    queryKeys,
    mode,
    label,
    fullWidth,
    placeholder = "تاریخ",
    disabled,
    required,
    calendarPopperPosition,
    portal,
  }: DateRangePickerUIProps) => {
    const navigate = useNavigate();
    const location = useLocation();

    const isComponentUsedInCorrectWay =
      (!!updateUrl && !!queryKeys) ||
      (value !== undefined && onChange !== undefined);

    const generateDefaultValue = () => {
      switch (mode) {
        case "multiple":
          return [];
        case "range":
          return { from: null, to: null };
        default:
          return null;
      }
    };

    const [selectedValue, setSelectedValue] = useState<PickerValue[PickerMode]>(
      value ?? generateDefaultValue(),
    );

    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const isMounted = useRef(false);
    const prevValueRef = useRef(value);

    const [calendarOpen, setCalendarOpen] = useState(false);
    const [calendarPosition, setCalendarPosition] = useState<{
      top: number;
      left: number;
    } | null>(null);
    const calendarAnchorRef = useRef<HTMLDivElement>(null);
    const calendarPopperRef = useRef<HTMLDivElement>(null);

    const updatePortalPosition = useEffectEvent(() => {
      const anchor = calendarAnchorRef.current;
      if (!anchor) return;

      const rect = anchor.getBoundingClientRect();
      const popper = calendarPopperRef.current;
      const popperHeight = popper?.offsetHeight ?? 420;
      const popperWidth = popper?.offsetWidth ?? 330;
      const gap = 8;

      const spaceBelow = window.innerHeight - rect.bottom - gap;
      const spaceAbove = rect.top - gap;

      let top = rect.bottom + gap;
      if (spaceBelow < popperHeight && spaceAbove > spaceBelow) {
        top = Math.max(gap, rect.top - gap - popperHeight);
      }

      let left = rect.right - popperWidth;
      left = Math.min(
        Math.max(gap, left),
        Math.max(gap, window.innerWidth - popperWidth - gap),
      );

      setCalendarPosition({ top, left });
    });

    useEffect(() => {
      if (disabled) setCalendarOpen(false);
    }, [disabled]);

    useEffect(() => {
      if (!calendarOpen) return;

      const handleMouseDown = (event: MouseEvent) => {
        const target = event.target as Node;
        if (calendarAnchorRef.current?.contains(target)) return;
        if (calendarPopperRef.current?.contains(target)) return;
        setCalendarOpen(false);
      };

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") setCalendarOpen(false);
      };

      const handleReposition = () => {
        const rect = calendarAnchorRef.current?.getBoundingClientRect();
        if (!rect || rect.bottom < 0 || rect.top > window.innerHeight) {
          setCalendarOpen(false);
          return;
        }
        updatePortalPosition();
      };

      document.addEventListener("mousedown", handleMouseDown, true);
      document.addEventListener("keydown", handleKeyDown);
      window.addEventListener("scroll", handleReposition, true);
      window.addEventListener("resize", handleReposition);

      return () => {
        document.removeEventListener("mousedown", handleMouseDown, true);
        document.removeEventListener("keydown", handleKeyDown);
        window.removeEventListener("scroll", handleReposition, true);
        window.removeEventListener("resize", handleReposition);
      };
    }, [calendarOpen]);

    useLayoutEffect(() => {
      if (calendarOpen) updatePortalPosition();
    }, [calendarOpen]);

    const handleToday = useCallback(() => {
      const today = utils("fa").getToday();

      if (mode === "single") {
        setSelectedValue(today);
      } else if (mode === "range") {
        setSelectedValue({ from: today, to: today });
      }
    }, [mode]);

    const onClear = useCallback(() => {
      if (mode === "single") setSelectedValue(null);
      else if (mode === "multiple") setSelectedValue([]);
      else setSelectedValue({ from: null, to: null });
    }, [mode]);

    const onValueChange = useEffectEvent(
      (newValue: PickerValue[PickerMode]) => {
       
        if (!isSameDayValue(selectedValue, newValue)) {
          setSelectedValue(newValue);
        }
      },
    );

    useEffect(() => {
      if (!isMounted.current) {
        isMounted.current = true;
        return;
      }

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      timerRef.current = setTimeout(() => {

        if (onChange && !isSameDayValue(prevValueRef.current, selectedValue)) {
          onChange(selectedValue);
          prevValueRef.current = selectedValue;
        }

        if (updateUrl && queryKeys && mode === "range") {
          const params = new URLSearchParams(location.search);
          const range = selectedValue as DayRange;

          if (range?.from && range?.to) {
            const fromStr = moment
              .from(
                `${range.from.year}/${range.from.month}/${range.from.day}`,
                "fa",
                "YYYY/MM/DD",
              )
              .format("YYYY-MM-DD");

            const toStr = moment
              .from(
                `${range.to.year}/${range.to.month}/${range.to.day}`,
                "fa",
                "YYYY/MM/DD",
              )
              .format("YYYY-MM-DD");

            params.set(queryKeys.from, fromStr);
            params.set(queryKeys.upTo, toStr);
          } else {
            params.delete(queryKeys.from);
            params.delete(queryKeys.upTo);
          }

          navigate(
            {
              pathname: location.pathname,
              search: params.toString(),
            },
            { replace: true },
          );
        }
      }, 500);

      return () => {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }
      };
    }, [selectedValue]);

    useEffect(() => {

      if (value !== undefined && !isSameDayValue(value, selectedValue)) {
        onValueChange(value);
      }
    }, [value]);

    const showClear =
      (mode === "single" && selectedValue !== null) ||
      (mode === "range" &&
        (selectedValue as DayRange)?.from &&
        (selectedValue as DayRange)?.to) ||
      (mode === "multiple" && (selectedValue as Day[])?.length > 0);

    const rangeValue = selectedValue as DayRange;
    const formattedRangeValue =
      rangeValue?.from && rangeValue?.to
        ? `${toPersianDigits(rangeValue.from.year)}/${toPersianDigits(
            rangeValue.from.month,
          )}/${toPersianDigits(rangeValue.from.day)} - ${toPersianDigits(
            rangeValue.to.year,
          )}/${toPersianDigits(rangeValue.to.month)}/${toPersianDigits(
            rangeValue.to.day,
          )}`
        : "";

    if (!isComponentUsedInCorrectWay) {
      console.warn("DatePickerUI is being used incorrectly!");
    }

    return (
      <div
        className={cn(
          "relative flex flex-col h-fit",
          fullWidth ? "w-full" : "w-full lg:w-fit",
        )}
      >
        {/* SINGLE MODE */}
        {mode === "single" && (
          <DatePicker
            value={selectedValue as DayValue}
            onChange={(val) => {

              if (!isSameDayValue(selectedValue, val)) {
                setSelectedValue(val);
              }
            }}
            locale="fa"
            maximumDate={maximumDate}
            minimumDate={minimummDate}
            inputPlaceholder={placeholder || ""}
            colorPrimary="#3b82f6"
            colorPrimaryLight="#e7f3ff"
            calendarPopperPosition={calendarPopperPosition}
            wrapperClassName="relative"
            inputClassName="w-full text-start bg-transparent text-base disabled:cursor-not-allowed outline-none text-gray-600 rounded py-2 border-gray-400/70 placeholder:text-gray-500 hover:border-black focus:border-gray-400"
            shouldHighlightWeekends
            renderInput={(props) => {
              const date = selectedValue as DayValue;

              const formattedValue = date
                ? `${toPersianDigits(date.year)}/${toPersianDigits(
                    date.month,
                  )}/${toPersianDigits(date.day)}`
                : "";

              return (
                // @ts-expect-error -- react-modern-calendar-datepicker renderInput types are incompatible with TextFieldUI props
                <TextFieldUI
                  {...props}
                  disabled={disabled}
                  label={label}
                  value={formattedValue}
                  slotProps={{ input: { autoComplete: "off" } }}
                  className="!z-10 w-full"
                  required={required}
                />
              );
            }}
            renderFooter={() => (
              <div className="flex items-center justify-center !pb-4 !-mt-5">
                <ButtonUI onClick={handleToday} className="!bg-primary">
                  امروز
                </ButtonUI>
              </div>
            )}
          />
        )}

        {/* RANGE MODE */}
        {mode === "range" && !portal && (
          <DatePicker
            value={selectedValue as DayRange}
            onChange={(val) => {
  
              if (!isSameDayValue(selectedValue, val)) {
                setSelectedValue(val);
              }
            }}
            locale="fa"
            maximumDate={maximumDate}
            minimumDate={minimummDate}
            inputPlaceholder={placeholder || ""}
            colorPrimary="#3b82f6"
            colorPrimaryLight="#e7f3ff"
            calendarPopperPosition={calendarPopperPosition}
            wrapperClassName="relative"
            inputClassName="!w-full !bg-transparent !text-base disabled:cursor-not-allowed outline-none !text-gray-600 rounded !py-2 !border-gray-400/70 placeholder:!text-gray-500 hover:!border-black focus:!border-gray-400"
            shouldHighlightWeekends
            renderInput={(props) => {
              const range = selectedValue as DayRange;

              const formattedValue =
                range?.from && range?.to
                  ? `${toPersianDigits(range.from.year)}/${toPersianDigits(
                      range.from.month,
                    )}/${toPersianDigits(range.from.day)} - ${toPersianDigits(
                      range.to.year,
                    )}/${toPersianDigits(range.to.month)}/${toPersianDigits(
                      range.to.day,
                    )}`
                  : "";

              return (
                // @ts-expect-error -- react-modern-calendar-datepicker renderInput types are incompatible with TextFieldUI props
                <TextFieldUI
                  {...props}
                  disabled={disabled}
                  label={label}
                  value={formattedValue}
                  slotProps={{ input: { autoComplete: "off" } }}
                  className="!z-10 w-full"
                />
              );
            }}
            renderFooter={() => (
              <div className="flex items-center justify-center !pb-4 !-mt-5">
                <ButtonUI onClick={handleToday} className="!bg-primary">
                  امروز
                </ButtonUI>
              </div>
            )}
          />
        )}

        {/* RANGE MODE (PORTAL) */}
        {mode === "range" && portal && (
          <>
            <div
              ref={calendarAnchorRef}
              onClick={() => {
                if (!disabled) setCalendarOpen((prev) => !prev);
              }}
              className="w-full cursor-pointer"
            >
              <TextFieldUI
                disabled={disabled}
                label={label}
                value={formattedRangeValue}
                required={required}
                slotProps={{ input: { autoComplete: "off", readOnly: true } }}
                className="!z-10 w-full"
              />
            </div>

            {calendarOpen &&
              createPortal(
                <div
                  ref={calendarPopperRef}
                  className="fixed z-[9999]"
                  style={{
                    top: calendarPosition?.top ?? -9999,
                    left: calendarPosition?.left ?? -9999,
                    visibility: calendarPosition ? "visible" : "hidden",
                  }}
                >
                  <Calendar
                    value={selectedValue as DayRange}
                    onChange={(val) => {
                      if (!isSameDayValue(selectedValue, val)) {
                        setSelectedValue(val);
                      }
                      if (val.from && val.to) setCalendarOpen(false);
                    }}
                    locale="fa"
                    maximumDate={maximumDate}
                    minimumDate={minimummDate}
                    colorPrimary="#3b82f6"
                    colorPrimaryLight="#e7f3ff"
                    slideAnimationDuration="0.4s"
                    calendarClassName=""
                    calendarTodayClassName=""
                    calendarSelectedDayClassName=""
                    calendarRangeStartClassName=""
                    calendarRangeBetweenClassName=""
                    calendarRangeEndClassName=""
                    disabledDays={[]}
                    onDisabledDayError={() => {}}
                    customDaysClassName={[]}
                    shouldHighlightWeekends
                    renderFooter={() => (
                      <div className="flex items-center justify-center !pb-4 !-mt-5">
                        <ButtonUI onClick={handleToday} className="!bg-primary">
                          امروز
                        </ButtonUI>
                      </div>
                    )}
                  />
                </div>,
                document.body,
              )}
          </>
        )}

        {/* MULTIPLE MODE */}
        {mode === "multiple" && (
          <DatePicker
            value={selectedValue as Day[]}
            onChange={(val) => {

              if (!isSameDayValue(selectedValue, val)) {
                setSelectedValue(val);
              }
            }}
            locale="fa"
            minimumDate={minimummDate}
            maximumDate={maximumDate}
            inputPlaceholder={placeholder || ""}
            colorPrimary="#3b82f6"
            colorPrimaryLight="#e7f3ff"
            calendarPopperPosition={calendarPopperPosition}
            wrapperClassName="relative"
            inputClassName="!w-full !text-start !bg-transparent !text-base disabled:cursor-not-allowed outline-none !text-gray-600 rounded !py-2 !border-gray-400/70 placeholder:!text-gray-500 hover:!border-black focus"
            shouldHighlightWeekends
          />
        )}

        {showClear && (
          <IconButton
            disabled={disabled}
            onClick={onClear}
            className="!absolute !left-1 !top-1/2 !p-1.5 !-translate-y-1/2 !z-20"
          >
            <ICONS.Close className="size-4.5 text-slate-500" />
          </IconButton>
        )}
      </div>
    );
  },
);
       