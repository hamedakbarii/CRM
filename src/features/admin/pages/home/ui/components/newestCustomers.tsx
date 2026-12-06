import { useEffect, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { getCustomers } from "@/shared/modules/customers/services";

import { Card } from "@/shared/ui/card";
import MuiTable from "@/shared/ui/table/muiTable";

import { IColumn } from "@/shared/ui/table/muiTable";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import { IGetCustomersResponse } from "@/shared/modules/customers/services/models/getCustomers";
import { ICONS } from "@/shared/constants/icons";
import { useNavigate } from "react-router-dom";
import { NewestCustomersActions } from "./actions/newestCustomersAction";
import { CustomersProvider } from "@/shared/modules/customers/ui/context";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { ShowAllButton } from "@/shared/ui/showAllButton";

// const BASE_URL =
//   import.meta.env.VITE_REACT_APP_API_BASE_URL?.replace(/\/api\/?$/, "") ?? "";

export const NewestCustomers = () => {
  const navigate = useNavigate();
  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useTabCtx();
  useTabCtx();

  const [customersList, setCustomersList] =
    useState<IGetCustomersResponse | null>(null);

  const { isPending: isLoading, onSubmit: getCustomersList } =
    useAbortableCall<IGetCustomersResponse | null>(
      async ({ signal }) => {
        const { data } = await getCustomers(
          {
            PageNumber: 1,
            PageSize: 8,
          },
          { signal },
        );
        if (!data) return null;

        return data;
      },
      (data) => {
        setCustomersList(data);
      },
      (error) => console.log("ERROR_IN_GETTING_CUSTOMERS_LIST", error),
    );

  useEffect(() => {
    getCustomersList();
  }, []);

  const truncateText = (text: string, maxLength: number = 30) => {
    if (!text) return text;
    return text.length > maxLength
      ? `${text.substring(0, maxLength)}...`
      : text;
  };

  const columns: IColumn<IGetCustomersResponse["list"][number]>[] = [
    {
      key: "picture",
      dataIndex: "picture",
      title: "تصویر",
      width: 56,
      render: (v: string, r) => {
        const imageSrc = v?.startsWith("data:")
          ? v
          : `data:image/jpeg;base64,${v}`;

        return (
          <div className="flex justify-center">
            {v ? (
              <div className="relative size-7 shrink-0 overflow-hidden rounded-full ring-2 ring-gray-100">
                <img
                  src={imageSrc}
                  alt={r.centerName}
                  className="size-full object-cover"
                />
              </div>
            ) : (
              <div className="flex size-7 items-center justify-center rounded-full bg-gray-100 text-gray-400 ring-2 ring-gray-50">
                <ICONS.User className="size-4" />
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: "centerName",
      dataIndex: "centerName",
      title: "نام",
      width: 180,
      render: (v, r) => (
        <button
          title={v}
          className="mx-auto block max-w-full truncate cursor-pointer text-[13px] font-medium text-primary-dark hover:underline"
          onClick={() => {
            onNavigate({
              title: `${AdminRoutesLabel[AdminRoutes.CustomerDetails]} ${
                r.centerName
              }`,
              path: `${AdminRoutes.Customers}/details/${r.customerId}`,
            });
          }}
        >
          {truncateText(v)}
        </button>
      ),
    },
    {
      key: "status",
      dataIndex: "status",
      title: "وضعیت",
      width: 84,
      render: (value) => {
        const isActive = value === true;

        return (
          <div className="flex justify-center">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                isActive
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-rose-50 text-rose-600"
              }`}
            >
              <span
                className={`size-1.5 rounded-full ${
                  isActive ? "bg-emerald-500" : "bg-rose-500"
                }`}
              />
              {isActive ? "فعال" : "غیرفعال"}
            </span>
          </div>
        );
      },
    },
  ];

  const handleShowAll = () => {
    const path = `${AdminRoutes.Customers}`;
    const exist = tabItems.find((t) => t.path === path);
    if (!exist) {
      onNavigate({
        title: `${AdminRoutesLabel[AdminRoutes.Customers]}`,
        path,
      });
    } else {
      navigate(path);
    }
  };

  const customersCount = customersList?.list?.length ?? 0;

  return (
    <CustomersProvider initialFetch={false}>
      <Card
        title={
          <span className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
              <ICONS.User className="size-4" />
            </span>
            <span className="text-sm font-semibold text-gray-800">
              جدیدترین مشتری‌ها
            </span>
            {customersCount > 0 && (
              <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-500">
                {toPersianDigits(customersCount)}
              </span>
            )}
          </span>
        }
        className="w-full lg:w-1/2 xl:w-full 2xl:w-1/2 h-[360px] flex flex-col overflow-hidden bg-white shadow-sm"
        bodyClassName="flex min-h-0 flex-1 flex-col p-2"
        actions={<NewestCustomersActions />}
      >
        <div className="dashboard-scroll relative min-h-0 flex-1 overflow-hidden">
          <MuiTable
            loading={isLoading}
            rowKey="customerId"
            columns={columns}
            data={customersList?.list ?? []}
            showHeader={false}
            boxProps={{ className: "!min-h-0 border-gray-100" }}
          />
        </div>

        <ShowAllButton onClick={handleShowAll} />
      </Card>
    </CustomersProvider>
  );
};
