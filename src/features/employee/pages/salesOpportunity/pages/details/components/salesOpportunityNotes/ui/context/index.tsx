import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useState,
} from "react";
import { getOpportunityNotes } from "../../services";

interface ICtxValue {
  states: { selectedNote: any; pageNumber: number; pageSize: number };
  actions: {
    setSelectedNote: Dispatch<SetStateAction<any>>;
    setPageNumber: Dispatch<SetStateAction<number>>;
    setPageSize: Dispatch<SetStateAction<number>>;
  };
  handlers: { getOpportunityNotesList: any };
}

const SalesOpportunityNotesCtx = createContext<ICtxValue | null>(null);

const SalesOpportunityNotesProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [selectedNote, setSelectedNote] = useState<any>();
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const getOpportunityNotesList = async (salesOpportunityId: number) => {
    try {
      await getOpportunityNotes(salesOpportunityId);
    } catch (err) {
      console.log(err);
    }
  };

  const value: ICtxValue = {
    states: { selectedNote, pageNumber, pageSize },
    actions: { setSelectedNote, setPageNumber, setPageSize },
    handlers: { getOpportunityNotesList },
  };

  return (
    <SalesOpportunityNotesCtx value={value}>
      {children}
    </SalesOpportunityNotesCtx>
  );
};

export { SalesOpportunityNotesProvider, SalesOpportunityNotesCtx };
