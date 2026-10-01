import { SidebarFilterContainer } from "@/shared/ui/filterSidebarContainer";
import Actions from "./components/actions";
import Filter from "./components/filter";
import { Table } from "./components/table";
import { useSalesOpportunityCtx } from "./context/hooks";
import Sidebar from "./components/sidebar";

export default function SalesOpportunityPage() {
  const {
    states: { actions },
    actions: { setActions },
  } = useSalesOpportunityCtx();

  return (
    <div className="w-full h-full flex flex-col gap-2 p-4">
      <div className="flex justify-between">
        <Actions />
        <Filter />
      </div>

      <SidebarFilterContainer
        isOpen={actions.showSidebar}
        isMobile={false}
        onClose={() => setActions((prev) => ({ ...prev, showSidebar: false }))}
      >
        <Sidebar />
      </SidebarFilterContainer>

      <Table />
    </div>
  );
}
