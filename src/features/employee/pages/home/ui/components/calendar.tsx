import { useEffect, useState } from "react";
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
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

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

// ✅ کامپوننت سفارشی با منطق تاریخ
const EventContent: React.FC<{
  event: { extendedProps: IHighlightedDay; start: Date };
}> = ({ event }) => {
  const { countOpen, countClose } = event.extendedProps;
  const eventDate = event.start;

  // دریافت تاریخ امروز
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const eventDateOnly = new Date(eventDate);
  eventDateOnly.setHours(0, 0, 0, 0);

  // بررسی اینکه آیا تاریخ گذشته است یا نه
  const isPast = eventDateOnly <= today;

  if (isPast) {
    // ✅ تاریخ گذشته: نمایش قرمز و سبز
    return (
      <div className="flex items-center justify-center gap-1 w-full h-full">
        {countOpen >= 0 && (
          <div className="" title={`فعالیت باز: ${toPersianDigits(countOpen)}`}>
            <div className="w-6 h-6 bg-red-500 flex items-center justify-center text-[10px] text-white font-bold">
              {toPersianDigits(countOpen)}
            </div>
          </div>
        )}
        {countClose >= 0 && (
          <div
            className=""
            title={`فعالیت بسته: ${toPersianDigits(countClose)}`}
          >
            <div className="w-6 h-6 bg-green-500 flex items-center justify-center text-[10px] text-white font-bold">
              {toPersianDigits(countClose)}
            </div>
          </div>
        )}
        {countOpen === 0 && countClose === 0 && (
          <span className="text-[10px] text-gray-400">
            {toPersianDigits(0)}
          </span>
        )}
      </div>
    );
  } else {
    // ✅ امروز یا آینده: نمایش دایره خاکستری با مجموع
    return (
      <div className="flex items-center justify-center gap-2 w-full h-full">
        <div className="w-6 h-6 bg-gray-400 flex items-center justify-center text-[10px] text-white font-bold">
          {toPersianDigits(countOpen)}
        </div>
        <div className="w-6 h-6 bg-gray-400 flex items-center justify-center text-[10px] text-white font-bold">
          {toPersianDigits(countClose)}
        </div>
      </div>
    );
  }
};

const Calendar = () => {
  const { userInfo } = useAppSelector((s) => s.user);
  const {
    handlers: { onNavigate },
  } = useTabCtx();

  const [highlightedDays, setHighlightedDays] = useState<IHighlightedDay[]>([]);

  // ✅ دریافت مستقیم از استور - بدون انتخاب کارمند
  const { isPending, onSubmit: getActivitiesDate } = useAbortableCall<
    IActivityDateData[]
  >(
    async () => {
      const employeeId = userInfo?.employeeId;

      if (!employeeId) {
        console.warn("Employee ID not found in user info");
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
    (error) => console.log("ERROR_IN_GETTING_CUSTOMER_ACTIVITIES_DATE", error)
  );

  // ✅ فراخوانی با تغییر employeeId
  useEffect(() => {
    if (userInfo?.employeeId) {
      getActivitiesDate();
    }
  }, [userInfo?.employeeId]);

  const handleClick = (date: string) => {
    const mDate = moment(date);
    const isoDate = mDate.format("YYYY-MM-DD");
    const employeeId = userInfo?.employeeId;

    if (!employeeId) {
      console.warn("Employee ID not found");
      return;
    }

    const path = `${
      EmployeeRoutes.CustomerActivities
    }?completionTime=${encodeURIComponent(isoDate)}&EmployeeId=${employeeId}`;

    onNavigate({
      title: EmployeeRoutesLabel[EmployeeRoutes.CustomerActivities],
      path,
    });
  };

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
                const normalizedDate =
                  moment(selectedDate).format("YYYY-MM-DD");
                handleClick(normalizedDate);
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
              eventContent={EventContent}
              firstDay={6}
              direction="rtl"
              dayMaxEvents={3}
            />
            {/* ✅ راهنمای رنگ‌ها */}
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
        )}
      </Card>
    </CustomerActivitiesProvider>
  );
};

export default Calendar;
