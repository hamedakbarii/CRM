import { cn } from "@/shared/lib";
import { Table } from "./components/table";
import { SalesProspectActivitiesProvider } from "./context";
import { Actions } from "./components/actions";

interface ISalesProspectActivitiesProps {
  data: any;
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
            <Table data={data} />
          </div>
        </div>

        <div className={cn("w-full border border-gray-200 rounded-sm")}>
          <div className="flex items-center gap-2">
            <h1 className="p-3">فعالیت های انجام شده سرنخ</h1>
          </div>

          <hr className="text-gray-300" />

          <div className="p-2 h-5/6">
            <Table data={data} />
          </div>
        </div>
      </div>
    </SalesProspectActivitiesProvider>
  );
}
