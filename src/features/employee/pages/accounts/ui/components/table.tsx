import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useEffect, useState } from "react";
import { useAccountCtx } from "../context/hooks";
import {
  toPersianDigits,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";
import { ICONS } from "@/shared/constants/icons";
import { deleteAccount } from "../../services";
import { DialogUI } from "@/shared/ui/dialogUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import toast from "react-hot-toast";

export default function Table() {
  const {
    states: { accountsList, selectedAccount },
    actions: { setSelectedAccount },
    handlers: { getAllAccountsAsync },
  } = useAccountCtx();

  const [isShowDeleteModal, setIsShowDeleteModal] = useState<boolean>(false);

  const { isPending: isDeleting, onSubmit: handleDelete } = useAbortableCall(
    async ({ signal }) => {
      if (!selectedAccount?.id) {
        throw new Error("شناسه حساب انتخاب نشده است");
      }

      const result = await deleteAccount(selectedAccount.id, { signal });
      return result;
    },
    () => {
      toast.success("حساب با موفقیت حذف شد");
      setIsShowDeleteModal(false);
      setSelectedAccount(null);
      getAllAccountsAsync();
    },
    (error) => {
      console.error("ERROR_IN_DELETE_ACCOUNT", error);
    },
  );

  const columns: IColumn<any>[] = [
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 90,
    },
    {
      key: "phoneNumber",
      dataIndex: "phoneNumber",
      title: "تلفن",
      width: 90,
      render: (v) => (v ? toPersianDigits(v) : "-"),
    },
    {
      key: "cellPhoneNumber",
      dataIndex: "cellPhoneNumber",
      title: "تلفن همراه",
      width: 90,
      render: (v) => (v ? toPersianDigits(v) : "-"),
    },
    {
      key: "economicCode",
      dataIndex: "economicCode",
      title: "کد اکونومی",
      width: 90,
      render: (v) => (v ? toPersianDigits(v) : "-"),
    },
    {
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ ایجاد",
      width: 90,
      render: (v) => (v ? ToShamsiDate(v) : "-"),
    },
    {
      key: "description",
      dataIndex: "description",
      title: "توضیحات",
      width: 90,
      render: (v) => (v ? v : "-"),
    },
    {
      key: "actions",
      dataIndex: "",
      title: "عملیات",
      width: 90,
      render: (_, record) => (
        <div className="flex justify-center items-center gap-2">
          <span
            onClick={(e) => {
              e.stopPropagation();
              setSelectedAccount(record);
              setIsShowDeleteModal(true);
            }}
            className="cursor-pointer"
          >
            <ICONS.Remove
              size={15}
              className="text-gray-500 transition-all duration-300 hover:text-red-500"
            />
          </span>
        </div>
      ),
    },
  ];

  useEffect(() => {
    getAllAccountsAsync();
  }, []);

  return (
    <div className="h-full">
      <MuiTable
        // loading={isLoading}
        rowKey="id"
        columns={columns}
        selectedRow={selectedAccount}
        data={Array.isArray(accountsList) ? accountsList : []}
        // pageNumber={reversedTicketsList?.pagination.pageNumber}
        // totalPages={reversedTicketsList?.pagination.totalPages}
        // totalCount={reversedTicketsList?.pagination.totalCount}
        // pageSize={reversedTicketsList?.pagination.pageSize}
        onClick={setSelectedAccount}
        // onPaginationLoad={(pn, ps) => {
        //   setPageNumber(pn + 1);
        //   setPageSize(ps);
        // }}
      />

      {isShowDeleteModal && selectedAccount && (
        <DialogUI
          title="حذف حساب"
          open
          onClose={() => {
            if (!isDeleting) {
              setIsShowDeleteModal(false);
              setSelectedAccount(null);
            }
          }}
        >
          <div className="py-4">
            <div className="flex flex-col items-center justify-center gap-3">
              <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
                <ICONS.Remove size={32} className="text-red-600" />
              </div>

              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-900">
                  آیا از حذف این حساب اطمینان دارید؟
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  این عمل غیرقابل بازگشت است و تمام اطلاعات مرتبط با این حساب
                  حذف خواهد شد.
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-center gap-3">
              <SubmitButtons
                submitLabel="حذف"
                onCancel={() => {
                  if (!isDeleting) {
                    setIsShowDeleteModal(false);
                    setSelectedAccount(null);
                  }
                }}
                onSubmit={handleDelete}
                loading={isDeleting}
              />
            </div>
          </div>
        </DialogUI>
      )}
    </div>
  );
}
