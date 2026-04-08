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
import TasksCustom from "./components/tasksCustom/ui";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import CustomerLicences from "./components/licenceCustom/index";
import CustomerInvoices from "./components/customerInvioces";
import CustomerSystemAccess from "./components/customerSystemAccess";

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
    (error) => console.log("ERROR_IN_GETTING_CUSTOMER", error)
  );

  const handleActivityChange = () => {
    setRefreshKey((prev) => prev + 1);
  };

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
        currentRoute={`${AdminRoutesLabel[AdminRoutes.CustomerDetails]} ${customer?.centerName
          }`}
      />
      <Stack className="h-[calc(100vh-150px)]">
        {isLoading && (
          <div className="size-full flex items-center justify-center gap-2 border border-gray-300 rounded-sm">
            <ICONS.Loader className="size-5 animate-spin" />
            در حال دریافت اطلاعات تسک...
          </div>
        )}
        {customer && (
          <CustomerDetails
            customer={customer}
            refreshKey={refreshKey}
            onActivityChange={handleActivityChange}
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
}

const CustomerDetails = ({
  customer,
  refreshKey,
  onActivityChange,
}: CustomerDetailsProps) => {
  const { userInfo } = useAppSelector((s) => s.user);
  const {
    handlers: { onNavigate },
  } = useTabCtx();

  const handleEdit = () => {
    const path = `${AdminRoutes.Customers}/${customer.customerId}`;
    onNavigate({
      title: `${AdminRoutesLabel[AdminRoutes.EditCustomer]} ${customer.centerName
        }`,
      path,
    });
  };

  return (
    <Stack className="space-y-5 pb-10">
      <Card
        title="اطلاعات مشتری"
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
        <Info customer={customer} />
      </Card>
      <p
        className={cn(
          "p-2 border border-gray-300 rounded-sm text-center text-lg font-semibold text-white",
          customer.isContractSupport ? "bg-green-600" : "bg-rose-600"
        )}
      >
        {`استحقاق دریافت پشتیبانی: ${customer.isContractSupport ? "دارد" : "ندارد"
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
        <CustomerSystemAccess title="دسترسی سیستم مشتری"
          customer={{
            id: customer.customerId,
            name: customer.centerName,
          }}
          className="w-full lg:w-1/2"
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
          key={`open-${refreshKey}`}
          title={`فعالیت‌های ${ActivityStatusLabel[ActivityStatus.Open]} مشتری`}
          customerId={Number(customer.customerId)}
          status={ActivityStatus.Open}
          className="w-full lg:w-1/2 h-[450px]"
          onActivityChange={onActivityChange}
        />
        <CustomerActivitiesCustom
          key={`close-${refreshKey}`}
          title={`فعالیت‌های ${ActivityStatusLabel[ActivityStatus.Close]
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
    </Stack>
  );
};

export default CustomerDetailsPage;
