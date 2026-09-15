import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useState,
} from "react";
import { Inventory } from "./interface";
import { getInventories } from "../../services";

interface ICtxValue {
  states: {
    pageNumber: number;
    pageSize: number;
    selectedInventory: Inventory | undefined;
    inventoriesList: IInventoriesResponse | undefined;
  };
  actions: {
    setPageNumber: Dispatch<SetStateAction<number>>;
    setPageSize: Dispatch<SetStateAction<number>>;
    setSelectedInventory: Dispatch<SetStateAction<Inventory | undefined>>;
  };
  handlers: { getInventoriesList: () => void };
}

interface IInventoriesResponse {
  list: any;
  pagination: any;
}

const InventoriesContext = createContext<ICtxValue | null>(null);

const InventoriesProvider = ({ children }: { children: ReactNode }) => {
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [selectedInventory, setSelectedInventory] = useState<Inventory>();
  const [inventoriesList, setInventoriesList] =
    useState<IInventoriesResponse>();

  const getInventoriesList = async () => {
    const response = await getInventories();
    setInventoriesList(response?.data);
    return response;
  };

  const value: ICtxValue = {
    states: { pageNumber, pageSize, selectedInventory, inventoriesList },
    actions: { setPageNumber, setPageSize, setSelectedInventory },
    handlers: { getInventoriesList },
  };

  return <InventoriesContext value={value}>{children}</InventoriesContext>;
};

export { InventoriesProvider, InventoriesContext };
