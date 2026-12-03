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
        <div className="p-2 flex-1 min-h-0">
          <Table />
        </div>
      </div>
    </SupportContractsProvider>
  );
};

export default SupportContractsCustom;
