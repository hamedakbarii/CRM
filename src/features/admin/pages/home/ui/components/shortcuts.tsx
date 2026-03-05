import { Stack } from "@mui/material";

import { useAdminLayoutCtx } from "@/features/admin/layout/context/hooks";
import { ButtonUI } from "@/shared/ui/buttonUI";

import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";

export const Shortcuts = () => {
  const {
    handlers: { onNavigate },
  } = useAdminLayoutCtx();

  const shortCutItems = [
    {
      label: AdminRoutesLabel[AdminRoutes.Contracts],
      path: AdminRoutes.Contracts,
    },
    {
      label: AdminRoutesLabel[AdminRoutes.Products],
      path: AdminRoutes.Products,
    },
    {
      label: AdminRoutesLabel[AdminRoutes.TaskBoards],
      path: AdminRoutes.TaskBoards,
    },
    {
      label: AdminRoutesLabel[AdminRoutes.Tasks],
      path: AdminRoutes.Tasks,
    },
    {
      label: AdminRoutesLabel[AdminRoutes.TaskLabels],
      path: AdminRoutes.TaskLabels,
    },
    {
      label: AdminRoutesLabel[AdminRoutes.Users],
      path: AdminRoutes.Users,
    },
    {
      label: AdminRoutesLabel[AdminRoutes.Employees],
      path: AdminRoutes.Employees,
    },
    {
      label: AdminRoutesLabel[AdminRoutes.Customers],
      path: AdminRoutes.Customers,
    },
  ];

  return (
    <Stack className="p-3 space-y-4">
      <h3 className="font-semibold text-gray-600 text-center">میانبرها</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {shortCutItems.map((item) => (
          <ButtonUI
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
