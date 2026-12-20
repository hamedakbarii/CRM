import { lazy, Suspense } from "react";
import { Stack } from "@mui/material";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { getSelectedTenantName } from "@/shared/lib/helper/workPlacePreferences";
import { Shortcuts } from "./components/shortcuts";
import { NewestTasks } from "./components/newestTasks";
import { NewestCustomers } from "./components/newestCustomers";
const Calendar = lazy(() => import("./components/calendar"));

const AdminHomePage = () => {
  const { tenants } = useAppSelector((s) => s.user);
  const selectedTenantName = getSelectedTenantName(tenants);

  return (
    <Stack
      component="main"
      className="w-full min-h-0 flex flex-col xl:!flex-row gap-4 h-full overflow-y-auto p-3"
    >
      <Stack className="w-full min-w-0 space-y-5 xl:w-1/2">
        <Stack className="border border-gray-300 rounded-sm">
          <Shortcuts />
        </Stack>

        <Stack className="flex flex-col lg:!flex-row xl:!flex-col 2xl:!flex-row gap-3">
          <NewestTasks />
          <NewestCustomers />
        </Stack>
      </Stack>
      <Stack className="w-full min-w-0 space-y-5 min-h-[600px] xl:w-1/2 border border-gray-300 rounded-sm">
        <div className="w-full h-24 shrink-0 flex flex-col gap-2 justify-center items-center">
          خوش آمدید
          {selectedTenantName ? (
            <span className="text-sm text-gray-500">({selectedTenantName})</span>
          ) : null}
        </div>
        <Suspense fallback={<div>Loading...</div>}>
          <Calendar />
        </Suspense>
      </Stack>
    </Stack>
  );
};

export default AdminHomePage;
