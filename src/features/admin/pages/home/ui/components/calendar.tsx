import { useEffect, useState, useCallback } from "react";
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
<<<<<<< HEAD
import { EmployeeFilter } from "./filters/filterEmployees";
import { IGetEmployeesResponse } from "../../../employees/services/models/employees";
import sessionStorageUtils from "@/shared/lib/utils/sessionStorage";
import { STORAGE_KEYS } from "@/shared/constants/enums/keys";
=======

import { EmployeeFilter } from "./filter/filterEmloyees";
import { IGetEmployeesResponse } from "../../../employees/services/models/employees"; 
>>>>>>> c64fab34f290ac156974281337bd6dd4fd5cd712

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

  // بارگذاری اولیه از session storage
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<
    number | undefined
  >(() => {
    const savedEmployeeId = sessionStorageUtils.getItem(
      STORAGE_KEYS.SELECTED_EMPLOYEE_ID
    );
    return savedEmployeeId ?? undefined;
  });

  const [employees, setEmployees] = useState<IGetEmployeesResponse | null>(
    null
  );

  // تابع برای دریافت فعالیت‌ها بر اساس employeeId
  const fetchActivities = useCallback(() => {
    const employeeId = selectedEmployeeId ?? userInfo?.employeeId;
    return getCustomerActivitiesDate({ EmployeeId: employeeId }, {});
  }, [selectedEmployeeId, userInfo?.employeeId]);

  const { isPending, onSubmit: getActivitiesDate } = useAbortableCall<string[]>(
<<<<<<< HEAD
    async () => {
      const { data } = await fetchActivities();
=======
    async ({ signal }) => {
      const { data } = await getCustomerActivitiesDate(
        { EmployeeId: userInfo?.employeeId || undefined },
        { signal }
      );
>>>>>>> c64fab34f290ac156974281337bd6dd4fd5cd712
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

<<<<<<< HEAD
  const { isPending: pendToGetEmployees, onSubmit: getEmployeesList } =
    useAbortableCall(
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

  // مدیریت تغییر فیلتر کارمند + ذخیره در session storage
  const handleEmployeeSelect = useCallback((employeeId: number | undefined) => {
    setSelectedEmployeeId(employeeId);

    // ذخیره در session storage
    if (employeeId !== undefined) {
      sessionStorageUtils.setItem(
        STORAGE_KEYS.SELECTED_EMPLOYEE_ID,
        employeeId
      );
    } else {
      sessionStorageUtils.removeItem(STORAGE_KEYS.SELECTED_EMPLOYEE_ID);
    }
  }, []);

  // وقتی employeeId تغییر کرد، داده‌ها را مجدداً دریافت کن
  useEffect(() => {
    getActivitiesDate();
  }, [selectedEmployeeId]);

  useEffect(() => {
    getEmployeesList();
  }, []);
=======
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
>>>>>>> c64fab34f290ac156974281337bd6dd4fd5cd712

  const handleClick = (date: string) => {
    const mDate = moment(date);
    const isoDate = mDate.format("YYYY-MM-DD");
    const persianDisplayDate = mDate.locale("fa").format("YYYY/MM/DD");
<<<<<<< HEAD
    const employeeId = selectedEmployeeId ?? userInfo?.employeeId;
    const path = `${
      EmployeeRoutes.CustomerActivities
    }?completionTime=${encodeURIComponent(isoDate)}&EmployeeId=${employeeId}`;
=======
    const path = `${EmployeeRoutes.CustomerActivities}?completionTime=${encodeURIComponent(isoDate)}&EmployeeId=${userInfo?.employeeId}`;
>>>>>>> c64fab34f290ac156974281337bd6dd4fd5cd712
    console.log("ISO Date for URL:", isoDate);
    console.log("Persian Date for UI:", persianDisplayDate);
    onNavigate({
      title: EmployeeRoutesLabel[EmployeeRoutes.CustomerActivities],
      path,
    });
  };

<<<<<<< HEAD
  return (
    <CustomerActivitiesProvider>
      <Card
        title="فعالیت ‌های"
        className="size-full"
        filter={
          <EmployeeFilter
            isLoading={pendToGetEmployees}
            employeesData={employees}
            onSelect={handleEmployeeSelect}
            selectedEmployeeId={selectedEmployeeId}
          />
        }
        actions={<CalendarActions />}
      >
=======
  useEffect(() => {
    getActivitiesDate();
    getEmployeesList();
  }, []);

  return (
    <CustomerActivitiesProvider>
      <Card title="فعالیت ‌های من" className="size-full " filter={<EmployeeFilter />} actions={<CalendarActions />}>
>>>>>>> c64fab34f290ac156974281337bd6dd4fd5cd712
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
<<<<<<< HEAD
                const normalizedDate =
                  moment(selectedDate).format("YYYY-MM-DD");
=======
                const normalizedDate = moment(selectedDate).format("YYYY-MM-DD");
>>>>>>> c64fab34f290ac156974281337bd6dd4fd5cd712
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