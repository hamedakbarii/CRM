import { Dispatch, SetStateAction } from "react";
import { IGetCustomerSystemAccessResponse } from "../../service/models/getSystemAccess";

// ============================================
// Context Value Type
// ============================================
export interface ICtxValue {
    states: IStates;
    actions: IActions;
    handlers: IHandlers;
}

// ============================================
// States
// ============================================
interface IStates {
    isLoading: boolean;
    customerId?: number | undefined;
    pageNumber: number;
    pageSize: number;
    customerSystemAccessList: IGetCustomerSystemAccessResponse | null;
    customerSystemAcess: IGetCustomerSystemAccessResponse | null;
    selectedCustomerSystemAcess: IGetCustomerSystemAccessResponse["list"][number] | null;
    actions: {
        add: any;
        edit: any;
        delete: any;
    },
}

// ============================================
// Actions
// ============================================
interface IActions {
    setPageNumber: Dispatch<SetStateAction<number>>;
    setPageSize: Dispatch<SetStateAction<number>>;
    setCustomerSystemAccessList: Dispatch<
        SetStateAction<IGetCustomerSystemAccessResponse | null>
    >;
    setCustomerSystemAcess: Dispatch<
        SetStateAction<IGetCustomerSystemAccessResponse | null>
    >;
    setSelectedCustomerSystemAcess: Dispatch<
        SetStateAction<IGetCustomerSystemAccessResponse["list"][number] | null>
    >;
    setActions: Dispatch<SetStateAction<any>>
}

// ============================================
// Handlers
// ============================================
interface IHandlers {
    getCustomerSystemAccess: (values: { reset?: boolean }) => void;

    createCustomerSystemAccess: (values: {
        id: number;
        customerId: number;
        username: string;
        password: string;
        priority: number;
        type: number;
        createdAt: string;
    }) => void;

    getCustomerSystemAccessById: (id: number) => void;

    editCustomerSystemAccess: (values: {
        id?: number | undefined;
        customerId?: number | null;
        username: string;
        password: string;
        priority: number;
        type: number;
        createdAt?: string;
    }) => void;

    deleteCustomerSystemAccess: (id: number) => void;
}