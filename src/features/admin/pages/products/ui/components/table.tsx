import { useEffect } from "react";

import MuiTable from "@/shared/ui/table/muiTable";
import { PopoverCol } from "@/shared/ui/popoverCol";

import { useProductsCtx } from "../context/hooks";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetProductsResponse } from "../../services/models/getProducts";
import { BadgeUI } from "@/shared/ui/badgeUI";

export const Table = () => {
  const {
    states: { isLoading, productsList, selectedProduct, pageNumber, pageSize },
    actions: { setPageNumber, setPageSize, setSelectedProduct },
    handlers: { getProductsList },
  } = useProductsCtx();

  useEffect(() => {
    getProductsList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetProductsResponse["list"][number]>[] = [
    {
      key: "name",
      dataIndex: "name",
      title: "عنوان",
      width: 150,
    },
    {
      key: "code",
      dataIndex: "code",
      title: "کد",
      width: 150,
    },
    {
      key: "description",
      dataIndex: "description",
      title: "توضیحات",
      render: (v) => <PopoverCol title={v} maxLengthValue={40} />,
      width: 250,
    },
    {
      key: "status",
      dataIndex: "status",
      title: "وضعیت",
      width: 150,
      render: (v: boolean) => (
        <div className="flex justify-center">
          <BadgeUI
            label={v ? "فعال" : "غیر فعال"}
            varriant={v ? "success" : "error"}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="id"
        columns={columns}
        selectedRow={selectedProduct}
        data={productsList?.list ?? []}
        pageNumber={productsList?.pagination.pageNumber}
        totalPages={productsList?.pagination.totalPages}
        totalCount={productsList?.pagination.totalCount}
        pageSize={productsList?.pagination.pageSize}
        onClick={setSelectedProduct}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />
    </div>
  );
};
