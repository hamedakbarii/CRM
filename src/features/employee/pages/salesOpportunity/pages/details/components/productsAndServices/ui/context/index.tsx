import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useState,
} from "react";
import { getTemporaryProformaInvoice } from "../../services";
import { useParams } from "react-router-dom";

interface ICtxValue {
  states: { products: any; proformaInvoiceFile: string; isDirty: boolean };
  actions: {
    setProducts: Dispatch<SetStateAction<any>>;
    setProformaInvoiceFile: Dispatch<SetStateAction<string>>;
    setIsDirty: Dispatch<SetStateAction<boolean>>;
  };
  handlers: { getTemporaryProformaInvoiceData };
}

const ProductsAndServicesOpportunityCtx = createContext<ICtxValue | null>(null);

const ProductsAndServicesOpportunityProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [products, setProducts] = useState<any[]>([]);
  const [proformaInvoiceFile, setProformaInvoiceFile] = useState<string>("");
  const [isDirty, setIsDirty] = useState(false);

  const params = useParams();
  const opportunityId = params.id;

  const getTemporaryProformaInvoiceData = async () => {
    if (!opportunityId) {
      return;
    }
    const res = await getTemporaryProformaInvoice(+opportunityId);
    setProformaInvoiceFile(res?.data?.proformaInvoiceFile);
  };

  const value: ICtxValue = {
    states: { products, proformaInvoiceFile, isDirty },
    actions: { setProducts, setProformaInvoiceFile, setIsDirty },
    handlers: { getTemporaryProformaInvoiceData },
  };

  return (
    <ProductsAndServicesOpportunityCtx value={value}>
      {children}
    </ProductsAndServicesOpportunityCtx>
  );
};

export {
  ProductsAndServicesOpportunityProvider,
  ProductsAndServicesOpportunityCtx,
};
