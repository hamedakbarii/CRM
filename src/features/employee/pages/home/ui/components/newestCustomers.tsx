import { useEffect, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import {
  getCustomers,
  toggleCustomer,
} from "@/shared/modules/customers/services";
import { ToggleButton } from "@/shared/ui/toggleButton";

import toast from "@/shared/ui/toast";
import { Card } from "@/shared/ui/card";
import MuiTable from "@/shared/ui/table/muiTable";

import { IColumn } from "@/shared/ui/table/muiTable";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import { IGetCustomersResponse } from "@/shared/modules/customers/services/models/getCustomers";
import { ICONS } from "@/shared/constants/icons";
import {
  SoftwareStatus,
  SoftwareStatusLabel,
} from "@/shared/constants/enums/softwareStatus";
import { AccountTypeLabel } from "@/shared/constants/enums/accountType";

const BASE_URL =
  import.meta.env.VITE_REACT_APP_API_BASE_URL?.replace(/\/api\/?$/, "") ?? "";

export const NewestCustomers = () => {
  const {
    handlers: { onNavigate },
  } = useTabCtx();

  const [customersList, setCustomersList] =
    useState<IGetCustomersResponse | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { isPending: isLoading, onSubmit: getCustomersList } =
    useAbortableCall<IGetCustomersResponse | null>(
      async ({ signal }) => {
        const { data } = await getCustomers(
          {
            PageNumber: pageNumber,
            PageSize: pageSize,
          },
          { signal }
        );
        if (!data) return null;

        return data;
      },
      (data) => {
        setCustomersList(data);
      },
      (error) => console.log("ERROR_IN_GETTING_CUSTOMERS_LIST", error)
    );

  const handleToggle = async (id: number, signal: AbortSignal) => {
    const res = await toggleCustomer(id, { signal });
    if (!res) return;

    const { message } = res;

    toast.success(message);
    getCustomersList();
  };

  useEffect(() => {
    getCustomersList();
  }, []);

  const columns: IColumn<IGetCustomersResponse["list"][number]>[] = [
    {
      key: "picture",
      dataIndex: "picture",
      title: "تصویر",
      width: 60,
      render: (v: string, r) => (
        <div className="flex justify-center">
          {v ? (
            <div className="relative size-10 rounded-full overflow-hidden">
              <img
                src={BASE_URL + v}
                alt={r.centerName}
                className="object-fill"
              />
            </div>
          ) : (
            <ICONS.NoImage className="text-gray-500" />
          )}
        </div>
      ),
    },
    {
      key: "centerName",
      dataIndex: "centerName",
      title: "نام",
      width: 180,
      render: (v, r) => (
        <button
          className="hover:underline cursor-pointer"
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
      key: "accountType",
      dataIndex: "accountType",
      title: "نوع حساب",
      width: 80,
      render: (v: number) => AccountTypeLabel[v],
    },
    {
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ ایجاد",
      width: 150,
      render: (v) => ToShamsiDate(v),
    },
    {
      key: "softwareStatus",
      dataIndex: "softwareStatus",
      title: "وضعیت نرم افزار",
      width: 180,
      render: (v: SoftwareStatus) => SoftwareStatusLabel[v],
    },
    {
      key: "lastSoftwareStatus",
      dataIndex: "lastSoftwareStatus",
      title: "آخرین تغییر وضعیت",
      width: 180,
      render: (v: SoftwareStatus) => SoftwareStatusLabel[v],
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

  return (
    <Card title="جدیدترین مشتری‌ها" className="w-1/2">
      <div className="h-11/12">
        <MuiTable
          loading={isLoading}
          rowKey="customerId"
          columns={columns}
          data={customersList?.list ?? []}
          pageNumber={customersList?.pagination.pageNumber}
          totalPages={customersList?.pagination.totalPages}
          totalCount={customersList?.pagination.totalCount}
          pageSize={customersList?.pagination.pageSize}
          onPaginationLoad={(pn, ps) => {
            setPageNumber(pn + 1);
            setPageSize(ps);
          }}
        />
      </div>
    </Card>
  );
};
