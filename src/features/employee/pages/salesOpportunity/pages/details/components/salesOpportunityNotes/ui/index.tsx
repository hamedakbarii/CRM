import { cn } from "@/shared/lib";
import { Actions } from "./components/actions";
import { SalesOpportunityNotesProvider } from "./context";
import { useEffect, useState } from "react";
import { getOpportunityNotes } from "../services";
import { Table } from "./components/table";

export default function SalesOpportunityNotes(data: any) {
  const [notesList, setNotesList] = useState<any>();

  const fetchData = async () => {
    try {
      const response = await getOpportunityNotes(data?.data?.id);
      setNotesList(response?.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, [data]);

  return (
    <SalesOpportunityNotesProvider onNotesUpdated={setNotesList}>
      <div className={cn("rounded-sm")}>
        <div className="flex flex-col items-start gap-2 pb-5">
          {/* <h1 className="p-3">یادداشت های فرصت</h1> */}
          <Actions data={data} />
        </div>

        <div className="p-2">
          <Table
            data={notesList ?? { list: [] }}
            salesOpportunityId={data?.data?.id}
          />
        </div>
      </div>
    </SalesOpportunityNotesProvider>
  );
}
