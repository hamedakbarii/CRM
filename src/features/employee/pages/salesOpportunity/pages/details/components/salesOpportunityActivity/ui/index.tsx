import { cn } from "@/shared/lib";
import { Actions } from "./components/actions";
import { SalesOpportunityActivityProvider } from "./context";
import { Table } from "./components/table";
import { ISalesOpportunityDetails } from "@/features/employee/pages/salesOpportunity/ui/context/interface";
import { useEffect, useState } from "react";
import { getOpportunityActivities } from "@/features/employee/pages/salesOpportunity/services";
import { ActivityStatus } from "@/shared/constants/enums/activityStatus";

export default function SalesOpportunityActivity(
  data: ISalesOpportunityDetails,
) {
  const [opportunityActivities, setOpportunityActivities] = useState<any>([]);
  const [openedActivities, setOpenedActivities] = useState<any>();
  const [closedActivities, setClosedActivities] = useState<any>();

  const fetchData = async () => {
    try {
      const response = await getOpportunityActivities(data.id);
      setOpportunityActivities(response?.data?.list);
      console.log(response);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, []);

  useEffect(() => {
    const getStatusKey = (activity: any) =>
      typeof activity?.activityStatus === "object"
        ? activity.activityStatus?.key
        : activity?.activityStatus;

    const closed = opportunityActivities.filter(
      (item: any) => getStatusKey(item) === ActivityStatus.Close,
    );
    const opened = opportunityActivities.filter(
      (item: any) => getStatusKey(item) === ActivityStatus.Open,
    );
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setClosedActivities(closed);
    setOpenedActivities(opened);
  }, [opportunityActivities]);

  return (
    <SalesOpportunityActivityProvider>
      <div className="w-full flex gap-10">
        <div className={cn("w-full border border-gray-200 rounded-sm")}>
          <div className="flex items-center gap-2">
            <h1 className="p-3">فعالیت های انجام نشده فرصت</h1>
            <Actions
              onActivityAdded={fetchData}
              onActivityUpdated={fetchData}
            />
          </div>

          <hr className="text-gray-300" />

          <div className="p-2 h-5/6">
            <Table data={openedActivities ?? []} />
          </div>
        </div>

        <div className={cn("w-full border border-gray-200 rounded-sm")}>
          <div className="flex items-center gap-2">
            <h1 className="p-3">فعالیت های انجام شده فرصت</h1>
          </div>

          <hr className="text-gray-300" />

          <div className="p-2 h-5/6">
            <Table data={closedActivities ?? []} />
          </div>
        </div>
      </div>
    </SalesOpportunityActivityProvider>
  );
}
