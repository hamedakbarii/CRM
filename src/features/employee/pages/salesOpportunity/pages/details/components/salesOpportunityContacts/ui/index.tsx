import { cn } from "@/shared/lib";
import { ISalesOpportunityDetails } from "../../../../../ui/context/interface";
import { Actions } from "./components/actions";
import { Table } from "./components/table";
import { SalesOpportunityContactsProvider } from "./context";
import { getOpportunityContacts } from "@/features/employee/pages/salesOpportunity/services";
import { useEffect, useState } from "react";

export default function SalesOpportunityContacts(
  data: ISalesOpportunityDetails,
) {
  const [opportnityContactList, setOpportunityContactList] = useState<any>();

  const fetchData = async () => {
    try {
      const response = await getOpportunityContacts(data?.id);
      // console.log("--Contacts List:", response?.data);
      setOpportunityContactList(response?.data);
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, []);

  useEffect(() => {
    console.log("--opportnityContactList:", opportnityContactList);
  }, [opportnityContactList]);

  return (
    <SalesOpportunityContactsProvider>
      <div className={cn("border border-gray-200 rounded-sm")}>
        <div className="flex items-center gap-2">
          <h1 className="p-3">مخاطبین فرصت</h1>
          <Actions onContactAdded={fetchData} />
        </div>

        <hr className="text-gray-300" />

        <div className="p-2">
          <Table data={opportnityContactList} onContactAdded={fetchData} />
        </div>
      </div>
    </SalesOpportunityContactsProvider>
  );
}
