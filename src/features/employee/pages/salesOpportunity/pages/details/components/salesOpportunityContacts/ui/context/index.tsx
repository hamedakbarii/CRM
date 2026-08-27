import { getOpportunityContacts } from "@/features/employee/pages/salesOpportunity/services";
import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useState,
} from "react";

interface ICtxValue {
  states: { actions: { add: boolean; edit: boolean }; selectedContact: any };
  actions: {
    setActions: Dispatch<SetStateAction<{ add: boolean; edit: boolean }>>;
    setSelectedContact: Dispatch<SetStateAction<any>>;
  };
  handlers: { getAllOpportunitiesContactsList: any };
}

const SalesOpportunityContactsCtx = createContext<ICtxValue | null>(null);

const SalesOpportunityContactsProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });
  const [selectedContact, setSelectedContact] = useState<any>();

  const getAllOpportunitiesContactsList = async (opportunityId: number) => {
    try {
      const response = await getOpportunityContacts(opportunityId);
      console.log(response);
      return response?.data;
    } catch (err) {
      console.log(err);
    }
  };

  const value: ICtxValue = {
    states: { actions, selectedContact },
    actions: { setActions, setSelectedContact },
    handlers: { getAllOpportunitiesContactsList },
  };

  return (
    <SalesOpportunityContactsCtx value={value}>
      {children}
    </SalesOpportunityContactsCtx>
  );
};

export { SalesOpportunityContactsProvider, SalesOpportunityContactsCtx };
