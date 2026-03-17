import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Stack } from "@mui/material";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { getCustomer } from "../../services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";

import Container from "@/shared/modules/container";
import { Breadcrumb } from "@/shared/ui/breadCrumb";
import { cn } from "@/shared/lib";

import CustomerActivitiesCustom from "./components/customerActivitiesCustom/ui";
import CustomerContactsCustom from "./components/customerContactsCustom/ui";
import CustomerNotesCustom from "./components/customerNotesCustom/ui";
import SupportContractsCustom from "./components/supportContractsCustom/ui";

import { Card } from "@/shared/ui/card";
import { Info } from "./components/info";
import { SoftwareStatusStage } from "./components/softwareStatusStage";

import { IGetCustomerResponse } from "../../services/models/getCustomer";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import { ICONS } from "@/shared/constants/icons";
import {
  ActivityStatus,
  ActivityStatusLabel,
} from "@/shared/constants/enums/activityStatus";

interface CustomerDetailsProps {
  customer: IGetCustomerResponse;
}

const CustomerDetailsPage = () => {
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
    <Container className="overflow-y-auto">
      <Breadcrumb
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
        currentRoute={`${AdminRoutesLabel[AdminRoutes.CustomerDetails]} ${
          customer?.centerName
        }`}
      />
      <Stack className="h-[calc(100vh-140px)]">
        {isLoading && (
          <div className="size-full flex items-center justify-center gap-2 border border-gray-300 rounded-sm">
            <ICONS.Loader className="size-5 animate-spin" />
            در حال دریافت اطلاعات تسک...
          </div>
        )}
        {customer && <CustomerDetails customer={customer} />}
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

const CustomerDetails = ({ customer }: CustomerDetailsProps) => {
  const { userInfo } = useAppSelector((s) => s.user);

  return (
    <Stack className="space-y-5">
      <Card title="اطلاعات مشتری">
        <Info customer={customer} />
      </Card>
      <p
        className={cn(
          "p-2 border border-gray-300 rounded-sm text-center text-lg font-semibold",
          customer.isContractSupport ? "bg-green-600" : "bg-rose-600"
        )}
      >
        {`استحقاق دریافت پشتیبانی: ${
          customer.isContractSupport ? "دارد" : "ندارد"
        }`}
      </p>
      <Card title="وضعیت بهره برداری">
        <SoftwareStatusStage customer={customer} />
      </Card>
      <Stack className="!flex-col lg:!flex-row gap-3">
        <CustomerContactsCustom
          customerId={customer.customerId}
          title="مخاطبین"
          className="w-full lg:w-1/2"
        />

        <SupportContractsCustom
          title="قرارداد پشتیبانی"
          className="w-full lg:w-1/2"
          customerId={customer.customerId}
        />
      </Stack>
      <CustomerNotesCustom
        title="یادداشت‌ها"
        customerInfo={
          customer
            ? {
                id: Number(customer.customerId),
                name: customer.centerName,
                picture: customer.picture ?? null,
              }
            : undefined
        }
        employeeId={userInfo?.employeeId ? userInfo.employeeId : undefined}
        className="h-[600px]"
      />
      <Stack className="!flex-col lg:!flex-row gap-3">
        <CustomerActivitiesCustom
          title={`فعالیت‌های ${
            ActivityStatusLabel[ActivityStatus.Close]
          } مشتری`}
          customerId={Number(customer.customerId)}
          status={ActivityStatus.Close}
          className="w-full lg:w-1/2"
        />
        <CustomerActivitiesCustom
          title={`فعالیت‌های ${ActivityStatusLabel[ActivityStatus.Open]} مشتری`}
          customerId={Number(customer.customerId)}
          status={ActivityStatus.Open}
          className="w-full lg:w-1/2"
        />
      </Stack>
    </Stack>
  );
};

export default CustomerDetailsPage;
