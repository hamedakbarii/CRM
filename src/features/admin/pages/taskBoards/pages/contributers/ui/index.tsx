import { Grid } from "@mui/material";
import { useParams } from "react-router-dom";

import { Breadcrumb } from "@/shared/ui/breadCrumb";
import Container from "@/shared/modules/container";
import { DialogUI } from "@/shared/ui/dialogUI";

import { TaskBoardContributersProvider } from "./context";
import { Actions } from "./components/actions";
import { Table } from "./components/table";

import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";

interface TaskBoardContributersPageProps {
  taskBoardId?: number;
  isModal?: boolean;
  onClose?: () => void;
}

const TaskBoardContributersPage = ({
  taskBoardId,
  isModal,
  onClose,
}: TaskBoardContributersPageProps) => {
  const { taskBoardId: paramTaskBoardId } = useParams<{
    taskBoardId: string;
  }>();

  const modalable = [taskBoardId, isModal, onClose];
  const isModalable = modalable.every((item) => !!item);
  const isPage = modalable.every((item) => !item);

  if (isModalable && taskBoardId && onClose) {
    return (
      <DialogUI open title="مدیریت اعضا" onClose={onClose} fullScreen>
        <Container>
          <TaskBoardContributersProvider taskBoardId={taskBoardId}>
            <Grid container spacing={3} className="h-[calc(100vh-140px)]">
              <Grid
                size={{
                  xs: 12,
                }}
                className="!space-y-2 h-11/12 !pt-0.5"
              >
                <Actions />
                <Table />
              </Grid>
            </Grid>
          </TaskBoardContributersProvider>
        </Container>
      </DialogUI>
    );
  }

  if (!isModalable && !isPage)
    console.warn(
      "You're using this component in the wrong ORDER!.(if isModal is passed the taskBoardId and onClose prob should be passed)"
    );

  return (
    <Container>
      <Breadcrumb
        prevRoutes={[
          { title: AdminRoutesLabel[AdminRoutes.Home], path: AdminRoutes.Home },
          {
            title: AdminRoutesLabel[AdminRoutes.TaskBoards],
            path: AdminRoutes.TaskBoards,
          },
        ]}
        currentRoute={AdminRoutesLabel[AdminRoutes.TaskBoardContributers]}
      />

      <TaskBoardContributersProvider taskBoardId={Number(paramTaskBoardId)}>
        <Grid container spacing={3} className="h-[calc(100vh-140px)]">
          <Grid
            size={{
              xs: 12,
            }}
            className="!space-y-2 h-11/12 !pt-0.5"
          >
            <Actions />
            <Table />
          </Grid>
        </Grid>
      </TaskBoardContributersProvider>
    </Container>
  );
};

export default TaskBoardContributersPage;
