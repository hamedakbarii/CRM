import MuiTable, { IColumn } from "@/shared/ui/table/muiTable";
import { useCustomerSystemAccessCtx } from "../context/hooks";
import { IGetCustomerSystemAccessResponse } from "../service/models/getSystemAccess";
import { useEffect } from "react";
import { getPriorityLabel, getTypeLabel, SystemAccessPriority, SystemAccessType } from "../enum";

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
    ];

    const handleRowClick = (record: IGetCustomerSystemAccessResponse["list"][number]) => {
        setSelectedCustomerSystemAcess(record);
        console.log(record);
    };


    console.log("📊 customerSystemAccessList:", customerSystemAccessList);

    return (
        <div>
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