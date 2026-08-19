import { cn } from "@/shared/lib";
import Actions from "./components/actions";
import { Table } from "./components/table";

interface ISalesProspectNotesProps {
  title: string;
}

export default function SalesProspectNotes({
  title,
}: ISalesProspectNotesProps) {
  return (
    <div className={cn("border border-gray-200 rounded-sm")}>
      <div className="flex flex-col items-start gap-2 pb-2">
        <h1 className="p-3">{title}</h1>
        <Actions />
      </div>
      <hr className="text-gray-300" />
      <div className="p-2">
        <Table />
      </div>
    </div>
  );
}
