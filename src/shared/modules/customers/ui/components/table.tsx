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
    getCustomersList({
      productId: null,
    });
  };

  useEffect(() => {
    if (location.pathname === AdminRoutes.Customers)
      getCustomersList({
        productId: null,
      });
  }, [pageNumber, pageSize, location.pathname]);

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
      key: "iranCityName",
      dataIndex: "iranCityName",
      title: "شهر",
      width: 80,
      render: (v) => (v ? v : "-"),
    },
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
            varriant={v ? "success" : "error"}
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
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ ایجاد",
      width: 100,
      render: (v) => <span className="text-xs">{ToShamsiDate(v)}</span>,
    },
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
      width: 300,
      render: (v, r) => (
        <button
          className="hover:underline cursor-pointer text-sm text-primary-dark text-xs"
          onClick={() => {
            onNavigate({
              title: `${AdminRoutesLabel[AdminRoutes.CustomerDetails]} ${r.centerName}`,
              path: `${AdminRoutes.Customers}/details/${r.customerId}`,
            });
          }}
        >
          {v}
        </button>
      ),
    },
    {
      key: "iranCityName",
      dataIndex: "iranCityName",
      title: "شهر",
      width: 80,
      render: (v) =>
        v ? (
          <span className="text-xs">{v}</span>
        ) : (
          <span className="text-xs">-</span>
        ),
    },
    {
      key: "parsiztab",
      dataIndex: "contracts",
      title: "پارسیزطب",
      width: 100,
      render: (contracts) => {
        if (!contracts || !contracts.length) return "-";
        const parsiz = contracts.find((c) => c.productName === "پارسیزطب");
        if (!parsiz) return "-";
        return (
          <div className="flex items-center justify-center">
            <span
              className={`w-2.5 h-2.5 rounded-full ${parsiz.isActive ? "bg-green-500" : "bg-red-500"}`}
            ></span>
          </div>
        );
      },
    },
    {
      key: "doctormit",
      dataIndex: "contracts",
      title: "دکترمیت",
      width: 100,
      render: (contracts) => {
        if (!contracts || !contracts.length) return "-";
        const doctormit = contracts.find((c) => c.productName === "دکترمیت");
        if (!doctormit) return "-";
        return (
          <div className="flex items-center justify-center">
            <span
              className={`w-2.5 h-2.5 rounded-full ${doctormit.isActive ? "bg-green-500" : "bg-red-500"}`}
            ></span>
          </div>
        );
      },
    },
    {
      key: "automation",
      dataIndex: "contracts",
      title: "اتوماسیون",
      width: 100,
      render: (contracts) => {
        if (!contracts || !contracts.length) return "-";
        const automation = contracts.find(
          (c) => c.productName === "اتوماسیون پارسیز",
        );
        if (!automation) return "-";
        return (
          <div className="flex items-center justify-center">
            <span
              className={`w-2.5 h-2.5 rounded-full ${automation.isActive ? "bg-green-500" : "bg-red-500"}`}
            ></span>
          </div>
        );
      },
    },
    {
      key: "accounting",
      dataIndex: "contracts",
      title: "حسابداری",
      width: 100,
      render: (contracts) => {
        if (!contracts || !contracts.length) return "-";
        const accountant = contracts.find((c) => c.productName === "حسابداری");
        if (!accountant) return "-";
        return (
          <div className="flex items-center justify-center">
            <span
              className={`w-2.5 h-2.5 rounded-full ${accountant.isActive ? "bg-green-500" : "bg-red-500"}`}
            ></span>
          </div>
        );
      },
    },
    {
      key: "managementFollowUp",
      dataIndex: "managementFollowUp",
      title: "نیاز به پیگیری مدیریت",
      width: 170,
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
