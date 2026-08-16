import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useState,
} from "react";
import { getAllAccounts } from "../../services";

interface IAccounts {
  id: number;
  title: string;
  phoneNumber: string;
  cellPhoneNumber: string;
  employeeId: number;
  economicCode: string;
  description: string;
  createDate: string;
}

interface ICtxValue {
  states: {
    actions: { add: boolean };
    accountsList: IAccounts | undefined;
    selectedAccount: IAccounts | undefined;
  };
  actions: {
    setActions: Dispatch<SetStateAction<{ add: boolean }>>;
    setAccountsList: Dispatch<SetStateAction<any>>;
    setSelectedAccount: Dispatch<SetStateAction<any>>;
  };
  handlers: { getAllAccountsAsync: () => void };
}

const AccounntsCtx = createContext<null | ICtxValue>(null);

const AccountsProvider = ({ children }: { children: ReactNode }) => {
  const [actions, setActions] = useState({
    add: false,
  });
  const [accountsList, setAccountsList] = useState<IAccounts>();
  const [selectedAccount, setSelectedAccount] = useState<IAccounts>();

  const getAllAccountsAsync = async () => {
    try {
      const response = await getAllAccounts({});
      setAccountsList(response?.data);
    } catch (err) {
      console.log(err);
    }
  };

  const value: ICtxValue = {
    states: {
      actions,
      accountsList,
      selectedAccount,
    },
    actions: {
      setActions,
      setAccountsList,
      setSelectedAccount,
    },
    handlers: { getAllAccountsAsync },
  };

  return <AccounntsCtx value={value}>{children}</AccounntsCtx>;
};

export { AccountsProvider, AccounntsCtx };
