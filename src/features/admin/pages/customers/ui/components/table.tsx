import { useEffect, useState } from "react";

import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
import { toggleCustomer } from "../../services";

import MuiTable from "@/shared/ui/table/muiTable";
import toast from "@/shared/ui/toast";
import { ToggleButton } from "@/shared/ui/toggleButton";

import CustomerDetails from "./customer";
import { useCustomersCtx } from "../context/hooks";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetCustomersResponse } from "../../services/models/getCustomers";
import { AccountTypeLabel } from "@/shared/constants/enums/accountType";
import { ICONS } from "@/shared/constants/icons";
import {
  SoftwareStatus,
  SoftwareStatusLabel,
} from "@/shared/constants/enums/softwareStatus";

const BASE_URL =
  import.meta.env.VITE_REACT_APP_API_BASE_URL?.replace(/\/api\/?$/, "") ?? "";

export const Table = () => {
  const {
    states: {
      isLoading,
      customersList,
      customer,
      selectedCustomer,
      pageNumber,
      pageSize,
    },
    actions: { setPageNumber, setPageSize, setSelectedCustomer, setCustomer },
    handlers: { getCustomersList, getCustomerById },
  } = useCustomersCtx();
  const [showCustomerDetail, setShowCustomerDetail] = useState(false);

  const handleToggle = async (id: number, signal: AbortSignal) => {
    const res = await toggleCustomer(id, { signal });
    if (!res) return;

    const { message } = res;

    toast.success(message);
    getCustomersList({});
  };

  useEffect(() => {
    getCustomersList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetCustomersResponse["list"][number]>[] = [
    {
      key: "picture",
      dataIndex: "picture",
      title: "تصویر",
      render: (v: string, r) => (
        <div className="flex justify-center">
          {v ? (
            <div className="relative size-10 rounded-full overflow-hidden">
              <img src={BASE_URL + v} alt={r.name} className="object-fill" />
            </div>
          ) : (
            <ICONS.NoImage className="text-gray-500" />
          )}
        </div>
      ),
    },
    {
      key: "name",
      dataIndex: "name",
      title: "نام",
      render: (v, r) => (
        <button
          className="hover:underline cursor-pointer"
          onClick={() => {
            setShowCustomerDetail(true);
            getCustomerById(r.customerId);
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
      render: (v: number) => AccountTypeLabel[v],
    },
    {
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ ایجاد",
      render: (v) => ToShamsiDate(v),
    },
    {
      key: "softwareStatus",
      dataIndex: "softwareStatus",
      title: "وضعیت نرم افزار",
      render: (v: SoftwareStatus) => SoftwareStatusLabel[v],
    },
    {
      key: "status",
      dataIndex: "status",
      title: "وضعیت",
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
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="customerId"
        columns={columns}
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
      {showCustomerDetail && customer && (
        <CustomerDetails
          onClose={() => {
            setShowCustomerDetail(false);
            setCustomer(null);
          }}
        />
      )}
    </div>
  );
};
