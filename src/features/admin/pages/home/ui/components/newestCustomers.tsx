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
            PageSize: 6,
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
          {truncateText(v)}
        </button>
      ),
    },
    {
      key: "status",
      dataIndex: "status",
      title: "وضعیت",
      width: 40,
      render: (value) => {
        return value === true ? (
          <span className="p-1 bg-primary-dark text-white rounded-sm">
            فعال
          </span>
        ) : (
          <span className="p-1 bg-red-500 text-white rounded-sm">غیر فعال</span>
        );
      },
    },
  ];

  return (
    <CustomersProvider>
      <Card
        title="جدیدترین مشتری‌ها"
        className="w-full md:w-1/2"
        actions={<NewestCustomersActions />}
      >
        <div className="h-11/12">
          <MuiTable
            loading={isLoading}
            rowKey="customerId"
            columns={columns}
            data={customersList?.list ?? []}
            showHeader={false}
            tableFooter={
              <div className="flex justify-center w-full my-auto">
                <button
                  onClick={() => {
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
    </CustomersProvider>
  );
};
