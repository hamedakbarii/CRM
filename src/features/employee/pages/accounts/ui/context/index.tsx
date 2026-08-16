import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useState,
} from "react";
import { getAllAccounts } from "../../services";

interface ICtxValue {
  states: {
    actions: { add: boolean };
    accountsList: any;
  };
  actions: {
    setActions: Dispatch<SetStateAction<{ add: boolean }>>;
    setAccountsList: Dispatch<SetStateAction<any>>;
  };
  handlers: { getAllAccountsAsync: () => void };
}

const AccounntsCtx = createContext<null | ICtxValue>(null);

const AccountsProvider = ({ children }: { children: ReactNode }) => {
  const [actions, setActions] = useState({
    add: false,
  });
  const [accountsList, setAccountsList] = useState<any>();

  const getAllAccountsAsync = async () => {
    try {
      const response = await getAllAccounts({});
      setAccountsList(response?.data);
    } catch (err) {
      console.log(err);
    }
  };

  const value: ICtxValue = {
    states: { actions, accountsList },
    actions: { setActions, setAccountsList },
    handlers: { getAllAccountsAsync },
  };

  return <AccounntsCtx value={value}>{children}</AccounntsCtx>;
};

export { AccountsProvider, AccounntsCtx };
