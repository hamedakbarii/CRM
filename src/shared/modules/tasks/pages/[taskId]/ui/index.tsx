import { useLocation, useParams } from "react-router-dom";
import { useLayoutEffect, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getTask } from "../../../services";

import Container from "@/shared/modules/container";

import EditTaskForm from "./components/editTaskForm";
import TaskCommnets from "./components/commnets";
import TaskHistory from "./components/taskHistory";

import { IGetTaskResponse } from "../../../services/models/getTask";
import { ICONS } from "@/shared/constants/icons";
import { AdminRoutes } from "@/app/routes/privateRoutes/admin/types";
import Loading from "@/shared/ui/loading";

type ActiveTab = "comments" | "history";

const EditTaskPage = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const location = useLocation();

  const [task, setTask] = useState<IGetTaskResponse | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>("comments");

  const {
    isPending: isLoading,
    isError,
    onSubmit: getTaskById,
  } = useAbortableCall(
    async (id: number, { signal }) => {
      const { data } = await getTask(id, { signal });
      if (!data) return null;

      return data;
    },
    (data) => {
      setTask(data);
    },
    (error) => console.log("ERROR_IN_GETTING_TASK", error),
  );

  // refetch whenever this cached tab becomes active again so the form shows
  // the latest server-side values (e.g. task status) without a page refresh
  useLayoutEffect(() => {
    if (!taskId) return;
    if (location.pathname !== `${AdminRoutes.Tasks}/${taskId}`) return;

    getTaskById(Number(taskId));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskId, location.pathname]);

  return (
    <Container className="overflow-y-auto">
      {isLoading && <Loading label="در حال دریافت اطلاعات تسک..." />}

      {!isLoading && task && (
        <div className="w-full max-w-[1680px] mx-auto py-4 space-y-4">
          {/* Top navigation tabs */}
          <div className="flex justify-end">
            <div className="inline-flex rounded-lg border border-gray-300 overflow-hidden bg-white">
              <button
                type="button"
                onClick={() => setActiveTab("comments")}
                className={`px-4 py-1.5 text-sm transition-colors border-l border-gray-300 ${
                  activeTab === "comments"
                    ? "bg-gray-100 font-semibold text-gray-900"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                لیست نظرات
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("history")}
                className={`px-4 py-1.5 text-sm transition-colors ${
                  activeTab === "history"
                    ? "bg-gray-100 font-semibold text-gray-900"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                تاریخچه تغییرات
              </button>
            </div>
          </div>

          {/* Two-panel layout */}
          <div className="grid grid-cols-1 lg:grid-cols-[16fr_9fr] gap-3 lg:gap-4">
            {/* Right panel: task editing & details */}
            <div className="bg-[#E4E4E4] rounded-2xl p-4 lg:p-6 min-h-[720px]">
              <EditTaskForm task={task} />
            </div>

            {/* Left panel: comments or change history */}
            <div className="bg-[#E4E4E4] rounded-2xl p-4 lg:p-6 min-h-[720px] overflow-y-auto [&>div]:lg:!w-full">
              {activeTab === "comments" ? (
                <TaskCommnets
                  headerTitle="ثبت نظر"
                  headerSubtitle="از این قسمت میتوانید نظر خود را ثبت کنید."
                  taskId={task.id}
                />
              ) : (
                <TaskHistory histories={task.taskHistories} task={task} />
              )}
            </div>
          </div>
        </div>
      )}

      {isError && (
        <div className="size-full flex items-center justify-center gap-2 border border-gray-300 rounded-sm">
          <ICONS.ServerCrash className="size-5 text-rose-600" />
          مشکلی پیش آمده بعداً تلاش کنید.
        </div>
      )}
    </Container>
  );
};

export default EditTaskPage;
