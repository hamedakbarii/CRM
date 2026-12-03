import { cn } from "@/shared/lib";

import { Actions } from "./components/actions";
import Table from "./components/table";
import { CustomerSystemAccessProvider } from "./context";

interface propsType {
  title: string;
  customer: { id: number | undefined; name: string };
  className: string;
}

export default function CustomerSystemAccess({
  title,
  customer,
  className,
}: propsType) {
  return (
    <CustomerSystemAccessProvider customerId={customer.id}>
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
    </CustomerSystemAccessProvider>
  );
}
