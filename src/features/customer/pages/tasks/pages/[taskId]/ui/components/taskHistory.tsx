import { useMemo } from "react";
import { Stack } from "@mui/material";

import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";

import { PopoverCol } from "@/shared/ui/popoverCol";

import { IGetTaskResponse } from "../../../../services/models/getTask";

type IHistory = IGetTaskResponse["taskHistories"][number];
interface INormalizedHistory extends Omit<IHistory, "text"> {
  text: string;
}

interface TaskHistoryProps {
  histories: IHistory[];
}

const BASE_URL =
  import.meta.env.VITE_REACT_APP_API_BASE_URL?.replace(/\/api\/?$/, "") ?? "";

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
    <Stack className="space-y-4 w-full lg:w-1/3 max-h-[720px] lg:max-h-full">
      <div className="relative space-y-1">
        <p className="text-slate-700 font-semibold pr-2">تاریخچه تغییرات</p>
        {/* <p className="text-sm text-gray-400 pr-2">
          از این قسمت میتونید تاریخچه تغییرات تسک را مشاهده کنید.
        </p> */}
      </div>
      <Stack className="space-y-3 h-11/12 overflow-y-auto">
        {normalizedHistory.length > 0 ? (
          normalizedHistory.map((h) => (
            <div className="border border-gray-200 rounded-xl space-y-4">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="group bg-gray-100 p-4 space-y-2 rounded-sm w-full">
                  <div className="flex flex-col sm:flex-row justify-between items-center">
                    <div className="flex items-center gap-1.5 text-sm">
                      <p>انجام شده توسط:</p>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                        <div className="relative size-8 rounded-full overflow-hidden">  
                          <img
                            src={
                              h.employee.picture
                                ? BASE_URL + h.employee.picture
                                : "/images/noProfile.png"
                            }
                            alt={h.employee.fullname}
                          />
                        </div>

                        <div className="!space-y-1">
                          <p>{h.employee.fullname}</p>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">
                      {ToShamsiDate(h.createDate, "date-time")}
                    </p>
                  </div>

                  <div className="!space-y-1">
                    <PopoverCol
                      title={h.text}
                      maxLengthValue={70}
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
