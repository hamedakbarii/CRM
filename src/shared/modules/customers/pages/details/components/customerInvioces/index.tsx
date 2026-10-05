// src/shared/modules/invoices/CustomerInvoices.tsx

import { cn } from "@/shared/lib";
import { CustomerInvoicesProvider } from "./context";
import { Actions } from "./components/actions.tsx"
import { Table } from "./components/table.tsx";

interface CustomerInvoicesProps {
  className?: string;
  title: string;
  customerId: number;
}

const CustomerInvoices = ({
  className,
  title,
  customerId,
}: CustomerInvoicesProps) => {
  return (
    <CustomerInvoicesProvider customerId={Number(customerId)}>
      <div className={cn("border border-gray-200 rounded-sm", className)}>
        <div className="flex items-center gap-2">
          <h1 className="p-3">{title}</h1>
          <Actions />
        </div>
        {/* <hr className="text-gray-300" /> */}
        <div className="p-2 h-5/6">
          <Table />
        </div>
      </div>
    </CustomerInvoicesProvider>
  );
};

export default CustomerInvoices;