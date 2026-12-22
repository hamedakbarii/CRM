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
import { useTasksCtx } from "./context/hooks";
import localStorageUtils from "@/shared/lib/utils/localStorage";
import { localStoragesName } from "@/shared/constants/enums";
import { ITaskParams, TaskFilterType } from "./context/interface";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";

const TasksPageContent = () => {
  const {
    states: { actions, taskFilter, tasksList },
    actions: { setActions, setTaskFilter },
    handlers: { getTasksList },
  } = useTasksCtx();

  const { userInfo } = useAppSelector((s) => s.user);
  const [employeeInfo, setEmployeeInfo] = useState<any>();

  const fetchEmployeeInfo = useCallback(async () => {
    try {
      const response = await getEmployeeInfo();
      setEmployeeInfo(response?.data);
    } catch (err) {
      console.log(err);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchEmployeeInfo();
  }, [fetchEmployeeInfo]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (tasksList) fetchEmployeeInfo();
  }, [tasksList, fetchEmployeeInfo]);

  useEffect(() => {
    const refreshIfVisible = () => {
      if (document.visibilityState === "visible") fetchEmployeeInfo();
    };

    window.addEventListener("focus", refreshIfVisible);
    document.addEventListener("visibilitychange", refreshIfVisible);
    const intervalId = window.setInterval(refreshIfVisible, 60_000);

    return () => {
      window.removeEventListener("focus", refreshIfVisible);
      document.removeEventListener("visibilitychange", refreshIfVisible);
      window.clearInterval(intervalId);
    };
  }, [fetchEmployeeInfo]);

  return (
    <Grid container spacing={2} className="min-h-[calc(100vh-130px)] relative">
      <SidebarFilterContainer
        isOpen={actions.showSidebar}
        isMobile={false}
        onClose={() => setActions((prev) => ({ ...prev, showSidebar: false }))}
      >
        <Sidebar />
      </SidebarFilterContainer>

      <Grid
        size={12}
        className={cn("flex flex-col space-y-1! transition-all duration-300")}
      >
        <Stack className="flex! flex-row! justify-between pl-2 items-center">
          <Actions />

          <div className="flex items-center gap-2">
            {employeeInfo && (
              <div
                className="flex items-center justify-center gap-1 text-gray-500 text-sm ml-6 duration-300 cursor-pointer hover:opacity-70"
                onClick={() => {
                  const staleParams = localStorageUtils.getItem(
                    localStoragesName.taskParamsKey,
                  ) as ITaskParams | undefined;
                  localStorageUtils.setItem(localStoragesName.taskParamsKey, {
                    ...staleParams,
                    employeeIdFilter: userInfo?.employeeId,
                    taskStatusFilter: undefined,
                    taskFilter,
                  });
                  getTasksList({ FilterStatus: TaskFilterType.Mine });
                  setTaskFilter(TaskFilterType.Mine);
                }}
              >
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
