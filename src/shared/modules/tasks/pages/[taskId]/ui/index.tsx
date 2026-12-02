import { useLocation, useParams } from "react-router-dom";
import { Stack } from "@mui/material";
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

const EditTaskPage = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const location = useLocation();

  const [task, setTask] = useState<IGetTaskResponse | null>(null);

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
        <Stack className="relative pb-20">
          <Stack className="">
            <EditTaskForm task={task} />
          </Stack>

          <Stack className="flex-col! lg:flex-row! gap-25 lg:gap-5 lg:h-180">
            <TaskCommnets
              headerTitle="ثبت نظر"
              headerSubtitle="از این قسمت میتوانید نظر خود را ثبت کنید."
              taskId={task.id}
            />
            <TaskHistory histories={task.taskHistories} task={task} />
          </Stack>
        </Stack>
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
