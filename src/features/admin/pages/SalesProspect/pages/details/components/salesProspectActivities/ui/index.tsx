import { cn } from "@/shared/lib";
import { SalesProspectActivitiesProvider } from "./context";
import { IGetSalesProspectByIdResponse } from "@/features/admin/pages/SalesProspect/services/types";
import { Actions } from "../components/actions";
import { Table } from "../components/table";

interface ISalesProspectActivitiesProps {
  data: IGetSalesProspectByIdResponse;
}

export default function SalesProspectActivities({
  data,
}: ISalesProspectActivitiesProps) {
  return (
    <SalesProspectActivitiesProvider>
      <div className="w-full flex gap-2">
        <div className={cn("w-full border border-gray-200 rounded-sm")}>
          <div className="flex items-center gap-2">
            <h1 className="p-3">فعالیت های انجام نشده سرنخ</h1>
            <Actions />
          </div>

          <hr className="text-gray-300" />

          <div className="p-2 h-5/6">
            <Table data={data?.openedActivities} />
          </div>
        </div>

        <div className={cn("w-full border border-gray-200 rounded-sm")}>
          <div className="flex items-center gap-2">
            <h1 className="p-3">فعالیت های انجام شده سرنخ</h1>
          </div>

          <hr className="text-gray-300" />

          <div className="p-2 h-5/6">
            <Table data={data?.closedActivities} />
          </div>
        </div>
      </div>
    </SalesProspectActivitiesProvider>
  );
}
