import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useEffect, useState } from "react";
import {
  toPersianDigits,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";
import {
  deletProductAndServiceCategory,
  getAllProductCategories,
} from "../../services";
import { ICONS } from "@/shared/constants/icons";
import { DialogUI } from "@/shared/ui/dialogUI";
import toast from "@/shared/ui/toast";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { useProductsAndServicesCategoryCtx } from "../context/hooks";

export const Table = () => {
  const {
    states: { isLoading },
    actions: { setIsLoading },
  } = useProductsAndServicesCategoryCtx();

  const [data, setData] = useState<any[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const columns: IColumn<any>[] = [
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
      width: 200,
      render: (v) => v || "-",
    },
    {
      key: "code",
      dataIndex: "code",
      title: "کد",
      width: 150,
      render: (v) => v || "-",
    },
    {
      key: "description",
      dataIndex: "description",
      title: "توضیحات",
      width: 300,
      render: (v) => v || "-",
    },
    {
      key: "createdDate",
      dataIndex: "createdDate",
      title: "تاریخ ایجاد",
      width: 200,
      render: (v) => ToShamsiDate(v),
    },
    {
      key: "",
      dataIndex: "",
      title: "عملیات",
      width: 200,
      render: (_, record) => (
        <div className="flex justify-center items-center gap-2">
          <span
            onClick={(e) => {
              e.stopPropagation();
              setSelectedItem(record);
              setIsDeleteModalOpen(true);
            }}
            className="text-red-500 cursor-pointer hover:text-red-700 transition-colors"
          >
            <ICONS.Remove size={15} />
          </span>
        </div>
      ),
    },
  ];

  const fetchData = async (signal: AbortSignal) => {
    setIsLoading(true);

    try {
      const response = await getAllProductCategories(signal);
      console.log("response", response);
      setData(response?.data ?? []);
    } catch (error) {
      if ((error as any)?.name !== "AbortError") {
        console.error("Failed to load product categories", error);
      }
      setData([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedItem) return;

    setIsDeleting(true);
    try {
      await deletProductAndServiceCategory(
        selectedItem.id,
        new AbortController().signal,
      );

      toast.success("دسته بندی با موفقیت حذف شد");
      setIsDeleteModalOpen(false);
      setSelectedItem(null);

      const controller = new AbortController();
      await fetchData(controller.signal);
    } catch (err) {
      console.log(err);
      toast.error("خطا در حذف دسته بندی");
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller.signal);

    return () => {
      controller.abort();
    };
  }, []);

  return (
    <div className="h-full">
      <MuiTable loading={isLoading} rowKey="id" columns={columns} data={data} />

      {/* delete confirm handler */}
      <DialogUI
        open={isDeleteModalOpen}
        onClose={() => {
          if (!isDeleting) {
            setIsDeleteModalOpen(false);
            setSelectedItem(null);
          }
        }}
        title="حذف دسته بندی"
      >
        <div className="p-4">
          <p className="text-center text-lg">
            آیا از حذف دسته بندی
            <span className="font-bold text-red-500 mx-1">
              "{selectedItem?.name}"
            </span>
            اطمینان دارید؟
          </p>
          <p className="text-sm text-gray-500 text-center mt-2">
            این اقدام غیرقابل بازگشت است
          </p>

          <div className="flex justify-center gap-4 mt-6">
            <ButtonUI
              className="bg-red-500!"
              disabled={isDeleting}
              onClick={() => {
                setIsDeleteModalOpen(false);
                setSelectedItem(null);
              }}
            >
              انصراف
            </ButtonUI>
            <ButtonUI
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-gray-700!"
            >
              {isDeleting ? <>در حال حذف...</> : "حذف"}
            </ButtonUI>
          </div>
        </div>
      </DialogUI>
    </div>
  );
};
