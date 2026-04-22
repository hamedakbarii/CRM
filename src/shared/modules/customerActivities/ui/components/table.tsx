import { useEffect } from "react";

import {
  toPersianTimes,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";
import { deleteCustomerActivity } from "../../services";

import MuiTable from "@/shared/ui/table/muiTable";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { BadgeUI } from "@/shared/ui/badgeUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { useCustomerActivitiesCtx } from "../context/hooks";
import { EditCustomerActivity } from "./editCustomerActivity";
import toast from "@/shared/ui/toast";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetCustomerActivitiesResponse } from "../../services/models/getCustomerActivities";
import {
  ActivityType,
  ActivityTypeLabel,
} from "@/shared/constants/enums/activityType";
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

  useEffect(() => {
    console.log("customerActivity==>", customerActivitiesList);
  }, [customerActivitiesList]);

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
      key: "type",
      dataIndex: "type",
      title: "نوع فعالیت",
      width: 120,
      render: (v: ActivityType) => ActivityTypeLabel[v],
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
      key: "contractSupport",
      dataIndex: "contractSupport",
      title: "نام مشتری",
      width: 180,
      render: (v) =>
        v ? (
          <div className="flex items-center justify-center gap-1.5">
            <span>{v.customerName}</span>
            <TooltipUI
              title={
                <div className="space-y-1 py-1 px-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold">بازه قرارداد:</span>
                    <span>{`${ToShamsiDate(v.startDate)} - ${ToShamsiDate(
                      v.endDate
                    )}`}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold">وضعیت:</span>
                    <BadgeUI
                      label={v.isActive ? "فعال" : "غیرفعال"}
                      varriant={v.isActive ? "success" : "error"}
                    />
                  </div>
                </div>
              }
            >
              <ICONS.MoreInfo className="size-4.5" />
            </TooltipUI>
          </div>
        ) : (
          "-"
        ),
    },
    {
      key: "completionTime",
      dataIndex: "completionTime",
      title: "تاریخ انجام",
      width: 200,
      render: (v) => (v ? ToShamsiDate(v) : "-"),
    },
    {
      key: "completionHour",
      dataIndex: "completionHour",
      title: "زمان انجام",
      width: 80,
      render: (v) => (v ? toPersianTimes(v) : "-"),
    },
    // {
    //   key: "completionHour",
    //   dataIndex: "completionHour",
    //   title: "وضعیت انجام",
    //   width: 100,
    //   render: (v) => (v ? toPersianTimes(v) : "-"),
    // },
    {
      key: "activityStatus",
      dataIndex: "activityStatus",
      title: "وضعیت فعالیت",
      width: 120,
      render: (v: boolean) => (
        <BadgeUI
          label={v ? "انجام شده" : "انجام نشده"}
          varriant={v ? "success" : "error"}
          className="mx-auto"
        />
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
      width: 120,
      render: (_, r) => (
        <div className="flex justify-center gap-2">
          <TooltipUI title="ویرایش">
            <ButtonUI
              disabled={false}
              className="!min-w-fit !p-1 !bg-transparent !border-none !shadow-none"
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
              <ICONS.Edit className="text-sky-600 size-5 cursor-pointer" />
            </ButtonUI>
          </TooltipUI>
          <TooltipUI title="حذف">
            <ButtonUI
              loading={false}
              className="!min-w-fit !p-1 !bg-transparent !border-none !shadow-none"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();

                setSelectedCustomerActivity(r);
                handleRemove(r.customerActivityId);
              }}
            >
              <ICONS.Remove className="text-rose-600 size-5 cursor-pointer" />
            </ButtonUI>
          </TooltipUI>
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
