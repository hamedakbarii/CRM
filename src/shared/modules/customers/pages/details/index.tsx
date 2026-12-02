import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Stack } from "@mui/material";
import { getCustomer } from "../../services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import Container from "@/shared/modules/container";

import { Card } from "@/shared/ui/card";
import { Info } from "./components/info";
import { IGetCustomerResponse } from "../../services/models/getCustomer";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import { ICONS } from "@/shared/constants/icons";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { TooltipUI } from "@/shared/ui/tooltipUI";

import Products from "./components/Products/products";
import CustomerNotesCustom from "./components/customerNotesCustom/ui";
import CustomerActivitiesCustom from "./components/customerActivitiesCustom/ui";
import {
  ActivityStatus,
  ActivityStatusLabel,
} from "@/shared/constants/enums/activityStatus";
import CustomerLicences from "./components/licenceCustom";
import CustomerInvoices from "./components/customerInvioces";
import TasksCustom from "./components/tasksCustom/ui";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import CustomerSystemAccess from "./components/customerSystemAccess";
import SupportContractsCustom from "./components/supportContractsCustom/ui";
import CustomerContactsCustom from "./components/customerContactsCustom/ui";
import SmsLog from "./components/smsLog/ui";
import Loading from "@/shared/ui/loading";

const CustomerDetailsPage = () => {
  const { customerId } = useParams<{ customerId: string }>();
  const [customer, setCustomer] = useState<IGetCustomerResponse | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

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
    (error) => console.log("ERROR_IN_GETTING_CUSTOMER", error),
  );

  const handleActivityChange = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const handleCustomerSaved = () => {
    if (customerId) {
      getCustomerById(Number(customerId));
    }
  };

  useEffect(() => {
    if (customerId) {
      getCustomerById(Number(customerId));
    }
  }, []);

  return (
    <Container>
      <Stack>
        {isLoading && (
          // <div className="size-full flex items-center justify-center gap-2 border border-gray-300 rounded-sm">
          //   <ICONS.Loader className="size-5 animate-spin" />
          //   در حال دریافت اطلاعات مشتری...
          // </div>
          <Loading label="در حال دریافت اطلاعات مشتری..." />
        )}

        {customer && (
          <CustomerDetails
            customer={customer}
            refreshKey={refreshKey}
            onActivityChange={handleActivityChange}
            onSaved={handleCustomerSaved}
          />
        )}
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

interface CustomerDetailsProps {
  customer: IGetCustomerResponse;
  refreshKey: number;
  onActivityChange: () => void;
  onSaved: () => void;
}

const CustomerDetails = ({
  customer,
  refreshKey,
  onActivityChange,
  onSaved,
}: CustomerDetailsProps) => {
  const {
    handlers: { onNavigate },
  } = useTabCtx();

  const handleEdit = () => {
    const path = `${AdminRoutes.Customers}/${customer.customerId}`;
    onNavigate({
      title: `${AdminRoutesLabel[AdminRoutes.EditCustomer]} ${
        customer.centerName
      }`,
      path,
    });
  };

  const { userInfo } = useAppSelector((s) => s.user);

  return (
    <Stack className="space-y-5 pb-10">
      <Card
        title={
          <>
            اطلاعات مشتری ( <strong> {customer?.centerName} </strong> )
          </>
        }
        actions={
          <TooltipUI title="ویرایش">
            <ButtonUI
              type="button"
              className="!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
              onClick={handleEdit}
            >
              <ICONS.Edit className="size-5 text-sky-600" />
            </ButtonUI>
          </TooltipUI>
        }
      >
        <Info customer={customer} onSaved={onSaved} />
      </Card>

      <Products
        customer={customer}
        refreshKey={refreshKey}
        onActivityChange={onActivityChange}
        onSaved={onSaved}
      />

      <CustomerNotesCustom
        title="یادداشت های مشتری"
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
        className="min-h-[300px]"
      />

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
        <CustomerSystemAccess
          title="دسترسی سیستم مشتری"
          customer={{
            id: customer.customerId,
            name: customer.centerName,
          }}
          className="w-full lg:w-1/2"
        />
      </Stack>

      <Stack id="customer-activities" className="!flex-col lg:!flex-row gap-3">
        <CustomerActivitiesCustom
          key={`open-${refreshKey}`}
          title={`فعالیت‌های ${ActivityStatusLabel[ActivityStatus.Open]} مشتری`}
          customerId={Number(customer.customerId)}
          status={ActivityStatus.Open}
          className="w-full lg:w-1/2 h-[450px]"
          onActivityChange={onActivityChange}
        />
        <CustomerActivitiesCustom
          key={`close-${refreshKey}`}
          title={`فعالیت‌های ${
            ActivityStatusLabel[ActivityStatus.Close]
          } مشتری`}
          customerId={Number(customer.customerId)}
          status={ActivityStatus.Close}
          className="w-full lg:w-1/2 h-[450px]"
          onActivityChange={onActivityChange}
        />
      </Stack>
      <Stack className="flex !flex-col lg:!flex-row flex-row gap-3">
        <CustomerLicences
          className="w-full lg:w-1/2 h-[450px]"
          title="لایسنس های مشتری"
          customerId={customer.customerId}
        />
        <CustomerInvoices
          className="w-full lg:w-1/2 h-[450px]"
          title="فاکتور های مشتری"
          customerId={customer.customerId}
        />
      </Stack>

      <TasksCustom
        title="تسک‌ها"
        customer={{
          id: customer.customerId,
          name: customer.centerName,
        }}
      />

      <SmsLog
        title="تاریخچه پیامک"
        customer={{
          id: customer.customerId,
          name: customer.centerName,
        }}
      />
    </Stack>
  );
};

export default CustomerDetailsPage;
