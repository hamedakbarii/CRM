import { lazy, Suspense } from "react";
import { Stack } from "@mui/material";

import { Shortcuts } from "./components/shortcuts";
import { NewestTasks } from "./components/newestTasks";
import { NewestCustomers } from "./components/newestCustomers";
const Calendar = lazy(() => import("./components/calendar"));

const AdminHomePage = () => {
  return (
    <Stack
      component="main"
      className="w-full flex flex-col xl:!flex-row gap-4 h-[calc(100vh-95px)] overflow-y-auto p-3"
    >
      <Stack className="space-y-5 xl:w-1/2">
        <Stack className="min-h-[250px] border border-gray-300 rounded-sm flex justify-center items-center">
          Chart Section
        </Stack>

        <Stack className="border border-gray-300 rounded-sm">
          <Shortcuts />
        </Stack>

        <Stack className="size-full h-11/12 flex flex-col md:!flex-row gap-2">
          <NewestTasks />
          <NewestCustomers />
        </Stack>
      </Stack>
      <Stack className="space-y-5 xl:w-1/2 border border-gray-300 rounded-sm ">
        <Suspense fallback={<div>Loading...</div>}>
          <Calendar />
        </Suspense>
      </Stack>
    </Stack>
  );
};

export default AdminHomePage;
