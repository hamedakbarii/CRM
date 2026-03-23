import { Grid, Stack } from "@mui/material";

import { Breadcrumb } from "@/shared/ui/breadCrumb";
import Container from "@/shared/modules/container";

import { TasksProvider } from "./context";
import { Sidebar } from "./components/sidebar";
import { SidebarToggleButton } from "../../../ui/sidebarToggleButton";
import { Actions } from "./components/actions";
import { Table } from "./components/table";
import { Filter } from "./components/filter";
import { StatusHelper } from "./components/statusHelper";

import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import { useState } from "react";

const TasksPage = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  return (
    <Container>
      <Breadcrumb
        prevRoutes={[
          { title: AdminRoutesLabel[AdminRoutes.Home], path: AdminRoutes.Home },
        ]}
        currentRoute={AdminRoutesLabel[AdminRoutes.Tasks]}
      />

      <TasksProvider>
        <Grid container spacing={3} className="h-[calc(100vh-150px)]">
          <Grid
            size={{
              xs: 12,
              sm: isSidebarOpen ? 2.5 : 0.3,
            }}
            className=" h-full relative !pt-1.5"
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
            <Stack className="!flex-row justify-between pl-2">
              <div className="flex gap-1 items-center justify-center">
                {" "}
                <SidebarToggleButton
                  onClick={() => {
                    setIsSidebarOpen(!isSidebarOpen);
                  }}
                />
                <Actions />
              </div>

              <Filter />
            </Stack>
            <Stack className="!space-y-4 h-full">
              <Table />
              <StatusHelper />
            </Stack>
          </Grid>
        </Grid>
      </TasksProvider>
    </Container>
  );
};

export default TasksPage;
