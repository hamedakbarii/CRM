import { Grid, Stack } from "@mui/material";
import Container from "@/shared/modules/container";
import { TasksProvider } from "./context";
import { SidebarFilterContainer } from "@/shared/ui/filterSidebarContainer";
import { Sidebar } from "./components/sidebar";
import { Actions } from "./components/actions";
import { Table } from "./components/table";
import { Filter } from "./components/filter";
import { StatusHelper } from "./components/statusHelper";
import { cn } from "@/shared/lib";
import { useState, useEffect, useCallback } from "react";
import { ResetFilterButton } from "./components/ResetFilterButton";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { getEmployeeInfo } from "../services";
import { ICONS } from "@/shared/constants/icons";

const TasksPageContent = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [employeeInfo, setEmployeeInfo] = useState<any>();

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

  const fetchEmployeeInfo = async () => {
    try {
      const response = await getEmployeeInfo();
      setEmployeeInfo(response?.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchEmployeeInfo();
  }, []);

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
            <ICONS.Menu
              className="cursor-pointer"
              onClick={() => {
                setIsSidebarOpen(true);
              }}
            />
            <Actions />
          </div>

          <div className="flex items-center gap-2">
            {employeeInfo && (
              <div className="flex items-center justify-center gap-1 text-gray-500 text-sm ml-6">
                <p>تعداد تسک های من:</p>
                <span>{toPersianDigits(employeeInfo?.totalCount)}</span>
              </div>
            )}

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
