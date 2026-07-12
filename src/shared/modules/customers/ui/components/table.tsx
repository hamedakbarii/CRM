import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
import { toggleCustomer } from "../../services";

import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import MuiTable from "@/shared/ui/table/muiTable";
import toast from "@/shared/ui/toast";
import { ToggleButton } from "@/shared/ui/toggleButton";
import { BadgeUI } from "@/shared/ui/badgeUI";

import { useCustomersCtx } from "../context/hooks";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetCustomersResponse } from "../../services/models/getCustomers";
import { ICONS } from "@/shared/constants/icons";
import {
  SoftwareStatus,
  SoftwareStatusLabel,
} from "@/shared/constants/enums/softwareStatus";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import {
  CenterTypes,
  CenterTypesLabel,
} from "@/shared/constants/enums/centerTypes";
import {
  ServerTypes,
  ServerTypesLabel,
} from "@/shared/constants/enums/serverTypes";
import { CustomerFilterTypeEnum } from "../context/interface";
import { toPersianDigit } from "@/shared/lib/helper/stringHelper";

export const Table = () => {
  const {
    handlers: { onNavigate },
  } = useTabCtx();
  const location = useLocation();
  const {
    states: {
      isLoading,
      customersList,
      selectedCustomer,
      pageNumber,
      pageSize,
      customerFilter,
    },
    actions: { setPageNumber, setPageSize, setSelectedCustomer },
    handlers: { getCustomersList },
  } = useCustomersCtx();

  const handleToggle = async (id: number, signal: AbortSignal) => {
    const res = await toggleCustomer(id, { signal });
    if (!res) return;

    const { message } = res;

    toast.success(message);
    getCustomersList({});
  };

  useEffect(() => {
    if (location.pathname === AdminRoutes.Customers) getCustomersList({});
  }, [pageNumber, pageSize, location.pathname]);

  // useEffect(() => {
  //   console.log("--customersList:", customersList);
  // }, [customersList]);

  const HasExpiringSupportColumns: IColumn<
    IGetCustomersResponse["list"][number]
  >[] = [
    {
      key: "picture",
      dataIndex: "picture",
      title: "تصویر",
      width: 60,
      render: (v: string, r) => {
        const imageSrc = v?.startsWith("data:")
          ? v
          : `data:image/jpeg;base64,${v}`;

        return (
          <div className="flex justify-center">
            {v ? (
              <div className="relative size-5.5 rounded-full overflow-hidden">
                <img
                  src={imageSrc}
                  alt={r.centerName}
                  className="object-fill"
                />
              </div>
            ) : (
              <ICONS.NoImage className="text-gray-500" />
            )}
          </div>
        );
      },
    },
    {
      key: "centerName",
      dataIndex: "centerName",
      title: "نام مرکز",
      width: 180,
      render: (v, r) => (
        <button
          className="hover:underline cursor-pointer text-sm"
          onClick={() => {
            onNavigate({
              title: `${AdminRoutesLabel[AdminRoutes.CustomerDetails]} ${
                r.centerName
              }`,
              path: `${AdminRoutes.Customers}/details/${r.customerId}`,
            });
          }}
        >
          {v}
        </button>
      ),
    },
    {
      key: "centerType",
      dataIndex: "centerType",
      title: "نوع مرکز",
      width: 80,
      render: (v: CenterTypes) =>
        v ? CenterTypesLabel[v] : CenterTypesLabel[v],
    },
    {
      key: "serverType",
      dataIndex: "serverType",
      title: "نوع سرور",
      width: 80,
      render: (v: ServerTypes) =>
        v ? ServerTypesLabel[v] : ServerTypesLabel[v],
    },
    {
      key: "iranCityName",
      dataIndex: "iranCityName",
      title: "شهر",
      width: 80,
      render: (v) => (v ? v : "-"),
    },
    // {
    //   key: "guideName",
    //   dataIndex: "guideName",
    //   title: "نام راهبر",
    //   width: 80,
    //   render: (v) => <p className="py-1.5">{v ? v : "-"} </p>,
    // },
    // {
    //   key: "guidePhone",
    //   dataIndex: "guidePhone",
    //   title: "تلفن راهبر",
    //   width: 80,
    //   render: (v) => (v ? toPersianDigits(v) : "-"),
    // },
    {
      key: "purchaseDate",
      dataIndex: "purchaseDate",
      title: "تاریخ خرید",
      width: 80,
      render: (v) => (v ? ToShamsiDate(v) : "-"),
    },
    {
      key: "lastSoftwareStatus",
      dataIndex: "lastSoftwareStatus",
      title: "آخرین تغییر وضعیت",
      width: 180,
      render: (v: SoftwareStatus) => (v ? SoftwareStatusLabel[v] : "-"),
    },
    {
      key: "managementFollowUp",
      dataIndex: "managementFollowUp",
      title: "نیاز به پیگیری مدیریت",
      width: 170,
      render: (v: boolean) => (
        <div className="flex justify-center">
          <BadgeUI
            varriant={v ? "error" : "success"}
            label={v ? "دارد" : "ندارد"}
            className="px-1 py-1 text-xs"
          />
        </div>
      ),
    },
    {
      key: "daysRemainingInContract",
      dataIndex: "daysRemainingInContract",
      title: "روز های باقی مانده",
      width: 170,
      render: (v: number) => <div>{toPersianDigit(v.toString())}</div>,
    },
    {
      key: "isContractSupport",
      dataIndex: "isContractSupport",
      title: "پشتیبانی",
      width: 120,
      render: (v: boolean) => (
        <div className="flex justify-center">
          <BadgeUI
            varriant={v ? "success" : "error"}
            label={v ? "دارد" : "ندارد"}
            className="px-1 py-1 text-xs"
          />
        </div>
      ),
    },
    {
      key: "status",
      dataIndex: "status",
      title: "وضعیت",
      width: 80,
      render: (v: boolean, r) => (
        <div className="flex justify-center">
          <ToggleButton
            currentStatus={v}
            onToggle={(_, signal) => handleToggle(r.customerId, signal)}
          />
        </div>
      ),
    },
  ];

  const columns: IColumn<IGetCustomersResponse["list"][number]>[] = [
    {
      key: "picture",
      dataIndex: "picture",
      title: "تصویر",
      width: 60,
      render: (v: string, r) => {
        const imageSrc = v?.startsWith("data:")
          ? v
          : `data:image/jpeg;base64,${v}`;

        return (
          <div className="flex justify-center">
            {v ? (
              <div className="relative size-5.5 rounded-full overflow-hidden">
                <img
                  src={imageSrc}
                  alt={r.centerName}
                  className="object-fill"
                />
              </div>
            ) : (
              <ICONS.NoImage className="text-gray-500" />
            )}
          </div>
        );
      },
    },
    {
      key: "centerName",
      dataIndex: "centerName",
      title: "نام مرکز",
      width: 180,
      render: (v, r) => (
        <button
          className="hover:underline cursor-pointer text-sm"
          onClick={() => {
            onNavigate({
              title: `${AdminRoutesLabel[AdminRoutes.CustomerDetails]} ${
                r.centerName
              }`,
              path: `${AdminRoutes.Customers}/details/${r.customerId}`,
            });
          }}
        >
          {v}
        </button>
      ),
    },
    {
      key: "centerType",
      dataIndex: "centerType",
      title: "نوع مرکز",
      width: 80,
      render: (v: CenterTypes) =>
        v ? CenterTypesLabel[v] : CenterTypesLabel[v],
    },
    {
      key: "serverType",
      dataIndex: "serverType",
      title: "نوع سرور",
      width: 80,
      render: (v: ServerTypes) =>
        v ? ServerTypesLabel[v] : ServerTypesLabel[v],
    },
    {
      key: "iranCityName",
      dataIndex: "iranCityName",
      title: "شهر",
      width: 80,
      render: (v) => (v ? v : "-"),
    },
    // {
    //   key: "guideName",
    //   dataIndex: "guideName",
    //   title: "نام راهبر",
    //   width: 80,
    //   render: (v) => <p className="py-1.5">{v ? v : "-"} </p>,
    // },
    // {
    //   key: "guidePhone",
    //   dataIndex: "guidePhone",
    //   title: "تلفن راهبر",
    //   width: 80,
    //   render: (v) => (v ? toPersianDigits(v) : "-"),
    // },
    {
      key: "purchaseDate",
      dataIndex: "purchaseDate",
      title: "تاریخ خرید",
      width: 80,
      render: (v) => (v ? ToShamsiDate(v) : "-"),
    },
    {
      key: "lastSoftwareStatus",
      dataIndex: "lastSoftwareStatus",
      title: "آخرین تغییر وضعیت",
      width: 180,
      render: (v: SoftwareStatus) => (v ? SoftwareStatusLabel[v] : "-"),
    },
    {
      key: "managementFollowUp",
      dataIndex: "managementFollowUp",
      title: "نیاز به پیگیری مدیریت",
      width: 170,
      render: (v: boolean) => (
        <div className="flex justify-center">
          <BadgeUI
            varriant={v ? "error" : "success"}
            label={v ? "دارد" : "ندارد"}
            className="px-1 py-1 text-xs"
          />
        </div>
      ),
    },
    {
      key: "isContractSupport",
      dataIndex: "isContractSupport",
      title: "پشتیبانی",
      width: 120,
      render: (v: boolean) => (
        <div className="flex justify-center">
          <BadgeUI
            varriant={v ? "success" : "error"}
            label={v ? "دارد" : "ندارد"}
            className="px-1 py-1 text-xs"
          />
        </div>
      ),
    },
    {
      key: "status",
      dataIndex: "status",
      title: "وضعیت",
      width: 80,
      render: (v: boolean, r) => (
        <div className="flex justify-center">
          <ToggleButton
            currentStatus={v}
            onToggle={(_, signal) => handleToggle(r.customerId, signal)}
          />
        </div>
      ),
    },
  ];

  const currentColumns =
    customerFilter === CustomerFilterTypeEnum.HasExpiringSupport
      ? HasExpiringSupportColumns
      : columns;

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="customerId"
        columns={currentColumns}
        selectedRow={selectedCustomer}
        data={customersList?.list ?? []}
        pageNumber={customersList?.pagination.pageNumber}
        totalPages={customersList?.pagination.totalPages}
        totalCount={customersList?.pagination.totalCount}
        pageSize={customersList?.pagination.pageSize}
        onClick={setSelectedCustomer}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />
    </div>
  );
};
