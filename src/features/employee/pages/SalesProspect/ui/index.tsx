import Container from "@/shared/modules/container";
import Actions from "./components/actions";
import { Table } from "./components/table";
import { Stack } from "@mui/material";
import Filter from "./components/filter";
import { useSalesProspectCtx } from "./context/hooks";
import Sidebar from "./components/sidebar";
import { SidebarFilterContainer } from "@/shared/ui/filterSidebarContainer";

export default function SalesProspect() {
  const {
    states: { actions },
    actions: { setActions },
  } = useSalesProspectCtx();

  return (
    <Container className="h-screen overflow-auto">
      <div className="flex flex-col gap-2 h-full">
        <div className="flex justify-between items-center">
          <Actions />
          <Filter />
        </div>

        <SidebarFilterContainer
          isOpen={actions.showSidebar}
          isMobile={false}
          onClose={() =>
            setActions((prev) => ({ ...prev, showSidebar: false }))
          }
        >
          <Sidebar />
        </SidebarFilterContainer>

        <Stack className="flex-1 space-y-2! min-h-0">
          <div className="bg-white rounded-lg shadow-sm p-2 overflow-hidden h-full">
            <Table />
          </div>
        </Stack>
      </div>
    </Container>
  );
}
