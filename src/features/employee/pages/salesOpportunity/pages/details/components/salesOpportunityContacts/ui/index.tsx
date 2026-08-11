import { cn } from "@/shared/lib";
import { ISalesOpportunityDetails } from "../../../../../ui/context/interface";
import { Actions } from "./components/actions";
import { Table } from "./components/table";
import { SalesOpportunityContactsProvider } from "./context";

export default function SalesOpportunityContacts(
  data: ISalesOpportunityDetails,
) {
  return (
    <SalesOpportunityContactsProvider>
      <div className={cn("border border-gray-200 rounded-sm")}>
        <div className="flex items-center gap-2">
          <h1 className="p-3">مخاطبین فرصت</h1>
          <Actions />
        </div>

        <hr className="text-gray-300" />
        <div className="p-2">
          <Table data={data?.contacts} />
        </div>
      </div>
    </SalesOpportunityContactsProvider>
  );
}
