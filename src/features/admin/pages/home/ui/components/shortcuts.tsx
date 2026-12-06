import { Stack } from "@mui/material";

// import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { ButtonUI } from "@/shared/ui/buttonUI";

import {
  AdminRoutes,
  AdminRoutesLabel,
  IAdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
// import { adminRoutes } from "@/app/routes/privateRoutes/admin";

interface IShortcutItems {
  label: IAdminRoutesLabel;
  title?: string;
  path: AdminRoutes | string;
}

export const Shortcuts = () => {
  const {
    handlers: { onNavigate },
  } = useTabCtx();

  // const calculateAddTaskTab = () => {
  //   const newTabsLength =
  //     tabItems.filter((t) => t.path.startsWith(`${AdminRoutes.NewTask}?n=`))
  //       .length + 1;

  //   const path = `${AdminRoutes.NewTask}?n=${newTabsLength}`;
  //   const exist = tabItems.find((t) => t.path === path);
  //   if (!exist) {
  //     return {
  //       title: `${AdminRoutesLabel[AdminRoutes.NewTask]} ${newTabsLength ? `(${toPersianDigits(newTabsLength)})` : ""
  //         }`,
  //       path,
  //     };
  //   }

  //   return exist;
  // };

  const shortcutItems: IShortcutItems[] = [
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
      title: "نمایش تسک ها",
      path: AdminRoutes.Tasks,
    },
    {
      label: AdminRoutesLabel[AdminRoutes.SupportAndContracts],
      path : AdminRoutes.SupportAndContracts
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
      label: AdminRoutesLabel[AdminRoutes.Customers],
      path: AdminRoutes.Customers,
    },
  ];

  return (
    <Stack className="p-3 space-y-4">
      <h3 className="font-semibold text-gray-600 text-center">میانبرها</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3">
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
