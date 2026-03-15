import { useEffect } from "react";

import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { deleteCustomerContact } from "@/shared/modules/customerContacts/services";

import toast from "@/shared/ui/toast";
import MuiTable from "@/shared/ui/table/muiTable";
import { BadgeUI } from "@/shared/ui/badgeUI";
import { useConfirm } from "@/app/providers/confirm/useConfirm";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ButtonUI } from "@/shared/ui/buttonUI";

import { useCustomerContactsCtx } from "../context/hooks";
import { EditCustomerContact } from "./editCustomerContact";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetCustomerContactsResponse } from "@/shared/modules/customerContacts/services/models/getCustomerContacts";
import {
  JobPosition,
  JobPositionLabels,
} from "@/shared/constants/enums/jobPosition";
import { ICONS } from "@/shared/constants/icons";

export const Table = () => {
  const {
    states: {
      isLoading,
      customerContactsList,
      customerContact,
      selectedCustomerContact,
      pageNumber,
      pageSize,
      actions,
    },
    actions: {
      setPageNumber,
      setPageSize,
      setSelectedCustomerContact,
      setCustomerContact,
      setActions,
    },
    handlers: { getCustomerContactsList, getCustomerContactById },
  } = useCustomerContactsCtx();
  const confirm = useConfirm();

  const handleRemove = async (id: number) => {
    await confirm({
      description: "آیا از حذف این مخاطب مطمئنید؟",
    }).then(async () => {
      const res = await deleteCustomerContact(id);
      if (!res) return;

      const { message } = res;
      toast.success(message);
      getCustomerContactsList({});
      setSelectedCustomerContact(null);
    });
  };

  useEffect(() => {
    getCustomerContactsList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetCustomerContactsResponse["list"][number]>[] = [
    {
      key: "fullName",
      dataIndex: "fullName",
      title: "نام",
      width: 250,
    },
    {
      key: "phone",
      dataIndex: "phone",
      title: "شماره تلفن",
      render: (v) => toPersianDigits(v),
      width: 160,
    },
    {
      key: "email",
      dataIndex: "email",
      title: "ایمیل",
      width: 160,
      render: (v: string | null) => (v ? v : "-"),
    },
    {
      key: "position",
      dataIndex: "position",
      title: "نقش",
      width: 130,
      render: (v: JobPosition) => JobPositionLabels[v],
    },
    {
      key: "isPrimaryForSoftware",
      dataIndex: "isPrimaryForSoftware",
      title: "راهبر سیستم",
      width: 120,
      render: (v: boolean) => (
        <div className="flex justify-center">
          <BadgeUI
            label={v ? "بله" : "خیر"}
            varriant={v ? "success" : "error"}
          />
        </div>
      ),
    },
    {
      key: "id",
      dataIndex: "id",
      title: "عملیات",
      width: 120,
      render: (_, r) => (
        <div className="flex justify-center gap-2">
          <TooltipUI title="ویرایش">
            <ButtonUI
              disabled={false}
              className="!min-w-fit !p-1 !bg-transparent !border-none !shadow-none"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();

                setSelectedCustomerContact(r);
                setActions((prev) => ({
                  ...prev,
                  edit: true,
                }));
                getCustomerContactById(r.id);
              }}
            >
              <ICONS.Edit className="text-sky-600 size-5 cursor-pointer" />
            </ButtonUI>
          </TooltipUI>
          <TooltipUI title="حذف">
            <ButtonUI
              loading={false}
              className="!min-w-fit !p-1 !bg-transparent !border-none !shadow-none"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();

                setSelectedCustomerContact(r);
                handleRemove(r.id);
              }}
            >
              <ICONS.Remove className="text-rose-600 size-5 cursor-pointer" />
            </ButtonUI>
          </TooltipUI>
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
        selectedRow={selectedCustomerContact}
        data={customerContactsList?.list ?? []}
        pageNumber={customerContactsList?.pagination.pageNumber}
        totalPages={customerContactsList?.pagination.totalPages}
        totalCount={customerContactsList?.pagination.totalCount}
        pageSize={customerContactsList?.pagination.pageSize}
        onClick={setSelectedCustomerContact}
        onPaginationLoad={(pn, ps) => {
          setPageNumber(pn + 1);
          setPageSize(ps);
        }}
      />

      {actions.edit && customerContact && (
        <EditCustomerContact
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              edit: false,
            }));
            setSelectedCustomerContact(null);
            setCustomerContact(null);
          }}
        />
      )}
    </div>
  );
};
