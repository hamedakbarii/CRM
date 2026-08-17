import { cn } from "@/shared/lib";
// import { Table } from "./components/table";
import { Actions } from "./components/actions";
import { IGetSalesProspectByIdResponse } from "../../../../../services/types";
import { useEffect, useState } from "react";
import { getProspectActivity } from "../services";
import { SalesProspectActivitiesProvider } from "./context";
import { Table } from "./components/table";

interface ISalesProspectActivitiesProps {
  data: IGetSalesProspectByIdResponse;
}

export default function SalesProspectActivities({
  data,
}: ISalesProspectActivitiesProps) {
  const [activityList, setActivityList] = useState<any[]>([]);
  const [closedActivities, setClosedActivities] = useState<any[]>([]);
  const [openedActivities, setOpenedActivities] = useState<any[]>([]);

  const fetchData = async () => {
    try {
      const response = await getProspectActivity(data.id);
      console.log("--response:", response?.data?.list);
      setActivityList(response?.data?.list || []);
    } catch (err) {
      console.log(err);
    }
  };

  // const completedActivities = activityList?.list.filter(
  //   (item: any) => item?.type?.key === 1,
  // );

  // const notCompletedActivities = activityList?.list.filter(
  //   (item: any) => item?.type?.key !== 1,
  // );

  useEffect(() => {
    if (data?.id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchData();
    }
  }, [data]);

  useEffect(() => {
    console.log("--activityList:", activityList);
    // فیلتر کردن فعالیت‌های بسته شده (type.key === 1)
    const closed = activityList.filter((item: any) => item?.type?.key === 1);
    const opened = activityList.filter((item: any) => item?.type?.key === 0);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setClosedActivities(closed);
    setOpenedActivities(opened);
  }, [activityList]);

  return (
    <SalesProspectActivitiesProvider>
      <div className="w-full flex gap-10">
        <div className={cn("w-full border border-gray-200 rounded-sm")}>
          <div className="flex items-center gap-2">
            <h1 className="p-3">فعالیت های انجام نشده سرنخ</h1>
            <Actions />
          </div>

          <hr className="text-gray-300" />

          <div className="p-2 h-5/6">
            <Table data={openedActivities} />
          </div>
        </div>

        <div className={cn("w-full border border-gray-200 rounded-sm")}>
          <div className="flex items-center gap-2">
            <h1 className="p-3">فعالیت های انجام شده سرنخ</h1>
          </div>

          <hr className="text-gray-300" />

          <div className="p-2 h-5/6">
            <Table data={closedActivities} />
          </div>
        </div>
      </div>
    </SalesProspectActivitiesProvider>
  );
}
