import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useCustomerSystemAccessCtx } from "../context/hooks";
import { IGetCustomerSystemAccessResponse } from "../service/models/getSystemAccess";
import { useEffect } from "react";
import { getPriorityLabel, getTypeLabel, SystemAccessPriority, SystemAccessType } from "../enum";
import { ICONS } from "@/shared/constants/icons";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { deleteCustomerSystemAccess, getCustomerSystemAccessById } from "../service";
import toast from "@/shared/ui/toast";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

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
    const handleRemove = async (id: number) => {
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
            key: "username",
            dataIndex: "username",
            title: "نام کاربری",
            width: 100,
        },
        {
            key: "password",
            dataIndex: "password",
            title: "رمز عبور",
            width: 200,
        },
        {
            key: "priority",
            dataIndex: "priority",
            title: "اولویت",
            width: 150,
            render: (value: number) => getPriorityLabel(value as SystemAccessPriority),
        },
        {
            key: "type",
            dataIndex: "type",
            title: "نوع",
            width: 100,
            render: (value: number) => getTypeLabel(value as SystemAccessType),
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

                                setSelectedCustomerSystemAcess(r);
                                setActions((prev) => ({
                                    ...prev,
                                    edit: true,
                                }));
                                getCustomerSystemAccessById(r.id);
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

                                setSelectedCustomerSystemAcess(r);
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

    const handleRowClick = (record: IGetCustomerSystemAccessResponse["list"][number]) => {
        setSelectedCustomerSystemAcess(record);
        console.log(record);
    };


    console.log("📊 customerSystemAccessList:", customerSystemAccessList);

    return (
        <div className="w-full overflow-x-scroll">
            <MuiTable
                loading={isLoading}
                rowKey={'id'}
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