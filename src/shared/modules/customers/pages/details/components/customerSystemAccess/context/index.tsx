import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { ICtxValue } from "./interface";
import { createContext, useEffect, useState } from "react";
import { getCustomerSystemAccess, createCustomerSystemAccess } from "../service";
import { IGetCustomerSystemAccessResponse } from "../service/models/getSystemAccess";
import toast from "@/shared/ui/toast";

interface CustomerSystemAccessProviderProps {
    customerId?: number | undefined;
    children: React.ReactNode;
}

const CustomerSystemAccessContext = createContext<ICtxValue | null>(null);

const CustomerSystemAccessProvider = ({
    customerId,
    children,
}: CustomerSystemAccessProviderProps) => {
    const [customerSystemAccessList, setCustomerSystemAccessList] =
        useState<IGetCustomerSystemAccessResponse | null>(null);

    const [customerSystemAcess, setCustomerSystemAcess] =
        useState<IGetCustomerSystemAccessResponse | null>(null);

    const [selectedCustomerSystemAcess, setSelectedCustomerSystemAcess] =
        useState<IGetCustomerSystemAccessResponse["list"][number] | null>(
            null
        );


    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(25);

    const [actions, setActions] = useState({
        add: false,
        edit: false,
    });

    const {
        isPending: isCreateLoading,
        onSubmit: createCustomerSystemAccessHandler,
    } = useAbortableCall(
        async (values: {
            customerId: number;
            username: string;
            password: string;
            priority: number;
            type: number;
            createdAt: string;
        }, { signal }) => {
            const { message } = await createCustomerSystemAccess(
                {
                    customerId: values.customerId,
                    username: values.username,
                    password: values.password,
                    priority: values.priority,
                    type: values.type,
                    createdAt: values.createdAt,
                },
                { signal }
            );

            return message;
        },
        (message) => {
            if (message) toast.success(message);
            getCustomerSystemAccessHandler({});
            setActions((prev) => ({ ...prev, add: false }));
        },
        (error) => console.error("ERROR_IN_CREATING_CUSTOMER_SYSTEM_ACCESS", error)
    );

    const {
        isPending: isGetLoading,
        onSubmit: getCustomerSystemAccessHandler,
    } = useAbortableCall(
        async (values: { reset?: boolean }, { signal }) => {
            const { reset } = values;

            if (!customerId) {
                return null;
            }

            if (reset) {
                setPageNumber(1);
                setPageSize(25);
            }

            setSelectedCustomerSystemAcess(null);

            const response = await getCustomerSystemAccess(
                { CustomerId: customerId },
                { signal }
            );

            if (!response?.data) return null;

            return response.data;
        },
        (data) => {
            setCustomerSystemAccessList(data);
        },
        (error) =>
            console.log(
                "ERROR_IN_GETTING_CUSTOMER_SystemAcess_LIST",
                error
            )
    );

    useEffect(() => {
        if (customerId) {
            getCustomerSystemAccessHandler({});
        }
    }, [customerId]);

    const isLoading = isGetLoading || isCreateLoading;

    const values: ICtxValue = {
        states: {
            isLoading,
            customerId,
            pageNumber,
            pageSize,
            customerSystemAccessList,
            customerSystemAcess,
            selectedCustomerSystemAcess,
            actions,
        },
        actions: {
            setPageNumber,
            setPageSize,
            setCustomerSystemAccessList,
            setCustomerSystemAcess,
            setSelectedCustomerSystemAcess,
            setActions,
        },
        handlers: {
            getCustomerSystemAccess: getCustomerSystemAccessHandler,
            createCustomerSystemAccess: createCustomerSystemAccessHandler,
        },
    };

    return (
        <CustomerSystemAccessContext.Provider value={values}>
            {children}
        </CustomerSystemAccessContext.Provider>
    );
};

export { CustomerSystemAccessContext, CustomerSystemAccessProvider };