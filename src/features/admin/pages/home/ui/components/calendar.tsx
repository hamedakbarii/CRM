import { useEffect, useState } from "react";
import { Stack } from "@mui/material";
import moment from "jalali-moment";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getCustomerActivitiesDate } from "@/shared/services";
import { utils } from "@hassanmojab/react-modern-calendar-datepicker";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";

import { CalendarUI } from "@/shared/ui/calendar";
import CustomerActivities from "@/shared/modules/customerActivities/ui";
import { Card } from "@/shared/ui/card";

import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";
import { ICONS } from "@/shared/constants/icons";

const today = utils("fa").getToday();
const startYear = today.year;
const endYear = today.year + 2;

export const Calendar = () => {
  const { userInfo } = useAppSelector((s) => s.user);

  const [highlightedDays, setHighlightedDays] = useState<string[]>([]);
  const [selectedDay, setSelectedDay] = useState<DayValue>(null);

  const { isPending, onSubmit: getActivitiesDate } = useAbortableCall<string[]>(
    async ({ signal }) => {
      const { data } = await getCustomerActivitiesDate(
        {},
        {
          signal,
        }
      );
      if (!data) {
        setHighlightedDays([]);
        return;
      }
      return data;
    },
    (data) => {
      if (!data || data.length === 0) return setHighlightedDays([]);
      const formattedDates: string[] = [];
      data.forEach((date) => {
        const formatted = moment(date).locale("fa").format("YYYY-MM-DD");
        formattedDates.push(formatted);
      });

      if (formattedDates.length > 0) {
        const [year, month, day] = formattedDates[0]
          .split("-")
          .map((n) => Number(n));
        const selectedDay = {
          year,
          month,
          day,
        };
        setSelectedDay(selectedDay);
      }

      setHighlightedDays(formattedDates);
    },
    (error) => console.log("ERROR_IN_GETTING_CUSTOMER_ACTIVITIES_DATE", error)
  );

  useEffect(() => {
    getActivitiesDate();
  }, []);

  return (
    <Card title="فعالیت ‌های من" className="size-full">
      {isPending ? (
        <div className="size-full flex items-center justify-center h-[calc(100vh-200px)] gap-2">
          <ICONS.Loader className="size-5 animate-spin" />
          در حال دریافت اطلاعات فعالیت...
        </div>
      ) : (
        <>
          <Stack className="justify-center items-center">
            <CalendarUI
              minimumDate={today}
              selectorStartingYear={startYear}
              selectorEndingYear={endYear}
              value={selectedDay}
              onChange={(v) => setSelectedDay(v)}
              highLightedDays={highlightedDays}
            />
          </Stack>
          <hr className="my-2 text-gray-200 w-full" />

          <Stack className="size-full max-h-56">
            <CustomerActivities
              completionTime={selectedDay}
              employeeId={userInfo?.employeeId ?? undefined}
            />
          </Stack>
        </>
      )}
    </Card>
  );
};
