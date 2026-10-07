import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useEffect, useState } from "react";
import { useAccountCtx } from "../context/hooks";
import {
  toPersianDigits,
  toPersianTimes,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";
import { ICONS } from "@/shared/constants/icons";
import DeleteModal from "./deleteModal";
import EditModal from "./editModal";
import { TooltipUI } from "@/shared/ui/tooltipUI";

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
      key: "createDate",
      dataIndex: "createDate",
      title: "تاریخ ایجاد",
      width: 90,
      render: (v) => {
        if (!v) return "-";

        const datePart = v.split("T")[0]; // "2026-08-11"
        const timePart = v.split("T")[1]?.split(".")[0]; // "08:38:27"

        return (
          <div className="flex justify-center items-center gap-2">
            <span className="text-xs text-gray-500">
              {toPersianTimes(timePart || v)}
            </span>
            <span className="text-xs font-medium">
              {ToShamsiDate(datePart)}
            </span>
          </div>
        );
      },
    },
    {
      key: "title",
      dataIndex: "title",
      title: "عنوان",
      width: 90,
      render: (v, record) => (
        <p
          className="text-primary-dark hover:underline text-xs"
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
      render: (v) =>
        v ? <span className="text-xs">{toPersianDigits(v)}</span> : "-",
    },
    {
      key: "cellPhoneNumber",
      dataIndex: "cellPhoneNumber",
      title: "تلفن همراه",
      width: 90,
      render: (v) =>
        v ? <span className="text-xs">{toPersianDigits(v)}</span> : "-",
    },
    {
      key: "economicCode",
      dataIndex: "economicCode",
      title: "کد اقتصادی",
      width: 90,
      render: (v) =>
        v ? <span className="text-xs">{toPersianDigits(v)}</span> : "-",
    },

    {
      key: "description",
      dataIndex: "description",
      title: "توضیحات",
      width: 90,
      render: (v) => (v ? <span className="text-xs">{v}</span> : "-"),
    },
    {
      key: "actions",
      dataIndex: "",
      title: "عملیات",
      width: 90,
      render: (_, record) => (
        <div className="flex justify-center items-center gap-2 text-xs">
          <span
            onClick={(e) => {
              e.stopPropagation();
              setSelectedAccount(record);
              setIsShowDeleteModal(true);
            }}
            className="cursor-pointer"
          >
            <TooltipUI title="حذف">
              <ICONS.Remove
                size={15}
                className="text-red-300 hover:text-red-500 transition-all duration-300"
              />
            </TooltipUI>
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
