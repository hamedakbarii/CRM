import { useLocation, useParams } from "react-router-dom";
import { Stack } from "@mui/material";
import { useLayoutEffect, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getTask } from "../../../services";

import Container from "@/shared/modules/container";
import { Breadcrumb } from "@/shared/ui/breadCrumb";

import EditTaskForm from "./components/editTaskForm";
import TaskCommnets from "./components/commnets";
import TaskHistory from "./components/taskHistory";

import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import { IGetTaskResponse } from "../../../services/models/getTask";
import { ICONS } from "@/shared/constants/icons";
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
    (error) => console.log("ERROR_IN_GETTING_TASK", error)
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
      <Breadcrumb
        prevRoutes={[
          {
            title: AdminRoutesLabel[AdminRoutes.Home],
            path: AdminRoutes.Home,
          },
          {
            title: AdminRoutesLabel[AdminRoutes.Tasks],
            path: AdminRoutes.Tasks,
          },
        ]}
        isLoading={isLoading}
        currentRoute={`${AdminRoutesLabel[AdminRoutes.EditTask]} ${
          !isLoading ? task?.title ?? "" : ""
        }`}
        copy
      />
      {isLoading && <Loading label="در حال دریافت اطلاعات تسک..." />}
      {!isLoading && task && (
        <Stack className="relative space-y-10 pb-20">
          <Stack className="pb-20">
            <EditTaskForm task={task} />
          </Stack>
          <Stack className="!flex-col lg:!flex-row gap-25 lg:gap-5 lg:h-[720px]">
            <TaskCommnets
              headerTitle="نظرات"
              headerSubtitle="از این قسمت میتوانید نظر خود را ثبت کنید."
              taskId={task.id}
              creatorName={task.creatorName}
              createDate={task.createDate}
            />
            <TaskHistory histories={task.taskHistories} />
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
