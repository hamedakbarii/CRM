import { Stack } from "@mui/material";

// import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { ButtonUI } from "@/shared/ui/buttonUI";

import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
  IEmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";

interface IShortcutItems {
  label: IEmployeeRoutesLabel;
  title?: string;
  path: EmployeeRoutes | string;
}

export const Shortcuts = () => {
  const {
    // states: {
    //   //  tabItems
    // },
    handlers: { onNavigate },
  } = useTabCtx();

  // const calculateAddTaskTab = () => {
  //   const newTabsLength =
  //     tabItems.filter((t) => t.path.startsWith(`${EmployeeRoutes.NewTask}?n=`))
  //       .length + 1;

  //   const path = `${EmployeeRoutes.NewTask}?n=${newTabsLength}`;
  //   const exist = tabItems.find((t) => t.path === path);
  //   if (!exist) {
  //     return {
  //       title: `${EmployeeRoutesLabel[EmployeeRoutes.NewTask]} ${newTabsLength ? `(${toPersianDigits(newTabsLength)})` : ""
  //         }`,
  //       path,
  //     };
  //   }

  //   return exist;
  // };

  const shortCutItems: IShortcutItems[] = [
    {
      label: EmployeeRoutesLabel[EmployeeRoutes.Tasks],
      path: EmployeeRoutes.Tasks,
    },
    {
      label: EmployeeRoutesLabel[EmployeeRoutes.SalesProspect],
      path: EmployeeRoutes.SalesProspect,
    },
    {
      label: EmployeeRoutesLabel[EmployeeRoutes.SalesOpportunity],
      path: EmployeeRoutes.SalesOpportunity,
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
      label: EmployeeRoutesLabel[EmployeeRoutes.Tickets],
      path: EmployeeRoutes.Tickets,
    },
  ];

  return (
    <Stack className="py-3 pr-3 space-y-4">
      <h3 className="font-semibold text-gray-600 text-center">میانبرها</h3>

      <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3">
        {shortCutItems.map((item) => (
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
