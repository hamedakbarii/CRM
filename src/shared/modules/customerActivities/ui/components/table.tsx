import { useEffect } from "react";
import {
  toPersianTimes,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";
import MuiTable from "@/shared/ui/table/muiTable";
import { PopoverCol } from "@/shared/ui/popoverCol";
// import { TooltipUI } from "@/shared/ui/tooltipUI";
import { BadgeUI } from "@/shared/ui/badgeUI";
import { useCustomerActivitiesCtx } from "../context/hooks";
import { EditCustomerActivity } from "./editCustomerActivity";
import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetCustomerActivitiesResponse } from "../../services/models/getCustomerActivities";
// import { ICONS } from "@/shared/constants/icons";

export const Table = () => {
  const {
    states: {
      isLoading,
      customerActivitiesList,
      selectedCustomerActivity,
      pageNumber,
      pageSize,
      actions,
      // customerActivity,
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
    getCustomerActivitiesList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetCustomerActivitiesResponse["list"][number]>[] = [
    {
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ ایجاد",
      width: 120,
      render: (v) => <span className="text-xs">{ToShamsiDate(v)}</span>,
    },
    {
      key: "recordType",
      dataIndex: "recordType",
      title: "نوع فعالیت",
      width: 120,
      render: (v) =>
        v && typeof v === "object" && "label" in v ? (
          <span className="text-xs">{v.label}</span>
        ) : (
          v || "-"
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
          className="hover:underline cursor-pointer text-primary-dark"
        >
          <PopoverCol title={v} maxLengthValue={50} className="text-xs" />
        </button>
      ),
    },
    {
      key: "recordTypeName",
      dataIndex: "recordTypeName",
      title: "نام هدف",
      width: 180,
      render: (v) => (v ? <span className="text-xs">{v}</span> : "-"),
    },
    {
      key: "completionTime",
      dataIndex: "completionTime",
      title: "تاریخ انجام",
      width: 200,
      render: (v) =>
        v ? <span className="text-xs">{ToShamsiDate(v)}</span> : "-",
    },
    {
      key: "employee",
      dataIndex: "employee",
      title: "کارمند",
      width: 200,
      render: (v) => <span className="text-xs">{v?.name}</span>,
    },
    {
      key: "completionHour",
      dataIndex: "completionHour",
      title: "زمان انجام",
      width: 80,
      render: (v) =>
        v ? <span className="text-xs">{toPersianTimes(v)}</span> : "-",
    },
    {
      key: "activityStatus",
      dataIndex: "activityStatus",
      title: "وضعیت فعالیت",
      width: 120,
      render: (v) => (
        <BadgeUI
          label={v.label}
          varriant={v.label === "انجام شده" ? "success" : "error"}
          className="mx-auto text-xs"
        />
      ),
    },
    {
      key: "description",
      dataIndex: "description",
      title: "توضیحات",
      width: 120,
      render: (v) => (
        <div className="flex justify-center text-xs">{v?.length ? v : "-"}</div>
      ),
    },
  ];

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey={"id" as any}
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

      {actions.edit && (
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
