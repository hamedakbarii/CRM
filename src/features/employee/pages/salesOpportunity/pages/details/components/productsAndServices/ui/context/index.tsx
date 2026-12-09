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
  states: {
    products: any;
    proformaInvoiceFile: string;
    proformaInvoiceId: number | null;
    isDirty: boolean;
  };
  actions: {
    setProducts: Dispatch<SetStateAction<any>>;
    setProformaInvoiceFile: Dispatch<SetStateAction<string>>;
    setProformaInvoiceId: Dispatch<SetStateAction<number | null>>;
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
  const [proformaInvoiceId, setProformaInvoiceId] = useState<number | null>(
    null,
  );
  const [isDirty, setIsDirty] = useState(false);

  const params = useParams();
  const opportunityId = params.id;

  const getTemporaryProformaInvoiceData = async () => {
    if (!opportunityId) {
      return;
    }
    const res = await getTemporaryProformaInvoice(+opportunityId);
    const tempData = res?.data ?? res;

    setProformaInvoiceFile(tempData?.proformaInvoiceFile ?? "");
    setProformaInvoiceId(
      tempData?.proformaInvoiceId ? Number(tempData.proformaInvoiceId) : null,
    );
  };

  const value: ICtxValue = {
    states: { products, proformaInvoiceFile, proformaInvoiceId, isDirty },
    actions: {
      setProducts,
      setProformaInvoiceFile,
      setProformaInvoiceId,
      setIsDirty,
    },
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
