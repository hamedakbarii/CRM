import { lazy } from "react";
import { Stack } from "@mui/material";

import { Shortcuts } from "./components/shortcuts";
import { NewestTasks } from "./components/newestTasks";
import { NewestCustomers } from "./components/newestCustomers";
import MyActivitiesList from "./components/myActivitiesList";
// import CustomerActivities from "@/shared/modules/customerActivities/ui";
const Calendar = lazy(() => import("./components/calendar"));

// [calc(100vh-130px)]

const EmployeeHomePage = () => {
  return (
    <Stack
      component="main"
      className="w-full flex flex-col xl:!flex-row h-[96%] overflow-y-auto p-3"
    >
      <Stack className="space-y-1 xl:w-full">
        <Stack className="min-h-[250px] border border-gray-300 rounded-sm flex justify-center items-center">
          Chart Section
        </Stack>

        <Stack className="border border-gray-300 rounded-sm">
          <Shortcuts />
        </Stack>

        <Stack className="w-full flex flex-row!">
          <NewestTasks />
          <NewestCustomers />
          <MyActivitiesList />
        </Stack>
      </Stack>

      <Stack className="space-y-5 xl:w-1/2">
        <div className="w-full h-32 bg-white border border-gray-200 flex justify-center items-center">
          خوش آمدید
        </div>
        <Calendar />
      </Stack>
    </Stack>
  );
};

export default EmployeeHomePage;
