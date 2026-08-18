import { getOpportunityContacts } from "@/features/employee/pages/salesOpportunity/services";
import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useState,
} from "react";

interface ICtxValue {
  states: { actions: { add: boolean } };
  actions: { setActions: Dispatch<SetStateAction<{ add: boolean }>> };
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
  });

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
    states: { actions },
    actions: { setActions },
    handlers: { getAllOpportunitiesContactsList },
  };

  return (
    <SalesOpportunityContactsCtx value={value}>
      {children}
    </SalesOpportunityContactsCtx>
  );
};

export { SalesOpportunityContactsProvider, SalesOpportunityContactsCtx };
