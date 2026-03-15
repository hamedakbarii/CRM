import { Stack } from "@mui/material";

import { IGetTaskResponse } from "../../../../services/models/getTask";
import { useMemo } from "react";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";

type IHistory = IGetTaskResponse["taskHistories"][number];
interface INormalizedHistory extends Omit<IHistory, "text"> {
  text: string;
}

interface TaskHistoryProps {
  histories: IHistory[];
}

const TaskHistory = ({ histories }: TaskHistoryProps) => {
  const normalizedHistory = useMemo(() => {
    if (!histories) return [];

    return histories.reduce((result, history) => {
      const normalizedArray = history.text.map((text) => ({
        ...history,
        text,
      }));

      return result.concat(normalizedArray);
    }, [] as INormalizedHistory[]);
  }, [histories]);

  return (
    <Stack className="space-y-4 w-1/2 max-h-full">
      <div className="relative space-y-1">
        <p className="text-slate-700 font-semibold pr-2">تاریخچه تغییرات</p>
        <p className="text-sm text-gray-400 pr-2">
          از این قسمت میتونید تاریخچه تغییرات تسک را مشاهده کنید.
        </p>
      </div>
      <Stack className="space-y-3 h-11/12 overflow-y-auto">
        {normalizedHistory.length > 0 ? (
          normalizedHistory.map((h) => (
            <div className="border border-gray-200 rounded-xl space-y-4">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="group bg-gray-100 p-4 space-y-2 rounded-sm w-full">
                  <div className="flex flex-col sm:flex-row justify-between items-center">
                    <div className="flex flex-col sm:flex-row gap-3">
                      {/* TODO: Uncomment when user picture is added in response */}
                      {/* <div className="relative size-10">
                   <img
                     src={
                       item.comment.picture
                         ? BASE_URL + item.comment.picture
                         : "/images/noProfile.png"
                     }
                     alt={item.comment.name}
                   />
                 </div> */}

                      {/* TODO: Uncomment when userInfo is added in response */}
                      {/* <div className="!space-y-1">
                   <p>{item.comment.name}</p>
                   <small>{item.comment.email}</small>
                 </div> */}
                    </div>
                    <p className="text-sm text-gray-600">
                      {ToShamsiDate(h.createDate, "date-time")}
                    </p>
                  </div>

                  <div className="!space-y-1">
                    <PopoverCol
                      title={h.text}
                      maxLengthValue={100}
                      dangerouslySetInnerHTML={{
                        __html: h.text,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="h-full border border-gray-200 rounded-sm flex items-center justify-center">
            تاریخچه‌ای یافت نشد
          </p>
        )}
      </Stack>
    </Stack>
  );
};

export default TaskHistory;
