import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";
import { ICONS } from "@/shared/constants/icons";
import { IGetCustomerActivitiesResponse } from "@/shared/modules/customerActivities/services/models/getCustomerActivities";
import { useCustomerActivitiesCtx } from "@/shared/modules/customerActivities/ui/context/hooks";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { Card } from "@/shared/ui/card";
import { PopoverCol } from "@/shared/ui/popoverCol";
import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function MyActivitiesList() {
  const navigate = useNavigate();

  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useTabCtx();

  const {
    states: { isLoading, customerActivitiesList },
    // actions: { setSelectedCustomerActivity, setActions },
    handlers: { getCustomerActivitiesList },
  } = useCustomerActivitiesCtx();

  useEffect(() => {
    getCustomerActivitiesList({});
  }, []);

  const navigateHandler = (
    record: IGetCustomerActivitiesResponse["list"][number] & {
      recordType?: { key: number; label: string };
      customerId?: number;
    },
  ) => {
    const recordTypeKey = record.recordType?.key;

    if (recordTypeKey === 1) {
      const path = EmployeeRoutes.SalesProspectDetails.replace(
        ":salesProspectId",
        String(record.id),
      );

      onNavigate({
        title: EmployeeRoutesLabel[EmployeeRoutes.SalesProspectDetails],
        path,
      });
      return;
    }

    if (recordTypeKey === 2) {
      const path = EmployeeRoutes.SalesOpportunityDetails.replace(
        ":id",
        String(record.recordTypeId),
      );

      onNavigate({
        title: EmployeeRoutesLabel[EmployeeRoutes.SalesOpportunityDetails],
        path,
      });
      return;
    }

    if (recordTypeKey === 3) {
      const path = EmployeeRoutes.CustomerDetails.replace(
        ":customerId",
        String(record.recordTypeId),
      );

      onNavigate({
        title: EmployeeRoutesLabel[EmployeeRoutes.CustomerDetails],
        path: `${path}#customer-activities`,
      });
    }
  };

  const columns: IColumn<IGetCustomerActivitiesResponse["list"][number]>[] = [
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 50,
      render: (v) => (
        <button type="button">
          <PopoverCol title={v} maxLengthValue={50} />
        </button>
      ),
    },
    {
      key: "recordTypeName",
      dataIndex: "recordTypeName",
      title: "مرتبط با...",
      width: 100,
      render: (v, r) => (
        <div
          className="flex hover:underline cursor-pointer text-primary-dark"
          onClick={() => navigateHandler(r)}
        >
          <span>{r?.recordType?.label}</span>
          <PopoverCol title={`(${v})`} maxLengthValue={25} />
        </div>
      ),
    },
  ];

  return (
    <Card
      ishaveborders={false}
      title="لیست فعالیت های امروز من"
      className="w-full! h-full! rounded-none"
      actions={
        <div>
          <TooltipUI title={"بازنشانی"} placement="bottom">
            <ButtonUI
              onClick={() => {
                getCustomerActivitiesList({});
              }}
              className="!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
            >
              <ICONS.Refresh className="size-5 text-sky-600" />
            </ButtonUI>
          </TooltipUI>
        </div>
      }
    >
      <div className="size-full!">
        <MuiTable
          loading={isLoading}
          rowKey="id"
          columns={columns}
          data={customerActivitiesList?.list ?? []}
          showHeader={false}
          tableFooter={
            <div className="flex justify-center w-full my-auto">
              <button
                onClick={() => {
                  const path = `${EmployeeRoutes.CustomerActivities}`;
                  const exist = tabItems.find((t) => t.path === path);
                  if (!exist) {
                    onNavigate({
                      title: `${EmployeeRoutesLabel[EmployeeRoutes.CustomerActivities]}`,
                      path,
                    });
                  } else {
                    navigate(path);
                  }
                }}
                className="text-black text-sm font-medium bg-gray-300 w-full h-10 cursor-pointer transition-all duration-300 hover:opacity-70"
              >
                نمایش همه
              </button>
            </div>
          }
        />
      </div>
    </Card>
  );
}
