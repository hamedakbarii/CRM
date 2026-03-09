import { useEffect } from "react";

import { toggleProduct } from "../../services";

import toast from "@/shared/ui/toast";
import MuiTable from "@/shared/ui/table/muiTable";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { ToggleButton } from "@/shared/ui/toggleButton";

import { useProductsCtx } from "../context/hooks";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetProductsResponse } from "../../services/models/getProducts";

export const Table = () => {
  const {
    states: { isLoading, productsList, selectedProduct, pageNumber, pageSize },
    actions: { setPageNumber, setPageSize, setSelectedProduct },
    handlers: { getProductsList },
  } = useProductsCtx();

  const handleToggle = async (id: number, signal: AbortSignal) => {
    const res = await toggleProduct(id, { signal });
    if (!res) return;

    const { message } = res;

    toast.success(message);
    getProductsList({});
  };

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
      render: (v: boolean, r) => (
        <div className="flex justify-center">
          <ToggleButton
            currentStatus={v}
            onToggle={(_, signal) => handleToggle(r.id, signal)}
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
