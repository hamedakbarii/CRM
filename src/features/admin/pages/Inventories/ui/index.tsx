import Action from "./components/action";
import Table from "./components/table";

export default function InventoriesPage() {
  return (
    <div className="w-full h-full flex flex-col gap-2 p-4">
      <Action />
      <Table />
    </div>
  );
}
