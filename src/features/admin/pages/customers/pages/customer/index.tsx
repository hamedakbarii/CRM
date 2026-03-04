import { useParams } from "react-router-dom";
import { Stack } from "@mui/material";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { Breadcrumb } from "@/shared/ui/breadCrumb";
import Container from "@/shared/modules/container";
import SupportContracts from "@/shared/modules/supportContracts/ui";
import CustomerNotes from "@/shared/modules/customerNotes/ui";
import CustomerActivities from "@/shared/modules/customerActivities/ui";

import { CustomerProvider } from "./context";
import { useCustomerCtx } from "./context/hooks";
import { Info } from "./components/info";
import { Card } from "./components/card";

import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";

const CustomerPage = () => {
  return (
    <CustomerProvider>
      <CustomerDetail />
    </CustomerProvider>
  );
};

const CustomerDetail = () => {
  const {
    states: { isLoading, customer },
  } = useCustomerCtx();
  const { customerId } = useParams<{ customerId: string }>();
  const { userInfo } = useAppSelector((s) => s.user);

  if (!customer || !customerId) return null;

  return (
    <Container className="overflow-y-auto">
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
      <Stack className="w-full max-w-11/12 !mx-auto space-y-5">
        <Card title="اطلاعات مشتری">
          <Info />
        </Card>
        <Card accordion title="یادداشت‌ها">
          <CustomerNotes
            customerInfo={
              customer
                ? {
                    id: Number(customerId),
                    name: customer.userName,
                    picture: customer.picture?.picture ?? null,
                  }
                : undefined
            }
            employeeId={userInfo?.employeeId ? userInfo.employeeId : undefined}
          />
        </Card>
        <Card accordion title="قرارداد پشتیبانی">
          <SupportContracts />
        </Card>
        <Card accordion title="پیغام">
          <CustomerActivities customerId={Number(customerId)} />
        </Card>
      </Stack>
    </Container>
  );
};

export default CustomerPage;
