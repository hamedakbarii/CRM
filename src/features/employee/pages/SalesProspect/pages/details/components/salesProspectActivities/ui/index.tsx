import { cn } from "@/shared/lib";
import { Actions } from "./components/actions";
import { IGetSalesProspectByIdResponse } from "../../../../../services/types";
import { useEffect, useState } from "react";
import { SalesProspectActivitiesProvider } from "./context";
import { Table } from "./components/table";
import { getProspectActivities } from "../services";
import { ActivityStatus } from "@/shared/constants/enums/activityStatus";

interface ISalesProspectActivitiesProps {
  data: IGetSalesProspectByIdResponse;
  canManage: boolean;
}

export default function SalesProspectActivities({
  data,
  canManage,
}: ISalesProspectActivitiesProps) {
  const [activityList, setActivityList] = useState<any[]>([]);
  const [closedActivities, setClosedActivities] = useState<any[]>([]);
  const [openedActivities, setOpenedActivities] = useState<any[]>([]);

  const fetchData = async () => {
    try {
      const response = await getProspectActivities(data.id);
      setActivityList(response?.data?.list || []);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    if (data?.id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchData();
    }
  }, [data]);

  useEffect(() => {
    const getStatusKey = (activity: any) =>
      typeof activity?.activityStatus === "object"
        ? activity.activityStatus?.key
        : activity?.activityStatus;

    const closed = activityList.filter(
      (item: any) => getStatusKey(item) === ActivityStatus.Close,
    );
    const opened = activityList.filter(
      (item: any) => getStatusKey(item) === ActivityStatus.Open,
    );
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setClosedActivities(closed);
    setOpenedActivities(opened);
  }, [activityList]);

  return (
    <SalesProspectActivitiesProvider onActivitiesUpdated={setActivityList}>
      <div className="w-full flex gap-10">
        <div className={cn("w-full border border-gray-200 rounded-sm")}>
          <div className="flex items-center gap-2">
            <h1 className="p-3">فعالیت های انجام نشده سرنخ</h1>
            {canManage && <Actions />}
          </div>

          <hr className="text-gray-300" />

          <div className="p-2 h-5/6">
            <Table data={openedActivities} canManage={canManage} />
          </div>
        </div>

        <div className={cn("w-full border border-gray-200 rounded-sm")}>
          <div className="flex items-center gap-2">
            <h1 className="p-3">فعالیت های انجام شده سرنخ</h1>
          </div>

          <hr className="text-gray-300" />

          <div className="p-2 h-5/6">
            <Table data={closedActivities} canManage={canManage} />
          </div>
        </div>
      </div>
    </SalesProspectActivitiesProvider>
  );
}
