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
    <div className={cn(" rounded-sm ")}>
      <div className="flex flex-col items-start pb-2 bg-gray-50">
        <h1 className="p-3">{title}</h1>
        {canManage && <Actions />}
      </div>

      <div className="p-2 bg-gray-50">
        <Table canManage={canManage} />
      </div>
    </div>
  );
}
