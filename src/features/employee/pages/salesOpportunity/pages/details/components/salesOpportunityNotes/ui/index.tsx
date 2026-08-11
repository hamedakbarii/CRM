import { cn } from "@/shared/lib";
import { Actions } from "./components/actions";
import { Table } from "./components/table";

export default function SalesOpportunityNotes({ data }: any) {
  return (
    <div className={cn("border border-gray-200 rounded-sm")}>
      <div className="flex items-center gap-2">
        <h1 className="p-3">یادداشت های فرصت</h1>
        <Actions />
      </div>

      <hr className="text-gray-300" />

      <div className="p-2">
        <Table data={data?.notes} />
      </div>
    </div>
  );
}
