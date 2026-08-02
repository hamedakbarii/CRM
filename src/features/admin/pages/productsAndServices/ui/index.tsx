import { Stack } from "@mui/material";
import Actions from "./components/actions";
import { Table } from "./components/table";
import { ProductsAndServicesProvider } from "./context";

export default function ProductsAndServices() {
  return (
    <ProductsAndServicesProvider>
      <div className="h-screen overflow-auto p-4">
        <div className="flex flex-col gap-2 h-full">
          <Actions />

          <Stack className="flex-1 space-y-2! min-h-0">
            <div className="bg-white rounded-lg shadow-sm p-2 overflow-hidden h-full">
              <Table />
            </div>
          </Stack>
        </div>
      </div>
    </ProductsAndServicesProvider>
  );
}
