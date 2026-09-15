import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useState,
} from "react";
import { IInventoriesResponse, Inventory } from "./interface";
import { getInventories } from "../../services";

interface ICtxValue {
  states: {
    pageNumber: number;
    pageSize: number;
    selectedInventory: Inventory | undefined;
    inventoriesList: IInventoriesResponse | undefined;
    isLoading: boolean;
  };
  actions: {
    setPageNumber: Dispatch<SetStateAction<number>>;
    setPageSize: Dispatch<SetStateAction<number>>;
    setSelectedInventory: Dispatch<SetStateAction<Inventory | undefined>>;
    setIsLoading: Dispatch<SetStateAction<boolean>>;
  };
  handlers: { getInventoriesList: () => void };
}

const InventoriesContext = createContext<ICtxValue | null>(null);

const InventoriesProvider = ({ children }: { children: ReactNode }) => {
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [selectedInventory, setSelectedInventory] = useState<Inventory>();
  const [inventoriesList, setInventoriesList] =
    useState<IInventoriesResponse>();
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const getInventoriesList = async () => {
    try {
      setIsLoading(true);
      const response = await getInventories({
        PageNumber: pageNumber,
        PageSize: pageSize,
      });
      setInventoriesList(response?.data);
      setIsLoading(false);
      return response;
    } catch (e) {
      console.log(e);
    }
  };

  const value: ICtxValue = {
    states: {
      pageNumber,
      pageSize,
      selectedInventory,
      inventoriesList,
      isLoading,
    },
    actions: { setPageNumber, setPageSize, setSelectedInventory, setIsLoading },
    handlers: { getInventoriesList },
  };

  return <InventoriesContext value={value}>{children}</InventoriesContext>;
};

export { InventoriesProvider, InventoriesContext };
