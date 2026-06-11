import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useCustomerSystemAccessCtx } from "../context/hooks";
import { IGetCustomerSystemAccessResponse } from "../service/models/getSystemAccess";
import { useEffect, useState } from "react";
import {
  getPriorityLabel,
  getTypeLabel,
  SystemAccessPriority,
  SystemAccessType,
} from "../enum";
import { ICONS } from "@/shared/constants/icons";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import {
  deleteCustomerSystemAccess,
  getCustomerSystemAccessById,
} from "../service";
import { useConfirm } from "@/app/providers/confirm/useConfirm";
import toast from "@/shared/ui/toast";
export default function Table() {
  const {
    states: {
      isLoading,
      pageNumber,
      pageSize,
      customerSystemAccessList,
      selectedCustomerSystemAcess,
      customerId,
      // customerSystemAcess
    },
    actions: {
      setPageNumber,
      setPageSize,
      setSelectedCustomerSystemAcess,
      setActions,
      // setCustomerSystemAcess
    },
    handlers: { getCustomerSystemAccess },
  } = useCustomerSystemAccessCtx();

  const [isShowPassWord, setIsShowPassword] = useState<boolean>(false);

  useEffect(() => {
    if (customerId) {
      getCustomerSystemAccess({});
    }
  }, [customerId]);

  const handlePaginationChange = (pn: number, ps: number) => {
    setPageNumber(pn + 1);
    setPageSize(ps);
    if (customerId) {
      getCustomerSystemAccess({});
    }
  };

  const confirm = useConfirm();
  const handleRemove = async (id: number | undefined) => {
    await confirm({
      description: "آیا از حذف این دسترسی سیستم مشتری مطمئنید؟",
    }).then(async () => {
      const res = await deleteCustomerSystemAccess(id);
      if (!res) return;

      const { message } = res;
      toast.success(message);
      getCustomerSystemAccess({});
      setSelectedCustomerSystemAcess(null);
    });
  };

  const columns: IColumn<IGetCustomerSystemAccessResponse["list"][number]>[] = [
    {
      key: "id",
      dataIndex: "id",
      title: "عملیات",
      width: 90,
      render: (_, r) => (
        <div className="flex justify-center gap-2">
          <TooltipUI title="ویرایش">
            <ButtonUI
              disabled={false}
              className="!min-w-fit !p-1 !bg-transparent !border-none !shadow-none group"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();

                setSelectedCustomerSystemAcess(r);
                setActions((prev) => ({
                  ...prev,
                  edit: true,
                }));
                getCustomerSystemAccessById(r.id);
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

                setSelectedCustomerSystemAcess(r);
                handleRemove(r.id);
              }}
            >
              <ICONS.Remove className="text-rose-300 size-4 cursor-pointer group-hover:text-rose-600" />
            </ButtonUI>
          </TooltipUI>
        </div>
      ),
    },
    {
      key: "type",
      dataIndex: "type",
      title: "نوع",
      width: 100,
      render: (value: number) => getTypeLabel(value as SystemAccessType),
    },
    {
      key: "username",
      dataIndex: "username",
      title: "نام کاربری",
      width: 100,
    },
    {
      key: "ipAddress",
      dataIndex: "ipAddress",
      title: "آدرس",
      width: 100,
    },
    {
      key: "password",
      dataIndex: "password",
      title: "رمز عبور",
      width: 90,
      render: (text) => (
        <>
          {isShowPassWord ? (
            <span
              onClick={() => {
                setIsShowPassword(false);
              }}
            >
              {text}
            </span>
          ) : (
            <ICONS.Eye
              className="justify-self-center cursor-pointer"
              onClick={() => {
                // navigator.clipboard.writeText(text);
                // toast.success("رمز عبور با موفقیت کپی شد");
                setIsShowPassword(true);
              }}
            />
          )}
        </>
      ),
    },
    {
      key: "priority",
      dataIndex: "priority",
      title: "اولویت",
      width: 90,
      render: (value: number) =>
        getPriorityLabel(value as SystemAccessPriority),
    },
  ];

  const handleRowClick = (
    record: IGetCustomerSystemAccessResponse["list"][number],
  ) => {
    setSelectedCustomerSystemAcess(record);
    console.log(record);
  };

  return (
    <div>
      <MuiTable
        loading={isLoading}
        rowKey={"id"}
        columns={columns}
        selectedRow={selectedCustomerSystemAcess}
        data={customerSystemAccessList?.list ?? []}
        pageNumber={pageNumber}
        totalPages={customerSystemAccessList?.pagination.totalPages}
        totalCount={customerSystemAccessList?.pagination.totalCount}
        pageSize={pageSize}
        onClick={handleRowClick}
        onPaginationLoad={handlePaginationChange}
      />
    </div>
  );
}
