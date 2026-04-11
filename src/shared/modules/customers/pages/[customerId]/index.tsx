import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Stack } from "@mui/material";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getCustomer } from "../../services";

import Container from "@/shared/modules/container";
// import { Breadcrumb } from "@/shared/ui/breadCrumb";

import { EditCustomerForm } from "./components/editCustomerForm";

import { IGetCustomerResponse } from "../../services/models/getCustomer";
// import {
//   AdminRoutes,
//   AdminRoutesLabel,
// } from "@/app/routes/privateRoutes/admin/types";
import { ICONS } from "@/shared/constants/icons";

const EditCustomerPage = () => {
  const { customerId } = useParams<{ customerId: string }>();

  const [customer, setCustomer] = useState<IGetCustomerResponse | null>(null);

  const {
    isPending: isLoading,
    isError,
    onSubmit: getCustomerById,
  } = useAbortableCall(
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
    if (customerId) {
      getCustomerById(Number(customerId));
    }
  }, []);


  return (
    <Container>
      {/* <Breadcrumb
        prevRoutes={[
          {
            title: AdminRoutesLabel[AdminRoutes.Home],
            path: AdminRoutes.Home,
          },
          {
            title: AdminRoutesLabel[AdminRoutes.Customers],
            path: AdminRoutes.Customers,
          },
        ]}
        isLoading={isLoading}
        currentRoute={`${AdminRoutesLabel[AdminRoutes.EditCustomer]} ${customer?.centerName
          }`}
      /> */}
      <Stack className="min-h-[calc(100vh-150px)]">
        {isLoading && (
          <div className="size-full flex items-center justify-center gap-2 border border-gray-300 rounded-sm">
            <ICONS.Loader className="size-5 animate-spin" />
            در حال دریافت اطلاعات مشتری...
          </div>
        )}

        <div className="h-[calc(100vh-150px)] overflow-y-auto relative">
          {customer && <EditCustomerForm customer={customer} />}
        </div>

        {isError && (
          <div className="size-full flex items-center justify-center gap-2 border border-gray-300 rounded-sm">
            <ICONS.ServerCrash className="size-5 text-rose-600" />
            مشکلی پیش آمده بعداً تلاش کنید.
          </div>
        )}
      </Stack>
    </Container>
  );
};

export default EditCustomerPage;
