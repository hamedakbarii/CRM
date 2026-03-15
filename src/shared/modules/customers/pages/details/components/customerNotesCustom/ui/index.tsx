import { cn } from "@/shared/lib";

import { CustomerNotesProvider } from "./context";
import { Actions } from "./components/actions";
import { Table } from "./components/table";

interface CustomerNotesCustomProps {
  customerInfo?: {
    id: number;
    name: string;
    picture: string | null;
  };
  employeeId?: number;
  className?: string;
  title: string;
}

const CustomerNotesCustom = ({
  customerInfo,
  employeeId,
  className,
  title,
}: CustomerNotesCustomProps) => {
  return (
    <CustomerNotesProvider customerInfo={customerInfo} employeeId={employeeId}>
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
    </CustomerNotesProvider>
  );
};

export default CustomerNotesCustom;
