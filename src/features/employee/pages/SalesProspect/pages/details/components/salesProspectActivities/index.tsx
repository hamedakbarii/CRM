import { cn } from "@/shared/lib";
import { Table } from "./components/table";
import { SalesProspectActivitiesProvider } from "./context";
import { Actions } from "./components/actions";

interface ISalesProspectActivitiesProps {
  title: string;
  data: any;
}

export default function SalesProspectActivities({
  title,
  data,
}: ISalesProspectActivitiesProps) {
  return (
    <SalesProspectActivitiesProvider>
      <div className={cn("border border-gray-200 rounded-sm")}>
        <div className="flex items-center gap-2">
          <h1 className="p-3">{title}</h1>
          <Actions />
        </div>

        <hr className="text-gray-300" />

        <div className="p-2 h-5/6">
          <Table data={data} />
        </div>
      </div>
    </SalesProspectActivitiesProvider>
  );
}
