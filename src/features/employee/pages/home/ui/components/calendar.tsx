import { useEffect, useState, useCallback } from "react";
import moment from "jalali-moment";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getCustomerActivitiesDate } from "@/shared/services";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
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
import { EmployeeFilter } from "@/features/admin/pages/home/ui/components/filters/filterEmployees";
import sessionStorageUtils from "@/shared/lib/utils/sessionStorage";
import { STORAGE_KEYS } from "@/shared/constants/enums/keys";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { getEmployees } from "@/features/admin/pages/employees/services";
import { IGetEmployeesResponse } from "@/features/admin/pages/employees/services/models/employees";

interface IActivityDateData {
  date: string;
  countOpen: number;
  countClose: number;
}

interface IHighlightedDay {
  date: Date;
  countOpen: number;
  countClose: number;
  total: number;
}

const EventContent: React.FC<{
  event: { extendedProps: IHighlightedDay; start: Date };
  onActivityClick: (date: Date, activityStatus: 0 | 1) => void;
}> = ({ event, onActivityClick }) => {
  const { countOpen, countClose } = event.extendedProps;
  const eventDate = event.start;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const eventDateOnly = new Date(eventDate);
  eventDateOnly.setHours(0, 0, 0, 0);

  const isPast = eventDateOnly <= today;

  if (isPast) {
    return (
      <div className="flex items-center justify-center gap-1 w-full h-full">
        {countOpen >= 0 && (
          <button
            type="button"
            className="cursor-pointer"
            title={`فعالیت باز: ${toPersianDigits(countOpen)}`}
            onClick={(clickEvent) => {
              clickEvent.stopPropagation();
              onActivityClick(eventDate, 0);
            }}
          >
            <div className="w-6 h-6 bg-red-500 flex items-center justify-center text-[10px] text-white font-bold">
              {toPersianDigits(countOpen)}
            </div>
          </button>
        )}

        {countClose >= 0 && (
          <button
            type="button"
            className="cursor-pointer"
            title={`فعالیت بسته: ${toPersianDigits(countClose)}`}
            onClick={(clickEvent) => {
              clickEvent.stopPropagation();
              onActivityClick(eventDate, 1);
            }}
          >
            <div className="w-6 h-6 bg-green-500 flex items-center justify-center text-[10px] text-white font-bold">
              {toPersianDigits(countClose)}
            </div>
          </button>
        )}

        {countOpen === 0 && countClose === 0 && (
          <span className="text-[10px] text-gray-400">
            {toPersianDigits(0)}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2 w-full h-full">
      <button
        type="button"
        className="cursor-pointer"
        title={`فعالیت باز: ${toPersianDigits(countOpen)}`}
        onClick={(clickEvent) => {
          clickEvent.stopPropagation();
          onActivityClick(eventDate, 0);
        }}
      >
        <div className="w-6 h-6 bg-gray-400 flex items-center justify-center text-[10px] text-white font-bold">
          {toPersianDigits(countOpen)}
        </div>
      </button>
      <button
        type="button"
        className="cursor-pointer"
        title={`فعالیت بسته: ${toPersianDigits(countClose)}`}
        onClick={(clickEvent) => {
          clickEvent.stopPropagation();
          onActivityClick(eventDate, 1);
        }}
      >
        <div className="w-6 h-6 bg-gray-400 flex items-center justify-center text-[10px] text-white font-bold">
          {toPersianDigits(countClose)}
        </div>
      </button>
    </div>
  );
};

const Calendar = () => {
  const { userInfo } = useAppSelector((s) => s.user);
  const {
    handlers: { onNavigate },
  } = useTabCtx();
  const [highlightedDays, setHighlightedDays] = useState<IHighlightedDay[]>([]);

  const [selectedEmployeeId, setSelectedEmployeeId] = useState<
    number | undefined
  >(() => {
    const savedEmployeeId = sessionStorageUtils.getItem(
      STORAGE_KEYS.SELECTED_EMPLOYEE_ID,
    );
    return savedEmployeeId ?? undefined;
  });

  const [employees, setEmployees] = useState<IGetEmployeesResponse | null>(
    null,
  );

  const hasRequiredRoles = () => {
    const roles = userInfo?.userRoles;
    return roles?.includes(6) && roles?.includes(2);
  };

  const { isPending, onSubmit: getActivitiesDate } = useAbortableCall<
    IActivityDateData[]
  >(
    async () => {
      const employeeId = hasRequiredRoles()
        ? (selectedEmployeeId ?? userInfo?.employeeId)
        : userInfo?.employeeId;

      if (!employeeId) {
        return [];
      }

      const { data } = await getCustomerActivitiesDate({
        EmployeeId: employeeId,
      });

      if (!data || !Array.isArray(data)) {
        return [];
      }

      return data as unknown as IActivityDateData[];
    },
    (data) => {
      if (!data || !Array.isArray(data)) {
        setHighlightedDays([]);
        return;
      }

      const result: IHighlightedDay[] = data.map((item: IActivityDateData) => ({
        date: new Date(item.date),
        countOpen: item.countOpen,
        countClose: item.countClose,
        total: item.countOpen + item.countClose,
      }));

      setHighlightedDays(result);
    },
    (error) => console.log("ERROR_IN_GETTING_CUSTOMER_ACTIVITIES_DATE", error),
  );

  const { isPending: pendToGetEmployees, onSubmit: getEmployeesList } =
    useAbortableCall(
      async () => {
        const { data } = await getEmployees({});
        if (!data) {
          setEmployees(null);
          return;
        }
        setEmployees(data);
        return data;
      },
      (error) => console.log("ERROR_IN_GETTING_EMPLOYEES", error),
    );

  const handleEmployeeSelect = useCallback((employeeId: number | undefined) => {
    setSelectedEmployeeId(employeeId);
    if (employeeId !== undefined) {
      sessionStorageUtils.setItem(
        STORAGE_KEYS.SELECTED_EMPLOYEE_ID,
        employeeId,
      );
    } else {
      sessionStorageUtils.removeItem(STORAGE_KEYS.SELECTED_EMPLOYEE_ID);
    }
  }, []);

  useEffect(() => {
    if (hasRequiredRoles()) {
      if (selectedEmployeeId || !selectedEmployeeId) {
        getActivitiesDate();
      }
    } else {
      getActivitiesDate();
    }
  }, [hasRequiredRoles() ? selectedEmployeeId : userInfo?.employeeId]);

  useEffect(() => {
    if (hasRequiredRoles()) {
      getEmployeesList({});
    }
  }, [hasRequiredRoles()]);

  const handleClick = (date: string, activityStatus?: 0 | 1) => {
    const mDate = moment(date);
    const isoDate = mDate.format("YYYY-MM-DD");

    const path = `${
      EmployeeRoutes.CustomerActivities
    }?ActivityStatus=${activityStatus ?? ""}&completionTime=${encodeURIComponent(isoDate)}`;

    onNavigate({
      title: EmployeeRoutesLabel[EmployeeRoutes.CustomerActivities],
      path,
    });
  };

  const handleActivityClick = (date: Date, activityStatus: 0 | 1) => {
    handleClick(date.toISOString(), activityStatus);
  };

  const renderCalendar = () => (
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
          // console.log("test", e.event._def.extendedProps);
        }}
        dateClick={(e) => {
          handleClick(e.dateStr);
        }}
        height={"100%"}
        plugins={[dayGridPlugin, interactionPlugin]}
        locale={"fa"}
        events={highlightedDays.map((d: IHighlightedDay) => ({
          date: d.date,
          start: d.date,
          className: "cursor-pointer hover:opacity-80 transition-opacity",
          extendedProps: {
            countOpen: d.countOpen,
            countClose: d.countClose,
            total: d.total,
          },
          allDay: true,
        }))}
        eventContent={(event) => (
          <EventContent
            event={
              event.event as unknown as {
                extendedProps: IHighlightedDay;
                start: Date;
              }
            }
            onActivityClick={handleActivityClick}
          />
        )}
        firstDay={6}
        direction="rtl"
        dayMaxEvents={3}
      />
      <div className="flex justify-center gap-6 mt-3 text-xs px-4 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-red-500"></span>
          <span className="text-gray-600">باز (گذشته)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-green-500"></span>
          <span className="text-gray-600">بسته (گذشته)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-gray-400"></span>
          <span className="text-gray-600">آینده</span>
        </div>
      </div>
    </>
  );

  if (hasRequiredRoles()) {
    return (
      <CustomerActivitiesProvider>
        <Card
          title="فعالیت های کارمندان"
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
          {isPending ? (
            <div className="size-full flex items-center justify-center h-[calc(100vh-200px)] gap-2">
              <ICONS.Loader className="size-5 animate-spin" />
              در حال دریافت اطلاعات فعالیت...
            </div>
          ) : (
            renderCalendar()
          )}
        </Card>
      </CustomerActivitiesProvider>
    );
  }

  return (
    <CustomerActivitiesProvider>
      <Card
        title={`فعالیت های ${userInfo?.name}`}
        className="size-full"
        actions={<CalendarActions />}
      >
        {isPending ? (
          <div className="size-full flex items-center justify-center h-[calc(100vh-200px)] gap-2">
            <ICONS.Loader className="size-5 animate-spin" />
            در حال دریافت اطلاعات فعالیت...
          </div>
        ) : (
          renderCalendar()
        )}
      </Card>
    </CustomerActivitiesProvider>
  );
};

export default Calendar;
