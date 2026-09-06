import { Grid, Stack } from "@mui/material";
import Container from "@/shared/modules/container";
import { TasksProvider } from "./context";
import { SidebarToggleButton } from "@/shared/ui/sidebarToggleButton";
import { Actions } from "./components/actions";
import { Table } from "./components/table";
import { StatusHelper } from "./components/statusHelper";

import { useState, useEffect } from "react";

const TasksPage = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      const mobileView = window.innerWidth < 768;
      setIsMobile(mobileView);

      if (!mobileView) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };

    checkScreenSize();

    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  return (
    <Container className="!h-screen overflow-auto">
      <TasksProvider>
        <Grid container spacing={2} className="min-h-[calc(100vh-180px)]">
          <Grid className="flex flex-col space-y-1! w-full">
            <Stack className="!flex !flex-row justify-between pl-2">
              <div className="flex gap-1 items-center justify-center">
                <SidebarToggleButton
                  disabled={!isMobile}
                  onClick={() => {
                    setIsSidebarOpen(!isSidebarOpen);
                  }}
                />
                <Actions />
              </div>
            </Stack>

            <Stack className="flex-1 space-y-2! min-h-0">
              <div className="bg-white rounded-lg shadow-sm p-2 overflow-hidden h-full">
                <Table />
              </div>
              <StatusHelper />
            </Stack>
          </Grid>
        </Grid>
      </TasksProvider>
    </Container>
  );
};
export default TasksPage;
