import { cn } from "@/shared/lib";
import { Table } from "./table";
import { Actions } from "./actions";

interface ISalesProspectActivitiesProps {
  title: string;
  className: string;
}

export default function SalesProspectActivities({
  title,
  className,
}: ISalesProspectActivitiesProps) {
  return (
    <div className={cn("border border-gray-200 rounded-sm", className)}>
      <div className="flex items-center gap-2">
        <h1 className="p-3">{title}</h1>
        <Actions />
      </div>

      <hr className="text-gray-300" />

      <div className="p-2 h-5/6">
        <Table />
      </div>
    </div>
  );
}
