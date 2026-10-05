import { cn } from "@/shared/lib";

import { CustomerLicensesProvider } from "./context";
import { Actions } from "./components/actions";
import { Table } from "./components/table";

interface CustomerLicencesProps {
  className?: string;
  title: string;
  customerId: number;
}

const CustomerLicences = ({
  className,
  title,
  customerId,
}: CustomerLicencesProps) => {
  return (
    <CustomerLicensesProvider customerId={Number(customerId)}>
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
    </CustomerLicensesProvider>
  );
};

export default CustomerLicences;
