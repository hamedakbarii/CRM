import { cn } from "@/shared/lib";
import { Actions } from "./components/actions";
import { SalesOpportunityActivityProvider } from "./context";
import { Table } from "./components/table";
import { ISalesOpportunityDetails } from "@/features/employee/pages/salesOpportunity/ui/context/interface";

export default function SalesOpportunityActivity(
  data: ISalesOpportunityDetails,
) {
  return (
    <SalesOpportunityActivityProvider>
      <div className="w-full flex gap-10">
        <div className={cn("w-full border border-gray-200 rounded-sm")}>
          <div className="flex items-center gap-2">
            <h1 className="p-3">فعالیت های انجام نشده فرصت</h1>
            <Actions />
          </div>

          <hr className="text-gray-300" />

          <div className="p-2 h-5/6">
            <Table data={data.openedActivities} />
          </div>
        </div>

        <div className={cn("w-full border border-gray-200 rounded-sm")}>
          <div className="flex items-center gap-2">
            <h1 className="p-3">فعالیت های انجام شده فرصت</h1>
          </div>

          <hr className="text-gray-300" />

          <div className="p-2 h-5/6">
            <Table data={data?.closedActivities} />
          </div>
        </div>
      </div>
    </SalesOpportunityActivityProvider>
  );
}
