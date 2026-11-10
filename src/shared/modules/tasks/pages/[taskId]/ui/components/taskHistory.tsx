import { useEffect, useMemo } from "react";
import { Stack } from "@mui/material";

import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";

import { PopoverCol } from "@/shared/ui/popoverCol";

import { IGetTaskResponse } from "../../../../services/models/getTask";
import { getImageSrc } from "@/shared/lib/helper/getImageSrc";

type IHistory = IGetTaskResponse["taskHistories"][number];
interface INormalizedHistory extends Omit<IHistory, "text"> {
  text: string;
}

interface TaskHistoryProps {
  histories: IHistory[];
  task: IGetTaskResponse | null;
}

const TaskHistory = ({ histories, task }: TaskHistoryProps) => {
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

  useEffect(() => {
    console.log("--histories:", normalizedHistory);
  }, [normalizedHistory]);

  return (
    <Stack className="space-y-4 w-full lg:w-1/3 max-h-180 lg:max-h-full">
      <div className="relative space-y-1">
        <p className="text-slate-700 font-semibold pr-2">تاریخچه تغییرات</p>
        <p className="text-sm text-gray-400 pr-2">
          از این قسمت میتونید تاریخچه تغییرات تسک را مشاهده کنید.
        </p>
      </div>

      <div className="flex gap-2 text-sm my-1">
        <p>ایجادکننده:</p>
        {task?.creatorName}

        <span className="text-gray-400">
          ({ToShamsiDate(task?.createDate ?? "")})
        </span>
      </div>

      <Stack className="space-y-2 h-11/12 overflow-y-auto text-[10px]!">
        {normalizedHistory.length > 0 ? (
          normalizedHistory.map((h) => (
            <div className="border border-gray-200 rounded-xl space-y-4">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="group bg-gray-100 p-2 rounded-sm w-full">
                  {/* <div className="flex gap-2 text-sm my-1">
                    <p>ایجادکننده:</p>
                    {task?.creatorName}
                  </div> */}
                  <div className="flex flex-col sm:flex-row justify-between items-center">
                    <div className="flex items-center gap-1.5 text-sm">
                      <p>انجام شده توسط:</p>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                        <div className="relative size-5 rounded-full overflow-hidden">
                          <img
                            src={getImageSrc(h.employee.picture ?? "")}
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

                  <div className="!space-y-1 pt-2">
                    <PopoverCol
                      className="text-sm text-gray-500"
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
