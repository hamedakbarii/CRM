import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { ICtxValue } from "./interface";
import { createContext, useEffect, useState } from "react";
import { getCustomerSystemAccess, createCustomerSystemAccess, deleteCustomerSystemAccess, editCustomerSystemAccess, getCustomerSystemAccessById } from "../service";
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
        delete: false,
    });

    // Create
    const {
        isPending: isCreateLoading,
        onSubmit: createCustomerSystemAccessHandler,
    } = useAbortableCall(
        async (values: {
            id: number;
            customerId: number;
            username: string;
            password: string;
            priority: number;
            type: number;
            createdAt: string;
        }, { signal }) => {
            const { message } = await createCustomerSystemAccess(
                {
                    id: values.id,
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

    // Get All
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

    // Get By Id
    const {
        isPending: isGetByIdLoading,
        onSubmit: getCustomerSystemAccessByIdHandler,
    } = useAbortableCall(
        async (id: number, { signal }) => {
            const response = await getCustomerSystemAccessById(id, { signal });
            if (!response?.data) return null;
            return response.data;
        },
        (data) => {
            setCustomerSystemAcess(data);
        },
        (error) => console.log("ERROR_IN_GETTING_CUSTOMER_SYSTEM_ACCESS_BY_ID", error)
    );

    // Edit
    const {
        isPending: isEditLoading,
        onSubmit: editCustomerSystemAccessHandler,
    } = useAbortableCall(
        async (values: {
            id: number;
            customerId: number;
            username: string;
            password: string;
            priority: number;
            type: number;
            createdAt: string;
        }, { signal }) => {
            const { message } = await editCustomerSystemAccess(values.id, values, { signal });
            return message;
        },
        (message) => {
            if (message) toast.success(message);
            getCustomerSystemAccessHandler({});
            setActions((prev) => ({ ...prev, edit: false }));
            setSelectedCustomerSystemAcess(null);
            setCustomerSystemAcess(null);
        },
        (error) => console.error("ERROR_IN_EDITING_CUSTOMER_SYSTEM_ACCESS", error)
    );


    // Remove 
    const {
        isPending: isDeleteLoading,
        onSubmit: deleteCustomerSystemAccessHandler,
    } = useAbortableCall(
        async (id: number, { signal }) => {
            const { message } = await deleteCustomerSystemAccess(id, { signal });
            return message;
        },
        (message) => {
            if (message) toast.success(message);
            getCustomerSystemAccessHandler({});
            setSelectedCustomerSystemAcess(null);
        },
        (error) => console.error("ERROR_IN_DELETING_CUSTOMER_SYSTEM_ACCESS", error)
    );

    useEffect(() => {
        if (customerId) {
            getCustomerSystemAccessHandler({});
        }
    }, [customerId]);

    const isLoading = isGetLoading || isCreateLoading || isEditLoading || isDeleteLoading || isGetByIdLoading;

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
            getCustomerSystemAccessById: getCustomerSystemAccessByIdHandler,
            createCustomerSystemAccess: createCustomerSystemAccessHandler,
            editCustomerSystemAccess: editCustomerSystemAccessHandler,
            deleteCustomerSystemAccess: deleteCustomerSystemAccessHandler,
        },
    };

    return (
        <CustomerSystemAccessContext.Provider value={values}>
            {children}
        </CustomerSystemAccessContext.Provider>
    );
};

export { CustomerSystemAccessContext, CustomerSystemAccessProvider };