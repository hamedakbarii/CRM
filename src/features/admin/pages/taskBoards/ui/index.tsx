import { Grid } from "@mui/material";

import { Breadcrumb } from "@/shared/ui/breadCrumb";
import Container from "@/shared/modules/container";

import { TaskBoardsProvider } from "./context";
import { Sidebar } from "./components/sidebar";
import { Actions } from "./components/actions";
import { Table } from "./components/table";

import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import { useState } from "react";
import { SidebarToggleButton } from "@/shared/ui/sidebarToggleButton";

const TaskBoardsPage = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  return (
    <Container>
      <Breadcrumb
        prevRoutes={[
          { title: AdminRoutesLabel[AdminRoutes.Home], path: AdminRoutes.Home },
        ]}
        currentRoute={AdminRoutesLabel[AdminRoutes.TaskBoards]}
      />

      <TaskBoardsProvider>
        <Grid container spacing={3} className="h-[calc(100vh-150px)]">
          <Grid
            size={{
              xs: 12,
              sm: isSidebarOpen ? 2.5 : 0.3,
            }}
            className="overflow-y-auto h-full relative !pt-1.5"
          >
            {isSidebarOpen && <Sidebar />}
          </Grid>
          <Grid
            size={{
              xs: 12,
              sm: isSidebarOpen ? 9.5 : 11.7,
            }}
            className="!space-y-2 h-11/12 !pt-0.5"
          >
            <div className="flex gap-1 items-center">
              {" "}
              <SidebarToggleButton
                onClick={() => {
                  setIsSidebarOpen(!isSidebarOpen);
                }}
              />
              <Actions />
            </div>
            <Table />
          </Grid>
        </Grid>
      </TaskBoardsProvider>
    </Container>
  );
};

export default TaskBoardsPage;
