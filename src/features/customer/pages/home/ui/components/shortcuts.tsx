import { Stack } from "@mui/material";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { ButtonUI } from "@/shared/ui/buttonUI";

import {
  AdminRoutes,
} from "@/app/routes/privateRoutes/admin/types";
import { CustomerRoutes, CustomerRoutesLabel } from "@/app/routes/privateRoutes/customer/types";

interface IShortcutItems {
  label: string;
  title?: string;
  path: AdminRoutes | string;
}

export const Shortcuts = () => {
  const {
    handlers: { onNavigate },
  } = useTabCtx();


  const shortcutItems: IShortcutItems[] = [
    {
      label: CustomerRoutesLabel[CustomerRoutes.Tasks],
      title: CustomerRoutesLabel[CustomerRoutes.Tasks],
      path: CustomerRoutes.Tasks,
    },
    {
      label: CustomerRoutesLabel[CustomerRoutes.Tickets],
      title: CustomerRoutesLabel[CustomerRoutes.Tickets],
      path: CustomerRoutes.Tickets,
    },
  ];

  return (
    <Stack className="p-3 space-y-4">
      <h3 className="font-semibold text-gray-600 text-center">میانبرها</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {shortcutItems.map((item) => (
          <ButtonUI
            key={item.path}
            onClick={() =>
              onNavigate({ title: item.title ?? item.label, path: item.path })
            }
            className="!min-w-[150px] !text-gray-800 !p-2.5 !bg-transparent disabled:!bg-gray-300/50 opacity-80 hover:opacity-100 !transition-opacity !border !border-gray-300 !shadow-sm"
          >
            {item.label}
          </ButtonUI>
        ))}
      </div>
    </Stack>
  );
};
