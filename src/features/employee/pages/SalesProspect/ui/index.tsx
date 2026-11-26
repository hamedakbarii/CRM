import { useState } from "react";
import { Stack } from "@mui/material";

import Container from "@/shared/modules/container";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { SidebarFilterContainer } from "@/shared/ui/filterSidebarContainer";

import Actions from "./components/actions";
import Filter from "./components/filter";
import Sidebar from "./components/sidebar";
import SmartLeadModal from "./components/smartLeadModal";
import { Table } from "./components/table";
import { useSalesProspectCtx } from "./context/hooks";

export default function SalesProspect() {
  const [smartLeadOpen, setSmartLeadOpen] = useState(false);
  const {
    states: { actions },
    actions: { setActions },
  } = useSalesProspectCtx();

  return (
    <Container className="h-screen overflow-auto">
      <div className="flex flex-col gap-2 h-full">
        <div className="flex justify-between items-center gap-2">
          <Actions />
          <div className="flex items-center gap-2">
            <ButtonUI
              variant="contained"
              size="small"
              onClick={() => setSmartLeadOpen(true)}
              className="!whitespace-nowrap bg-gray-700!"
            >
              سرنخ هوشمند
            </ButtonUI>
            <Filter />
          </div>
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

      <SmartLeadModal
        open={smartLeadOpen}
        onClose={() => setSmartLeadOpen(false)}
      />
    </Container>
  );
}
