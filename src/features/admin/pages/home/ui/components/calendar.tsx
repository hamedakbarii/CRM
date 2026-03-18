import { useEffect, useState } from "react";
import moment from "jalali-moment";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getCustomerActivitiesDate } from "@/shared/services";
// import { utils } from "@hassanmojab/react-modern-calendar-datepicker";

import { Card } from "@/shared/ui/card";
import { CustomerActivityModal } from "./customerActivityModal";

import { ICONS } from "@/shared/constants/icons";
import "./styles/calendar.css";

// const today = utils("fa").getToday();

// function renderEventContent({
//   event,
//   state,
//   setState,
//   ShowModalEditAndDelete,
//   EventGroups,
//   AccountData,
// }) {
//   return (
//     <TooltipUI
//       title={`${event.title}${
//         AccountData?.user.Id !== event.extendedProps.SubmitterId
//           ? ` ( ${event.extendedProps.Submitter} ) `
//           : null
//       }`}
//     >
//       {/* width: 100%; height: 4px; border-radius: 3px; $
//       {(props) =>
//         props.HaveSubmitter
//           ? `background-image: linear-gradient(to right , ${props.BG},#ffffff 12px,${props.BG} 12px,${props.BG})`
//           : `background-color: ${props.BG}`
//       }
//       ; background-size: 8px 100%; */}

//       <Line
//         HaveSubmitter={AccountData?.user.Id !== event.extendedProps.SubmitterId}
//         BG={event.backgroundColor}
//         onClick={() => {
//           setState({
//             ...state,
//             EADId: event.id,
//             EADTitle: event.title,
//             EADStart: BackFormToFrontForm(event.start),
//             EADEnd: BackFormToFrontForm(event.end),
//             EADEventGroupId: EventGroups.find(
//               (item) => item.backgroundColor === event.backgroundColor
//             )?.Id,
//             EADDescription: event.extendedProps.description,
//           });
//           ShowModalEditAndDelete();
//         }}
//       >
//         <span>-</span>
//       </Line>
//     </TooltipUI>
//   );
// }

const Calendar = () => {
  const [highlightedDays, setHighlightedDays] = useState<string[]>([]);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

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

      setHighlightedDays(formattedDates);
    },
    (error) => console.log("ERROR_IN_GETTING_CUSTOMER_ACTIVITIES_DATE", error)
  );

  useEffect(() => {
    getActivitiesDate();
  }, []);

  console.log(highlightedDays);

  return (
    <Card title="فعالیت ‌های من" className="size-full">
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
              center: "prev next title",
              right: "",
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
            dateClick={(arg) => {
              setSelectedDay(arg.dateStr);
            }}
            height={"100%"}
            plugins={[dayGridPlugin, interactionPlugin]}
            locale={"fa"}
            // events={state.Events}
            // eventContent={(props) =>
            //   renderEventContent({
            //     ...props,
            //     ShowModalEditAndDelete,
            //     state,
            //     setState,
            //     EventGroups,
            //     AccountData,
            //   })
            // }
            firstDay={6}
            direction="rtl"
          />

          {selectedDay && (
            <CustomerActivityModal
              date={selectedDay}
              onClose={() => {
                setSelectedDay(null);
              }}
            />
          )}
        </>
      )}
    </Card>
  );
};

export default Calendar;
