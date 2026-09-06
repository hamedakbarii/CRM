import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useSalesProspectActivitiesCtx } from "../context/hooks";
// import { IGetCustomerActivitiesResponse } from "@/shared/modules/customerActivities/services/models/getCustomerActivities";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import {
  toPersianTimes,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";
import { BadgeUI } from "@/shared/ui/badgeUI";
import { ICONS } from "@/shared/constants/icons";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { IGetSalesProspectByIdResponse } from "@/features/employee/pages/SalesProspect/services/types";

export const Table = ({
  data,
  canManage,
}: {
  data: any;
  canManage: boolean;
}) => {
  const {
    actions: { setSelectedActivity, setActions },
  } = useSalesProspectActivitiesCtx();

  const columns: IColumn<IGetSalesProspectByIdResponse[][number]>[] = [
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 200,
      render: (v, r) =>
        canManage ? (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();

              setSelectedActivity(r);
              setActions((prev) => ({
                ...prev,
                edit: true,
              }));
            }}
            className="hover:underline cursor-pointer text-primary-dark"
          >
            <PopoverCol title={v} maxLengthValue={50} />
          </button>
        ) : (
          <PopoverCol title={v} maxLengthValue={50} />
        ),
    },
    {
      key: "employee",
      dataIndex: "employee",
      title: "نام کارمند",
      width: 250,
      render: (_, r) => <span>{r?.employee?.name || "-"}</span>,
    },
    {
      key: "completionTime",
      dataIndex: "completionTime",
      title: "تاریخ انجام",
      width: 100,
      render: (v) => (
        <span className="text-gray-500">{v ? ToShamsiDate(v) : "-"}</span>
      ),
    },
    {
      key: "completionHour",
      dataIndex: "completionHour",
      title: "زمان انجام",
      width: 120,
      render: (v) => (
        <span className="text-gray-500">{v ? toPersianTimes(v) : "-"}</span>
      ),
    },
    {
      key: "description",
      dataIndex: "description",
      title: "توضیحات",
      width: 120,
      render: (v) => (
        <div className="flex justify-center">
          <BadgeUI
            className="p-0.5"
            label={v?.length > 0 ? "دارد" : "ندارد"}
            varriant={v?.length > 0 ? "success" : "error"}
          />
        </div>
      ),
    },

    {
      key: "customerActivityId",
      dataIndex: "customerActivityId",
      title: "عملیات",
      width: 90,
      render: (_, r) =>
        canManage ? (
          <div className="flex justify-center items-center">
            {/* <TooltipUI title="ویرایش">
            <ButtonUI
              disabled={false}
              className="!min-w-fit !p-1 !bg-transparent !border-none !shadow-none group"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();

                setSelectedActivity(r);
                setActions((prev) => ({
                  ...prev,
                  edit: true,
                }));
              }}
            >
              <ICONS.Edit className="text-sky-200 size-4 cursor-pointer group-hover:text-sky-600" />
            </ButtonUI>
          </TooltipUI> */}

            <TooltipUI title="حذف">
              <ButtonUI
                disabled={false}
                className="!min-w-fit !p-1 !bg-transparent !border-none !shadow-none group"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();

                  setSelectedActivity(r);
                  setActions((prev) => ({
                    ...prev,
                    delete: true,
                  }));
                }}
              >
                <ICONS.Remove className="size-4 cursor-pointer text-red-500 hover:opacity-70" />
              </ButtonUI>
            </TooltipUI>
          </div>
        ) : null,
    },
  ];

  return (
    <div className="h-full">
      <MuiTable
        // loading={isLoading}
        rowKey="id"
        columns={columns}
        data={Array.isArray(data) ? data : (data?.list ?? [])}
        onClick={setSelectedActivity}
      />
    </div>
  );
};
