import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useEffect, useState } from "react";
import { useAccountCtx } from "../context/hooks";
import {
  toPersianDigits,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";
import { ICONS } from "@/shared/constants/icons";
import DeleteModal from "./deleteModal";
import EditModal from "./editModal";

export default function Table() {
  const {
    states: { accountsList, selectedAccount, accounts, isLoading },
    actions: { setSelectedAccount, setPageNumber, setPageSize },
    handlers: { getAllAccountsAsync },
  } = useAccountCtx();

  const [isShowDeleteModal, setIsShowDeleteModal] = useState<boolean>(false);
  const [isShowEditModal, setIsShowEditModal] = useState<boolean>(false);

  const columns: IColumn<any>[] = [
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 90,
      render: (v, record) => (
        <p
          className="text-primary-dark hover:underline"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedAccount(record);
            setIsShowEditModal(true);
          }}
        >
          {v}
        </p>
      ),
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
      title: "کد اقتصادی",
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
              className="text-red-500 transition-all duration-300"
            />
          </span>

          {/* <span
            onClick={(e) => {
              e.stopPropagation();
              setSelectedAccount(record);
              setIsShowEditModal(true);
            }}
            className="cursor-pointer"
          >
            <ICONS.Edit
              size={15}
              className="text-gray-500 transition-all duration-300 hover:text-green-500"
            />
          </span> */}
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
        loading={isLoading}
        rowKey="id"
        columns={columns}
        selectedRow={selectedAccount}
        data={Array.isArray(accountsList) ? accountsList : []}
        pageNumber={accounts?.pagination.pageNumber}
        totalPages={accounts?.pagination.totalPages}
        totalCount={accounts?.pagination.totalCount}
        pageSize={accounts?.pagination.pageSize}
        onClick={setSelectedAccount}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />

      {isShowDeleteModal && selectedAccount && (
        <DeleteModal
          selectedAccount={selectedAccount}
          setSelectedAccount={setSelectedAccount}
          onClose={() => setIsShowDeleteModal(false)}
        />
      )}

      {isShowEditModal && (
        <EditModal
          selectedAccount={selectedAccount}
          setSelectedAccount={setSelectedAccount}
          onClose={() => {
            setIsShowEditModal(false);
          }}
        />
      )}
    </div>
  );
}
