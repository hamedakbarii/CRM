import { useEffect, useState } from "react";
import moment from "jalali-moment";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getCustomerActivitiesDate } from "@/shared/services";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { getEmployees } from "../../../employees/services";
import { Card } from "@/shared/ui/card";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";
import { ICONS } from "@/shared/constants/icons";
import "./styles/calendar.css";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { CalendarActions } from "./actions/calendarAction";
import { CustomerActivitiesProvider } from "@/shared/modules/customerActivities/ui/context";

import { EmployeeFilter } from "./filter/filterEmloyees";
import { IGetEmployeesResponse } from "../../../employees/services/models/employees"; 

interface IHighlightedDay {
  date: Date;
  count: number;
}

const Calendar = () => {
  const { userInfo } = useAppSelector((s) => s.user);
  const {
    handlers: { onNavigate },
  } = useTabCtx();
  
  const [highlightedDays, setHighlightedDays] = useState<IHighlightedDay[]>([]);
  
 
  const [employees, setEmployees] = useState<IGetEmployeesResponse | null>(null);

  const { isPending, onSubmit: getActivitiesDate } = useAbortableCall<string[]>(
    async ({ signal }) => {
      const { data } = await getCustomerActivitiesDate(
        { EmployeeId: userInfo?.employeeId || undefined },
        { signal }
      );
      if (!data) {
        setHighlightedDays([]);
        return;
      }
      return data;
    },
    (data) => {
      if (!data || data.length === 0) return setHighlightedDays([]);
      const groupedByDate = data.reduce((acc, date) => {
        const normalizedDate = moment(date).format("YYYY-MM-DD");
        acc[normalizedDate] = (acc[normalizedDate] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      const result = Object.entries(groupedByDate).map(([date, count]) => ({
        date: new Date(date),
        count,
      }));
      setHighlightedDays(result);
    },
    (error) => console.log("ERROR_IN_GETTING_CUSTOMER_ACTIVITIES_DATE", error)
  );

  const { isPending: pendToGetEmployees, onSubmit: getEmployeesList } = useAbortableCall(
    async ({ signal }) => {
      const { data } = await getEmployees({}, { signal });
      if (!data) {
        setEmployees(null);
        return;
      } 
      setEmployees(data);
      return data;
    },
    (error) => console.log("ERROR_IN_GETTING_EMPLOYEES", error)
  );

  const handleClick = (date: string) => {
    const mDate = moment(date);
    const isoDate = mDate.format("YYYY-MM-DD");
    const persianDisplayDate = mDate.locale("fa").format("YYYY/MM/DD");
    const path = `${EmployeeRoutes.CustomerActivities}?completionTime=${encodeURIComponent(isoDate)}&EmployeeId=${userInfo?.employeeId}`;
    console.log("ISO Date for URL:", isoDate);
    console.log("Persian Date for UI:", persianDisplayDate);
    onNavigate({
      title: EmployeeRoutesLabel[EmployeeRoutes.CustomerActivities],
      path,
    });
  };

  useEffect(() => {
    getActivitiesDate();
    getEmployeesList();
  }, []);

  return (
    <CustomerActivitiesProvider>
      <Card title="فعالیت ‌های من" className="size-full " filter={<EmployeeFilter />} actions={<CalendarActions />}>
        {isPending ? (
          <div className="size-full flex items-center justify-center h-[calc(100vh-200px)] gap-2">
            <ICONS.Loader className="size-5 animate-spin" />
            در حال دریافت اطلاعات فعالیت...
          </div>
        ) : (
          <>
            <FullCalendar
              headerToolbar={{
                left: "today",
                center: "title",
                right: "prev next",
              }}
              buttonText={{
                today: "امروز",
                month: "ماه",
                week: "هفته",
                day: "روز",
                list: "لیست",
                next: "بعد",
                prev: "قبل",
                prevYear: "سال قبل",
                nextYear: "سال بعد",
              }}
              eventClick={(e) => {
                const selectedDate = e.event._instance?.range.start;
                if (!selectedDate) return;
                const normalizedDate = moment(selectedDate).format("YYYY-MM-DD");
                handleClick(normalizedDate);
              }}
              dateClick={(e) => {
                handleClick(e.dateStr);
              }}
              height={"100%"}
              plugins={[dayGridPlugin, interactionPlugin]}
              locale={"fa"}
              events={highlightedDays.map((d) => ({
                date: d.date,
                className: "!bg-primary",
                title: `(${d.count.toLocaleString("fa-IR")})`,
                allDay: true,
              }))}
              firstDay={6}
              direction="rtl"
            />
          </>
        )}
      </Card>
    </CustomerActivitiesProvider>
  );
};

export default Calendar;