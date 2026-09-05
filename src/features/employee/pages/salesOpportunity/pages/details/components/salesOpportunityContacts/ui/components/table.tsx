import { deleteCustomerContact } from "@/shared/modules/customerContacts/services";

import toast from "@/shared/ui/toast";
import MuiTable from "@/shared/ui/table/muiTable";
import { BadgeUI } from "@/shared/ui/badgeUI";
import { useConfirm } from "@/app/providers/confirm/useConfirm";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ButtonUI } from "@/shared/ui/buttonUI";

import { IColumn } from "@/shared/ui/table/muiTable";
import { IGetCustomerContactsResponse } from "@/shared/modules/customerContacts/services/models/getCustomerContacts";
import {
  JobPosition,
  JobPositionLabels,
} from "@/shared/constants/enums/jobPosition";
import { ICONS } from "@/shared/constants/icons";
import { useSalesOpportunityContact } from "../context/hooks";
import { EditOpportunityContactModal } from "./editContactModal";

export const Table = ({ data, onContactAdded }: any) => {
  const {
    states: { selectedContact, actions },
    actions: { setSelectedContact, setActions },
  } = useSalesOpportunityContact();

  const confirm = useConfirm();

  const handleRemove = async (id: number) => {
    await confirm({
      description: "آیا از حذف این مخاطب مطمئنید؟",
    }).then(async () => {
      const res = await deleteCustomerContact(id);
      if (!res) return;

      const { data } = res;
      toast.success(data);
      onContactAdded();
    });
  };

  const columns: IColumn<IGetCustomerContactsResponse>[] = [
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

                setSelectedContact(r);
                setActions((prev) => ({
                  ...prev,
                  edit: true,
                }));
                // getCustomerContactById(r.id);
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

                // setSelectedCustomerContact(r);
                handleRemove(r.id);
              }}
            >
              <ICONS.Remove className="text-rose-300 group-hover:text-rose-600 size-4 cursor-pointer" />
            </ButtonUI>
          </TooltipUI>
        </div>
      ),
    },
    {
      key: "phone",
      dataIndex: "phone",
      title: "شماره تلفن",
      render: (v) => (
        <TooltipUI
          title={<div className="text-4xl font-bold tracking-wider">{v}</div>}
          placement="top"
        >
          <span className="cursor-pointer hover:text-blue-600 transition-colors">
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
    },
    // {
    //   key: "email",
    //   dataIndex: "email",
    //   title: "ایمیل",
    //   width: 100,
    //   render: (v: string | null) => (v ? v : "-"),
    // },
    {
      key: "position",
      dataIndex: "position",
      title: "نقش",
      width: 70,
      render: (v: JobPosition) => (v ? JobPositionLabels[v] : "-"),
    },
    {
      key: "isPrimaryForSoftware",
      dataIndex: "isPrimaryForSoftware",
      title: "راهبر سیستم",
      width: 90,
      render: (v: boolean) => (
        <div className="flex justify-center">
          <BadgeUI
            label={v ? "بله" : "خیر"}
            varriant={v ? "success" : "error"}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="h-full">
      <MuiTable
        // loading={isLoading}
        rowKey="id"
        columns={columns}
        selectedRow={selectedContact}
        data={data ?? []}
        // pageNumber={customerContactsList?.pagination.pageNumber}
        // totalPages={customerContactsList?.pagination.totalPages}
        // totalCount={customerContactsList?.pagination.totalCount}
        // pageSize={customerContactsList?.pagination.pageSize}
        onClick={setSelectedContact}
        // onPaginationLoad={(pn, ps) => {
        //   setPageNumber(pn + 1);
        //   setPageSize(ps);
        // }}
      />

      {actions?.edit && (
        <EditOpportunityContactModal
          onClose={() => {
            setActions((prev) => ({ ...prev, edit: false }));
          }}
        />
      )}
    </div>
  );
};
