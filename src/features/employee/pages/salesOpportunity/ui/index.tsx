import Actions from "./components/actions";
import { Table } from "./components/table";

export default function SalesOpportunityPage() {
  return (
    <div className="w-full h-full flex flex-col gap-2 p-4">
      <Actions />
      <Table />
    </div>
  );
}
