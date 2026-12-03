import { cn } from "@/shared/lib";

import { CustomerContactsProvider } from "./context";
import { Actions } from "./components/actions";
import { Table } from "./components/table";

interface CustomerContactsCustomProps {
  title: string;
  className?: string;
  customerId: number;
}

const CustomerContactsCustom = ({
  title,
  customerId,
  className,
}: CustomerContactsCustomProps) => {
  return (
    <CustomerContactsProvider customerId={customerId}>
      <div
        className={cn(
          "flex flex-col border border-gray-200 rounded-sm",
          className,
        )}
      >
        <div className="flex items-center gap-2">
          <h1 className="p-3">{title}</h1>
          <Actions />
        </div>
        {/* <hr className="text-gray-300" /> */}
        <div className="p-2 flex-1 min-h-0">
          <Table />
        </div>
      </div>
    </CustomerContactsProvider>
  );
};

export default CustomerContactsCustom;
