/* eslint-disable react-hooks/set-state-in-effect */
import { lazy } from "react";
import { Stack } from "@mui/material";
import { Shortcuts } from "./components/shortcuts";
import { NewestTasks } from "./components/newestTasks";
import { NewestCustomers } from "./components/newestCustomers";
import MyActivitiesList from "./components/myActivitiesList";
import { TasksByProduct } from "./components/tasksByProduct";
import { CustomerActivitiesProvider } from "@/shared/modules/customerActivities/ui/context";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { getSelectedTenantName } from "@/shared/lib/helper/workPlacePreferences";
import SalesDahboard from "./components/saleDashboard/ui";
const Calendar = lazy(() => import("./components/calendar"));

const EmployeeHomePage = () => {
  const { userInfo } = useAppSelector((s) => s.user);
  const { tenants } = useAppSelector((s) => s.user);
  const selectedTenantName = getSelectedTenantName(tenants);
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
      className="w-full! min-h-max! min-w-0 flex! flex-col! xl:flex-row! bg-white! gap-2"
    >
      <Stack className="w-full! min-w-0 flex flex-col gap-2 xl:w-[70%]! xl:gap-0">
        <Stack className="w-full! min-w-0 shrink-0  flex justify-center items-center pr-3">
          <SalesDahboard />
        </Stack>

        <Stack className="pr-3">
          <TasksByProduct />
        </Stack>

        <Stack>
          <Shortcuts />
        </Stack>

        <Stack className="w-full! min-w-0 grid! sm:grid-cols-2! lg:grid-cols-3! gap-2 pr-3">
          <NewestTasks />
          <NewestCustomers />

          <div className="w-full col-span-2 lg:col-span-1">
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
        <div className="w-full h-24 shrink-0 flex flex-col gap-2 justify-center items-center">
          خوش آمدید
          {selectedTenantName ? (
            <span className="text-sm text-gray-500">({selectedTenantName})</span>
          ) : null}
        </div>

        <Calendar />
      </Stack>
    </Stack>
  );
};

export default EmployeeHomePage;
