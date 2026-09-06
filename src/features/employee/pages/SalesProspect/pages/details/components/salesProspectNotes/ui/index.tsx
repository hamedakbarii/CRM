import { cn } from "@/shared/lib";
import Actions from "./components/actions";
import { Table } from "./components/table";

interface ISalesProspectNotesProps {
  title: string;
  canManage: boolean;
}

export default function SalesProspectNotes({
  title,
  canManage,
}: ISalesProspectNotesProps) {
  return (
    <div className={cn("border border-gray-200 rounded-sm mb-10")}>
      <div className="flex flex-col items-start gap-2 pb-2">
        <h1 className="p-3">{title}</h1>
        {canManage && <Actions />}
      </div>
      <div className="p-2">
        <Table canManage={canManage} />
      </div>
    </div>
  );
}
