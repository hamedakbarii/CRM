import { useMemo } from "react";

import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
import { PopoverCol } from "@/shared/ui/popoverCol";

import { IGetTaskResponse } from "../../../../services/models/getTask";
import { getImageSrc } from "@/shared/lib/helper/getImageSrc";

type IHistory = IGetTaskResponse["taskHistories"][number];

// interface INormalizedHistory extends Omit<IHistory, "text"> {
//   text: string;
// }

interface TaskHistoryProps {
  histories: IHistory[];
  task: IGetTaskResponse | null;
}

const TaskHistory = ({ histories, task }: TaskHistoryProps) => {
  const normalizedHistory = useMemo(() => {
    if (!histories) return [];

    return histories.flatMap((history) =>
      history.text.map((text) => ({
        ...history,
        text,
      })),
    );
  }, [histories]);

  return (
    <div className="w-full lg:w-1/3 h-auto lg:h-full min-h-0 flex flex-col gap-4 lg:overflow-hidden">
      {/* Header */}
      <div className="flex flex-col gap-1 shrink-0">
        <p className="text-slate-700 font-semibold pr-2">تاریخچه تغییرات</p>

        <p className="text-sm text-gray-400 pr-2">
          از این قسمت میتونید تاریخچه تغییرات تسک را مشاهده کنید.
        </p>
      </div>

      {/* Creator */}
      <div className="flex flex-wrap items-center gap-2 text-sm shrink-0">
        <p>ایجادکننده:</p>

        <span>{task?.creatorName}</span>

        <span className="text-gray-400">
          ({ToShamsiDate(task?.createDate ?? "")})
        </span>
      </div>

      {/* History List */}
      <div className="w-full min-h-0 flex-1 flex flex-col gap-2 overflow-y-auto overflow-x-hidden pl-1">
        {normalizedHistory.length > 0 ? (
          normalizedHistory.map((h, index) => (
            <div
              key={`${h.createDate}-${index}`}
              className="w-full border border-gray-200 rounded-xl p-2"
            >
              <div className="flex flex-col gap-1">
                {/* Card Header */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-3 rounded-sm">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <p>انجام شده توسط:</p>

                    <div className="flex items-center gap-2">
                      <div className="relative size-6 shrink-0 rounded-full overflow-hidden">
                        <img
                          src={getImageSrc(h.employee.picture ?? "")}
                          alt={h.employee.fullname}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <p>{h.employee.fullname}</p>
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 shrink-0">
                    {ToShamsiDate(h.createDate, "date-time")}
                  </p>
                </div>

                {/* Card Content */}
                <div className="px-2 pb-2">
                  <PopoverCol
                    className="text-xs text-gray-500"
                    title={h.text}
                    maxLengthValue={70}
                    dangerouslySetInnerHTML={{
                      __html: h.text,
                    }}
                  />
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="w-full min-h-20 border border-gray-200 rounded-sm flex items-center justify-center">
            <p>تاریخچه‌ای یافت نشد</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskHistory;
