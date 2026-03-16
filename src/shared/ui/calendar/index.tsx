import _ from "lodash";
import { useMemo } from "react";
import {
  Calendar,
  CalendarProps,
  Day,
  DayValue,
  utils,
} from "@hassanmojab/react-modern-calendar-datepicker";

import { cn } from "@/shared/lib/utils/cn";

import { ButtonUI } from "../buttonUI";

import "@hassanmojab/react-modern-calendar-datepicker/lib/DatePicker.css";
import styles from "./styles/index.module.css";

interface CalendarUIProps extends CalendarProps<DayValue> {
  /** Date format: YYYY-MM-DD(in Jalali) */
  highLightedDays?: string[];
}

const locale = "fa";

export const CalendarUI = ({ highLightedDays, ...props }: CalendarUIProps) => {
  const handleChange = (day: DayValue) => {
    if (!props.onChange) return;

    const isEqual = _.isEqual(day, props.value);
    if (isEqual) return props.onChange(null);
    return props.onChange(day);
  };

  const customDaysClassName: (Day & { className: string })[] = useMemo(() => {
    if (!highLightedDays) return [];

    const days = highLightedDays.map((date) => {
      const [year, month, day] = date.split("-").map((item) => +item);

      return {
        year,
        month,
        day,
        className: "border !border-primary !mx-[1px]",
      };
    });
    return days;
  }, [highLightedDays]);

  const handleToday = () => {
    if (!props.onChange) return;

    props.onChange(utils(locale).getToday());
  };

  return (
    <Calendar
      {...props}
      onChange={handleChange}
      shouldHighlightWeekends
      customDaysClassName={customDaysClassName}
      calendarClassName={cn(styles["wrapper"], props.calendarClassName)}
      locale={locale}
      colorPrimary="#3b82f6"
      colorPrimaryLight="#e7f3ff"
      renderFooter={() => (
        <div className="flex items-center justify-center !pb-4 !-mt-5">
          <ButtonUI
            onClick={handleToday}
            className="!bg-primary hover:!bg-primary/90"
          >
            امروز
          </ButtonUI>
        </div>
      )}
    />
  );
};
