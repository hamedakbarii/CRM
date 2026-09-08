import Actions from "./components/actions";
import Filter from "./components/filter";
import { Table } from "./components/table";

export default function SalesOpportunityPage() {
  return (
    <div className="w-full h-full flex flex-col gap-2 p-4">
      <div className="flex justify-between">
        <Actions />
        <Filter />
      </div>

      <Table />
    </div>
  );
}
