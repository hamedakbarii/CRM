import { useEffect } from "react";

import {
  toPersianTimes,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";
import { deleteCustomerActivity } from "@/shared/modules/customerActivities/services";

import MuiTable from "@/shared/ui/table/muiTable";
import { BadgeUI } from "@/shared/ui/badgeUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { useCustomerActivitiesCtx } from "../context/hooks";
import { EditCustomerActivity } from "./editCustomerActivity";
import toast from "@/shared/ui/toast";
import { PopoverCol } from "@/shared/ui/popoverCol";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetCustomerActivitiesResponse } from "@/shared/modules/customerActivities/services/models/getCustomerActivities";
import { ICONS } from "@/shared/constants/icons";

export const Table = () => {
  const {
    states: {
      isLoading,
      customerActivitiesList,
      selectedCustomerActivity,
      pageNumber,
      pageSize,
      actions,
      customerActivity,
    },
    actions: {
      setPageNumber,
      setPageSize,
      setSelectedCustomerActivity,
      setActions,
      setCustomerActivity,
    },
    handlers: { getCustomerActivitiesList, getCustomerActivityById },
  } = useCustomerActivitiesCtx();

  const confirm = useConfirm();

  const handleRemove = async (id: number) => {
    await confirm({
      description: "آیا از حذف این فعالیت مطمئنید؟",
    }).then(async () => {
      const res = await deleteCustomerActivity(id);
      if (!res) return;

      const { message } = res;
      toast.success(message);
      getCustomerActivitiesList({});
      setSelectedCustomerActivity(null);
    });
  };

  useEffect(() => {
    getCustomerActivitiesList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetCustomerActivitiesResponse["list"][number]>[] = [
    {
      key: "customerActivityId",
      dataIndex: "customerActivityId",
      title: "عملیات",
      width: 90,
      render: (_, r) => (
        <div className="flex justify-center gap-2">
          <TooltipUI title="ویرایش">
            <ButtonUI
              disabled={false}
              className="!min-w-fit !p-1 !bg-transparent !border-none !shadow-none group"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();

                setSelectedCustomerActivity(r);
                setActions((prev) => ({
                  ...prev,
                  edit: true,
                }));
                getCustomerActivityById(r.customerActivityId);
              }}
            >
              <ICONS.Edit className="text-sky-200 size-4 cursor-pointer group-hover:text-sky-600" />
            </ButtonUI>
          </TooltipUI>
          <TooltipUI title="حذف">
            <ButtonUI
              loading={false}
              className="!min-w-fit !p-1 !bg-transparent !border-none !shadow-none group"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();

                setSelectedCustomerActivity(r);
                handleRemove(r.customerActivityId);
              }}
            >
              <ICONS.Remove className="text-rose-200 size-4 cursor-pointer group-hover:text-rose-600" />
            </ButtonUI>
          </TooltipUI>
        </div>
      ),
    },
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 200,
      render: (v, r) => (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();

            setSelectedCustomerActivity(r);
            setActions((prev) => ({
              ...prev,
              edit: true,
            }));
            getCustomerActivityById(r.customerActivityId);
          }}
          className="hover:underline cursor-pointer"
        >
          <PopoverCol title={v} maxLengthValue={50} />
        </button>
      ),
    },
    {
      key: "employeeFullName",
      dataIndex: "employeeFullName",
      title: "نام کارمند",
      width: 250,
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
  ];

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="customerActivityId"
        columns={columns}
        selectedRow={selectedCustomerActivity}
        data={customerActivitiesList?.list ?? []}
        pageNumber={customerActivitiesList?.pagination.pageNumber}
        totalPages={customerActivitiesList?.pagination.totalPages}
        totalCount={customerActivitiesList?.pagination.totalCount}
        pageSize={customerActivitiesList?.pagination.pageSize}
        onClick={setSelectedCustomerActivity}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />

      {actions.edit && customerActivity && selectedCustomerActivity && (
        <EditCustomerActivity
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              edit: false,
            }));
            setSelectedCustomerActivity(null);
            setCustomerActivity(null);
          }}
        />
      )}
    </div>
  );
};
