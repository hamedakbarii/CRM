import { Grid } from "@mui/material";

import { Breadcrumb } from "@/shared/ui/breadCrumb";
import Container from "@/shared/modules/container";

import { TaskBoardContributersProvider } from "./context";
import { Actions } from "./components/actions";
import { Table } from "./components/table";
import { AdminRoutes, AdminRoutesLabel } from "@/app/routes/privateRoutes/admin/types";

const TaskBoardContributersPage = () => {
  return (
    <Container>
      <Breadcrumb
        prevRoutes={[
          { title: AdminRoutesLabel[AdminRoutes.Home], path: AdminRoutes.Home },
          { title: AdminRoutesLabel[AdminRoutes.TaskBoards], path: AdminRoutes.TaskBoards },
        ]}
        currentRoute={AdminRoutesLabel[AdminRoutes.TaskBoardContributers]}
      />

      <TaskBoardContributersProvider>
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
