import { cn } from "@/shared/lib";

import { SupportContractsProvider } from "./context";
import { Actions } from "./components/actions";
import { Table } from "./components/table";

interface SupportContractsCustomProps {
  customerId: number;
  className?: string;
  title: string;
}

const SupportContractsCustom = ({
  title,
  className,
  customerId,
}: SupportContractsCustomProps) => {
  return (
    <SupportContractsProvider customerId={customerId}>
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
    </SupportContractsProvider>
  );
};

export default SupportContractsCustom;
