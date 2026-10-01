/* eslint-disable react-hooks/set-state-in-effect */
import { lazy } from "react";
import { Stack } from "@mui/material";
import { Shortcuts } from "./components/shortcuts";
import { NewestTasks } from "./components/newestTasks";
import { NewestCustomers } from "./components/newestCustomers";
import MyActivitiesList from "./components/myActivitiesList";
import { CustomerActivitiesProvider } from "@/shared/modules/customerActivities/ui/context";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import SalesDahboard from "./components/saleDashboard/ui";
const Calendar = lazy(() => import("./components/calendar"));

const EmployeeHomePage = () => {
  const { userInfo } = useAppSelector((s) => s.user);
  const { tenants } = useAppSelector((s) => s.user);
  const employee = userInfo?.employeeId;

  const getTodayDateString = (): string => {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  return (
    <Stack
      component="main"
      className="w-full! min-h-max! min-w-0 flex! flex-col! xl:flex-row!"
    >
      <Stack className="w-full! min-w-0 flex flex-col gap-2 xl:w-[70%]! xl:gap-0">
        <Stack className="w-full! min-w-0 shrink-0 border border-gray-300 flex justify-center items-center">
          <SalesDahboard />
        </Stack>

        <Stack className="border border-gray-300">
          <Shortcuts />
        </Stack>

        <Stack className="w-full! min-w-0 xl:h-full! grid! sm:grid-cols-2! lg:grid-cols-3! gap-2 xl:gap-0">
          <NewestTasks />
          <NewestCustomers />
          <div className="w-full xl:h-full! col-span-2 lg:col-span-1">
            <CustomerActivitiesProvider
              employee={employee as any}
              completionTime={getTodayDateString()}
            >
              <MyActivitiesList />
            </CustomerActivitiesProvider>
          </div>
        </Stack>
      </Stack>

      <Stack className="w-full min-w-0 flex flex-col xl:h-full! xl:w-[30%]">
        <div className="w-full h-32 shrink-0 bg-white border border-gray-200 flex flex-col gap-2 justify-center items-center">
          خوش آمدید
          {tenants?.[0]?.name ? (
            <span className="text-sm text-gray-500">({tenants[0].name})</span>
          ) : null}
        </div>
        <Calendar />
      </Stack>
    </Stack>
  );
};

export default EmployeeHomePage;
