import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useState,
} from "react";
import { getOpportunityNotes } from "../../services";

interface ICtxValue {
  states: {
    selectedNote: any;
    pageNumber: number;
    pageSize: number;
    edit: boolean;
    replyTo: any;
  };
  actions: {
    setSelectedNote: Dispatch<SetStateAction<any>>;
    setPageNumber: Dispatch<SetStateAction<number>>;
    setPageSize: Dispatch<SetStateAction<number>>;
    setEdit: Dispatch<SetStateAction<boolean>>;
    setReplyTo: Dispatch<SetStateAction<any>>;
  };
  handlers: { getOpportunityNotesList: any };
}

const SalesOpportunityNotesCtx = createContext<ICtxValue | null>(null);

const SalesOpportunityNotesProvider = ({
  children,
  onNotesUpdated,
}: {
  children: ReactNode;
  onNotesUpdated?: (notes: any[]) => void;
}) => {
  const [selectedNote, setSelectedNote] = useState<any>();
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [edit, setEdit] = useState(false);
  const [replyTo, setReplyTo] = useState<any>(null);

  const getOpportunityNotesList = async (salesOpportunityId: number) => {
    try {
      const response = await getOpportunityNotes(salesOpportunityId);
      onNotesUpdated?.(response?.data ?? response);
      return response;
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const value: ICtxValue = {
    states: { selectedNote, pageNumber, pageSize, edit, replyTo },
    actions: {
      setSelectedNote,
      setPageNumber,
      setPageSize,
      setEdit,
      setReplyTo,
    },
    handlers: { getOpportunityNotesList },
  };

  return (
    <SalesOpportunityNotesCtx value={value}>
      {children}
    </SalesOpportunityNotesCtx>
  );
};

export { SalesOpportunityNotesProvider, SalesOpportunityNotesCtx };
