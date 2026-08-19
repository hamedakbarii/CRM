import { Dispatch, SetStateAction } from "react";

interface ICtxValue {
  states: {
    actions: { add: boolean; edit: boolean; delete: boolean };
    selectedNote: any;
    notesVersion: number;
  };
  actions: {
    setActions: Dispatch<
      SetStateAction<{ add: boolean; edit: boolean; delete: boolean }>
    >;
    setSelectedNote: any;
    setNotesVersion: Dispatch<SetStateAction<number>>;
  };
  handlers: { getProspectNotesList: any };
}

export { ICtxValue };
