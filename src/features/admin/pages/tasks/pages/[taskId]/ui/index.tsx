import { useParams } from "react-router-dom";
import { Stack } from "@mui/material";
import { useEffect, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getTask } from "../../../services";

import Container from "@/shared/modules/container";
import { Breadcrumb } from "@/shared/ui/breadCrumb";

import EditTaskForm from "./components/editTaskForm";

import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import { IGetTaskResponse } from "../../../services/models/getTask";
import { ICONS } from "@/shared/constants/icons";

const EditTaskPage = () => {
  const { taskId } = useParams<{ taskId: string }>();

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

  useEffect(() => {
    if (taskId) {
      getTaskById(Number(taskId));
    }
  }, []);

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
          task?.title
        }`}
        copy
      />
      <Stack className="h-[calc(100vh-140px)]">
        {isLoading && (
          <div className="size-full flex items-center justify-center gap-2 border border-gray-300 rounded-sm">
            <ICONS.Loader className="size-5 animate-spin" />
            در حال دریافت اطلاعات تسک...
          </div>
        )}
        {task && <EditTaskForm task={task} />}
        {isError && (
          <div className="size-full flex items-center justify-center gap-2 border border-gray-300 rounded-sm">
            <ICONS.ServerCrash className="size-5 text-rose-600" />
            مشکلی پیش آمده بعداً تلاش کنید.
          </div>
        )}
      </Stack>
    </Container>
  );
};

export default EditTaskPage;
