import { createContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getCustomer } from "../../../services";

import { Breadcrumb } from "@/shared/ui/breadCrumb";

import { IGetCustomerResponse } from "../../../services/models/getCustomer";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import { ICtxValue } from "./interface";

const CustomerContext = createContext<ICtxValue | null>(null);

const CustomerProvider = ({ children }: { children: React.ReactNode }) => {
  const { customerId } = useParams<{ customerId: string }>();
  const [customer, setCustomer] = useState<IGetCustomerResponse | null>(null);

  const { isPending: isGetCustomerByIdLoading, onSubmit: getCustomerById } =
    useAbortableCall(
      async (id: number, { signal }) => {
        const { data } = await getCustomer(id, { signal });
        if (!data) return null;

        return data;
      },
      (data) => {
        setCustomer(data);
      },
      (error) => console.log("ERROR_IN_GETTING_CUSTOMER", error)
    );

  useEffect(() => {
    getCustomerById(Number(customerId));
  }, []);

  const isLoading = isGetCustomerByIdLoading;

  const values: ICtxValue = {
    states: {
      isLoading,
      customer,
    },
    actions: {},
    handlers: {
      getCustomerById,
    },
  };

  return (
    <CustomerContext value={values}>
      <Breadcrumb
        isLoading={isLoading}
        prevRoutes={[
          { title: AdminRoutesLabel[AdminRoutes.Home], path: AdminRoutes.Home },
          {
            title: AdminRoutesLabel[AdminRoutes.Customers],
            path: AdminRoutes.Customers,
          },
        ]}
        currentRoute={customer?.userName || ""}
      />

      {children}
    </CustomerContext>
  );
};

export { CustomerContext, CustomerProvider };
