import { Stack } from "@mui/material";

import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { ButtonUI } from "@/shared/ui/buttonUI";

import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";

export const Shortcuts = () => {
  const {
    handlers: { onNavigate },
  } = useTabCtx();

  const shortCutItems = [
    {
      label: EmployeeRoutesLabel[EmployeeRoutes.Tasks],
      path: EmployeeRoutes.Tasks,
    },
    {
      label: EmployeeRoutesLabel[EmployeeRoutes.Customers],
      path: EmployeeRoutes.Customers,
    },
    {
      label: EmployeeRoutesLabel[EmployeeRoutes.CustomerActivities],
      path: EmployeeRoutes.CustomerActivities,
    },
    {
      label: EmployeeRoutesLabel[EmployeeRoutes.CustomerNotes],
      path: EmployeeRoutes.CustomerNotes,
    },
  ];

  return (
    <Stack className="p-3 space-y-4">
      <h3 className="font-semibold text-gray-600 text-center">میانبرها</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {shortCutItems.map((item) => (
          <ButtonUI
            key={item.path}
            onClick={() => onNavigate({ title: item.label, path: item.path })}
            className="!min-w-[150px] !text-gray-800 !p-2.5 !bg-transparent disabled:!bg-gray-300/50 opacity-80 hover:opacity-100 !transition-opacity !border !border-gray-300 !shadow-sm"
          >
            {item.label}
          </ButtonUI>
        ))}
      </div>
    </Stack>
  );
};
