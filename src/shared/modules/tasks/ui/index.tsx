import { Grid, Stack } from "@mui/material";
import Container from "@/shared/modules/container";
import { TasksProvider } from "./context";
import { SidebarFilterContainer } from "@/shared/ui/filterSidebarContainer";
import { Sidebar } from "./components/sidebar";
// import { SidebarToggleButton } from "../../../ui/sidebarToggleButton";
import { Actions } from "./components/actions";
import { Table } from "./components/table";
import { Filter } from "./components/filter";
import { StatusHelper } from "./components/statusHelper";
import { cn } from "@/shared/lib";
import { useState, useEffect, useCallback } from "react";
import { ResetFilterButton } from "./components/ResetFilterButton";
import { useTasksCtx } from "./context/hooks";
// import { SidebarToggleButton } from "@/shared/ui/sidebarToggleButton";

const TasksPageContent = () => {
  const {
    states: { tasksList },
  } = useTasksCtx();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // const toggleSidebar = useCallback(
  //   () => setIsSidebarOpen((prev) => !prev),
  //   [],
  // );
  const closeSidebar = useCallback(() => setIsSidebarOpen(false), []);

  useEffect(() => {
    const checkScreenSize = () => {
      const mobileView = window.innerWidth < 768;
      setIsMobile(mobileView);
      if (!mobileView) setIsSidebarOpen(false);
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  useEffect(() => {
    console.log("tasklist", tasksList);
  }, [tasksList]);

  return (
    <Grid container spacing={2} className="min-h-[calc(100vh-130px)] relative">
      <SidebarFilterContainer
        isOpen={isSidebarOpen}
        isMobile={isMobile}
        onClose={closeSidebar}
      >
        <Sidebar />
      </SidebarFilterContainer>

      <Grid
        size={12}
        className={cn(
          "flex flex-col space-y-1! transition-all duration-300",
          isSidebarOpen && isMobile ? "pointer-events-none opacity-50" : "",
        )}
      >
        <Stack className="flex! flex-row! justify-between pl-2 items-center">
          <div className="flex gap-1 items-center">
            {/* <div className="relative">
              <SidebarToggleButton onClick={toggleSidebar} />
            </div> */}
            <Actions />
          </div>

          <div className="flex items-center gap-1">
            <div className="flex items-center gap-2">
              <p className="text-gray-500">تعداد تسک ها:</p>
              <span>{tasksList?.extraData?.totalTasks}</span>
            </div>
            <ResetFilterButton></ResetFilterButton>
            <div className="flex-1 w-full min-w-[280px]">
              <Filter />
            </div>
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
  );
};

const TasksPage = () => (
  <Container className="h-screen overflow-auto">
    <TasksProvider>
      <TasksPageContent />
    </TasksProvider>
  </Container>
);

export default TasksPage;
