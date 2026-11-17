import { useEffect } from "react";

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
      // setPageNumber,
      // setPageSize,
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

      const { data } = res;
      toast.success(data);
      getCustomerContactsList({});
      setSelectedCustomerContact(null);
    });
  };

  useEffect(() => {
    getCustomerContactsList({});
  }, [pageNumber, pageSize]);

  const columns: IColumn<IGetCustomerContactsResponse>[] = [
    {
      key: "phone",
      dataIndex: "phone",
      title: "شماره تلفن",
      render: (v) => (
        <TooltipUI
          title={<div className="text-4xl font-bold tracking-wider">{v}</div>}
          placement="top"
        >
          <span className="cursor-pointer hover:text-blue-600 transition-colors text-xs">
            {v}
          </span>
        </TooltipUI>
      ),
      width: 150,
    },
    {
      key: "fullName",
      dataIndex: "fullName",
      title: "نام",
      width: 90,
      render: (v, r) => (
        <div className="text-xs">
          <span>{r?.personPrefix?.label} </span>
          <span>{v}</span>
        </div>
      ),
    },
    {
      key: "position",
      dataIndex: "position",
      title: "نقش",
      width: 70,
      render: (v) => <span className="text-xs">{v ? v.label : "-"}</span>,
    },
    {
      key: "isPrimaryForSoftware",
      dataIndex: "isPrimaryForSoftware",
      title: "راهبر سیستم",
      width: 90,
      render: (v: boolean) => (
        <div className="flex justify-center text-xs">
          <BadgeUI
            label={v ? "بله" : "خیر"}
            varriant={v ? "success" : "error"}
          />
        </div>
      ),
    },
    {
      key: "sendMessage",
      dataIndex: "sendMessage",
      title: "ارسال پیام",
      width: 90,
      render: (v: boolean) => (
        <div className="flex justify-center text-xs">
          <BadgeUI
            label={v === true ? "بله" : "خیر"}
            varriant={v ? "success" : "error"}
          />
        </div>
      ),
    },
    {
      key: "id",
      dataIndex: "id",
      title: "عملیات",
      width: 100,
      render: (_, r) => (
        <div className="flex justify-center gap-2">
          <TooltipUI title="ویرایش">
            <ButtonUI
              disabled={false}
              className="!min-w-fit !p-1 !bg-transparent !border-none !shadow-none group"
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
              <ICONS.Edit className="text-sky-300 size-4 cursor-pointer group-hover:text-sky-600" />
            </ButtonUI>
          </TooltipUI>
          <TooltipUI title="حذف">
            <ButtonUI
              loading={false}
              className="!min-w-fit !p-1 !bg-transparent !border-none !shadow-none group"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();

                setSelectedCustomerContact(r);
                handleRemove(r.id);
              }}
            >
              <ICONS.Remove className="text-rose-300 group-hover:text-rose-600 size-4 cursor-pointer" />
            </ButtonUI>
          </TooltipUI>
        </div>
      ),
    },
  ];

  // useEffect(() => {
  //   console.log("customerContactsList", customerContactsList);
  // }, [customerContactsList]);

  return (
    <div className="h-full">
      <MuiTable
        loading={isLoading}
        rowKey="id"
        columns={columns}
        selectedRow={selectedCustomerContact}
        data={customerContactsList ?? ([] as any)}
        // pageNumber={customerContactsList?.pagination.pageNumber}
        // totalPages={customerContactsList?.pagination.totalPages}
        // totalCount={customerContactsList?.pagination.totalCount}
        // pageSize={customerContactsList?.pagination.pageSize}
        // onClick={setSelectedCustomerContact}
        // onPaginationLoad={(pn, ps) => {
        //   setPageNumber(pn + 1);
        //   setPageSize(ps);
        // }}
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
