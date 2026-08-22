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
    pageSize: number;
    pageNumber: number;
    accounts: any;
    isLoading: boolean;
  };
  actions: {
    setActions: Dispatch<SetStateAction<{ add: boolean }>>;
    setAccountsList: Dispatch<SetStateAction<any>>;
    setSelectedAccount: Dispatch<SetStateAction<any>>;
    setPageNumber: Dispatch<SetStateAction<number>>;
    setPageSize: Dispatch<SetStateAction<number>>;
  };
  handlers: { getAllAccountsAsync: () => void };
}

const AccounntsCtx = createContext<null | ICtxValue>(null);

const AccountsProvider = ({ children }: { children: ReactNode }) => {
  const [actions, setActions] = useState({
    add: false,
  });
  const [accountsList, setAccountsList] = useState<IAccounts>();
  const [accounts, setAccounts] = useState<any>();
  const [selectedAccount, setSelectedAccount] = useState<IAccounts>();
  const [pageSize, setPageSize] = useState(1);
  const [pageNumber, setPageNumber] = useState(25);
  const [isLoading, setIsLoading] = useState(false);

  const getAllAccountsAsync = async () => {
    try {
      setIsLoading(true);
      const response = await getAllAccounts({});
      setAccountsList(response?.data?.list);
      setAccounts(response?.data);
    } catch (err) {
      console.log(err);
    }
    setIsLoading(false);
  };

  const value: ICtxValue = {
    states: {
      actions,
      accountsList,
      selectedAccount,
      pageSize,
      pageNumber,
      accounts,
      isLoading,
    },
    actions: {
      setActions,
      setAccountsList,
      setSelectedAccount,
      setPageNumber,
      setPageSize,
    },
    handlers: { getAllAccountsAsync },
  };

  return <AccounntsCtx value={value}>{children}</AccounntsCtx>;
};

export { AccountsProvider, AccounntsCtx };
