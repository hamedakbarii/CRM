import { createContext, useCallback, useState } from "react";
import { getAllProspectNote } from "../../services";
import { ICtxValue } from "./interface";

const SalesProspectNotesContext = createContext<ICtxValue | null>(null);

const SalesProspectNotesProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [actions, setActions] = useState({
    add: false,
    edit: false,
    delete: false,
  });

  const [selectedNote, setSelectedNote] = useState();
  const [notesVersion, setNotesVersion] = useState(0);
  const [replyTo, setReplyTo] = useState<any>(null);

  const getProspectNotesList = useCallback(async (id: number) => {
    try {
      return await getAllProspectNote(id);
    } catch (err) {
      console.log(err);
      throw err;
    }
  }, []);

  const value: ICtxValue = {
    states: { actions, selectedNote, notesVersion, replyTo },
    actions: { setActions, setSelectedNote, setNotesVersion, setReplyTo },
    handlers: { getProspectNotesList },
  };

  return (
    <SalesProspectNotesContext value={value}>
      {children}
    </SalesProspectNotesContext>
  );
};

export { SalesProspectNotesContext, SalesProspectNotesProvider };
