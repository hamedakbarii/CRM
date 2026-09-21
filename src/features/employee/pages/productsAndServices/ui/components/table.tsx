/* eslint-disable react-hooks/set-state-in-effect */
import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useProductsAndServicesCtx } from "../context/hooks";
import { useEffect, useState } from "react";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";

interface IProductRow {
  id: number;
  name: string;
  description: string;
  code: string;
  status: boolean;
  categoryName: string;
  type: string;
  discounts: unknown[];
}

interface IPaginationState {
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export const Table = () => {
  const {
    states: { pageNumber, pageSize },
    handlers: { getProductsListAsync },
    actions: { setPageNumber, setPageSize },
  } = useProductsAndServicesCtx();

  const {
    handlers: { onNavigate },
  } = useTabCtx();

  const [data, setData] = useState<IProductRow[]>([]);
  const [pagination, setPagination] = useState<IPaginationState | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const columns: IColumn<IProductRow>[] = [
    {
      key: "id",
      dataIndex: "id",
      title: "ردیف",
      width: 150,
      render: (v) => toPersianDigits(v),
    },
    {
      key: "name",
      dataIndex: "name",
      title: "نام",
      width: 150,
      render: (v, r) => (
        <button
          className="hover:underline"
          onClick={() => {
            onNavigate({
              title: `${EmployeeRoutesLabel[EmployeeRoutes.ProductsAndServicesDetails]} ${r.name}`,
              path: `${EmployeeRoutes.ProductsAndServices}/details/${r.id}`,
            });
          }}
        >
          {v}
        </button>
      ),
    },
    {
      key: "description",
      dataIndex: "description",
      title: "توضیحات",
      width: 150,
    },
    {
      key: "code",
      dataIndex: "code",
      title: "کد",
      width: 150,
      render: (v) => toPersianDigits(v),
    },
    {
      key: "status",
      dataIndex: "status",
      title: "وضعیت",
      width: 150,
      render: (value) => (value === true ? "فعال" : "غیرفعال"),
    },
    {
      key: "categoryName",
      dataIndex: "categoryName",
      title: "نام دسته بندی",
      width: 150,
      render: (value) => value || "-",
    },
    {
      key: "type",
      dataIndex: "type",
      title: "نوع",
      width: 150,
    },
    {
      key: "discounts",
      dataIndex: "discounts",
      title: "تخفیف‌ها",
      width: 150,
      render: (value) =>
        Array.isArray(value)
          ? toPersianDigits(value.length)
          : toPersianDigits(0),
    },
  ];

  const fetchData = async () => {
    setIsLoading(true);

    try {
      const response = await getProductsListAsync({
        PageNumber: pageNumber ?? 1,
        PageSize: pageSize ?? 50,
      });

      setData(response?.data?.list ?? []);
      setPagination(response?.data?.pagination ?? null);
    } catch (error) {
      console.error("Failed to load products list", error);
      setData([]);
      setPagination(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, [pageNumber, pageSize]);

  useEffect(() => {
    console.log("--data:", data);
  }, [data]);

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="id"
        columns={columns}
        data={data}
        pageNumber={pagination?.pageNumber ?? pageNumber ?? 1}
        totalPages={pagination?.totalPages}
        totalCount={pagination?.totalCount}
        pageSize={pagination?.pageSize ?? pageSize ?? 50}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />
    </div>
  );
};
