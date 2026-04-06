import { Grid, Stack } from "@mui/material";
import { Breadcrumb } from "@/shared/ui/breadCrumb";
import Container from "@/shared/modules/container";
import { TasksProvider } from "./context";
import { Sidebar } from "./components/sidebar";
import { SidebarToggleButton } from "@/shared/ui/sidebarToggleButton";
import { Actions } from "./components/actions";
import { Table } from "./components/table";
// import { Filter } from "./components/filter";
import { StatusHelper } from "./components/statusHelper";
import { cn } from "@/shared/lib";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import { useState, useEffect } from "react";
import { ICONS } from "@/shared/constants/icons";
import { ButtonUI } from "@/shared/ui/buttonUI";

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

    // شنونده تغییر سایز صفحه
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  return (
    <Container className="!h-screen overflow-auto">
      <Breadcrumb
        prevRoutes={[
          { title: AdminRoutesLabel[AdminRoutes.Home], path: AdminRoutes.Home },
        ]}
        currentRoute={AdminRoutesLabel[AdminRoutes.Tasks]}
      />
      <TasksProvider>
        <Grid container spacing={2} className="min-h-[calc(100vh-180px)]">
          <Grid
            size={{
              xs: 12,
              md: isSidebarOpen ? 3 : 0,
              lg: isSidebarOpen ? 2.5 : 0,
            }}
            className={cn(
              "relative transition-all duration-300",

              isSidebarOpen ? "block" : "hidden md:hidden lg:hidden"
            )}
          >
            <div className="flex flex-col gap-4 h-full bg-white p-2 shadow-lg md:shadow-none lg:shadow-none relative z-50">
              <div
                className={cn(
                  "flex justify-end mb-2",
                  isMobile ? "flex" : "hidden"
                )}
              >
                <ButtonUI
                  className="w-8 h-8 flex items-center justify-center"
                  color="inherit"
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <ICONS.Close className="w-5 h-5" />
                </ButtonUI>
              </div>
              <Sidebar />
            </div>
          </Grid>

          <Grid
            size={{
              xs: 12,
              md: isSidebarOpen ? 9 : 12,
              lg: isSidebarOpen ? 9.5 : 12,
            }}
            className="flex flex-col !space-y-1"
          >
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
              {/* <Filter /> */}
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
