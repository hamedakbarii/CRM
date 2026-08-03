import { Actions } from "./components/actions";
import { Table } from "./components/table";

export default function ProductsAndServicesCategory() {
  return (
    <div className="w-full h-full flex flex-col gap-6 p-4">
      <Actions />

      <Table />
    </div>
  );
}
