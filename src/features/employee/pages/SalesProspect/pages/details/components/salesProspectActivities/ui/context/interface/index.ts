import { Dispatch, SetStateAction } from "react";

interface ICtxValue {
  states: {
    actions: { add: boolean; edit: boolean; delete: boolean };
    selectedActivity: any;
    pageSize: number;
    pageNumber: number;
  };

  actions: {
    setActions: Dispatch<
      React.SetStateAction<{ add: boolean; edit: boolean; delete: boolean }>
    >;
    setPageNumber: Dispatch<SetStateAction<number>>;
    setPageSize: Dispatch<SetStateAction<number>>;
    setSelectedActivity: Dispatch<React.SetStateAction<any>>;
  };

  handlers: { getAllProspectActivities: (id?: number) => Promise<void> };
}

interface IActivity {
  id: number;
  title: string;
  type: {
    key: number;
    label: string;
  };
  priorityLevel: {
    key: number;
    label: string;
  };
  activityStatus: {
    key: number;
    label: string;
  };
  employee: {
    employeeId: number;
    employeeName: string;
  };
  completionTime: string;
  completionHour: string;
  reminderDate: string;
  reminderHour: string;
  reminderSent: true;
  description: string;
}

export { ICtxValue, IActivity };
