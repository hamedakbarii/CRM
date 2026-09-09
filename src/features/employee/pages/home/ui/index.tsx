import { lazy } from "react";
import { Stack } from "@mui/material";

import { Shortcuts } from "./components/shortcuts";
import { NewestTasks } from "./components/newestTasks";
import { NewestCustomers } from "./components/newestCustomers";
import MyActivitiesList from "./components/myActivitiesList";
const Calendar = lazy(() => import("./components/calendar"));

const EmployeeHomePage = () => {
  return (
    <Stack component="main" className="w-full! flex! xl:flex-row! xl:h-screen!">
      <Stack className="w-full h-full! flex flex-col gap-2 xl:gap-0">
        <Stack className="min-h-[250px] border border-gray-300 rounded-sm flex justify-center items-center">
          Chart Section
        </Stack>

        <Stack className="border border-gray-300 rounded-sm">
          <Shortcuts />
        </Stack>

        <Stack className="w-full! xl:h-full! grid! sm:grid-cols-2! lg:grid-cols-3! gap-2">
          <NewestTasks />
          <NewestCustomers />
          <div className="w-full xl:h-full! col-span-2 lg:col-span-1">
            <MyActivitiesList />
          </div>
        </Stack>
      </Stack>

      <Stack className="w-full h-full! xl:w-[45%]">
        <div className="w-full h-32 bg-white border border-gray-200 flex justify-center items-center">
          خوش آمدید
        </div>
        <Calendar />
      </Stack>
    </Stack>
  );
};

export default EmployeeHomePage;
