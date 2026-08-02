import Container from "@/shared/modules/container";
import Actions from "./components/actions";
import { Table } from "./components/table";
import { Stack } from "@mui/material";

export default function SalesProspect() {
  return (
    <Container className="h-screen overflow-auto">
      <div className="flex flex-col gap-2 h-full">
        <Actions />

        <Stack className="flex-1 space-y-2! min-h-0">
          <div className="bg-white rounded-lg shadow-sm p-2 overflow-hidden h-full">
            <Table />
          </div>
        </Stack>
      </div>
    </Container>
  );
}
