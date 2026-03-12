import { Stack } from "@mui/material";

import { Shortcuts } from "./components/shortcuts";
import { TodayFollowUps } from "./components/todayFollowUps";
import { SubmittedTickets } from "./components/submittedTickets";
import { Calendar } from "./components/calendar";

const EmployeeHomePage = () => {
  return (
    <Stack
      component="main"
      className="w-full flex flex-col xl:!flex-row gap-4 h-[calc(100vh-95px)] overflow-y-auto p-3"
    >
      <Stack className="space-y-5 xl:w-1/2">
        <Stack className="min-h-[300px] border border-gray-300 rounded-sm flex justify-center items-center">
          Chart Section
        </Stack>

        <Stack className="border border-gray-300 rounded-sm">
          <Shortcuts />
        </Stack>

        <Stack className="size-full border border-gray-300 rounded-sm flex flex-col md:!flex-row">
          <TodayFollowUps />
          <SubmittedTickets />
        </Stack>
      </Stack>
      <Stack className="space-y-5 xl:w-1/2 border border-gray-300 rounded-sm ">
        <Calendar />
      </Stack>
    </Stack>
  );
};

export default EmployeeHomePage;
