import { MouseEvent, useState } from "react";
import { Menu, MenuItem } from "@mui/material";
import Box from "@mui/material/Box";

import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

import { ButtonUI } from "@/shared/ui/buttonUI";

import { useTabCtx } from "@/app/providers/tabProvider/hooks";

import { ICONS } from "@/shared/constants/icons";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";
import { AddCustomerActivityForShortcut } from "./addCustomerActivityForShortCut";

const Shortcuts = () => {
  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useTabCtx();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [actions, setActions] = useState({
    addCustomerActivity: false,
  });
  const open = Boolean(anchorEl);

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleAddTask = () => {
    const newTabsLength =
      tabItems.filter((t) => t.path.startsWith(`${EmployeeRoutes.NewTask}?n=`))
        .length + 1;

    const path = `${EmployeeRoutes.NewTask}?n=${newTabsLength}`;
    const exist = tabItems.find((t) => t.path === path);
    if (!exist) {
      onNavigate({
        title: `${EmployeeRoutesLabel[EmployeeRoutes.NewTask]} ${
          newTabsLength ? `(${toPersianDigits(newTabsLength)})` : ""
        }`,
        path,
      });
    }

    handleClose();
  };

  const handleNavigateToNewCustomer = () => {
    const newTabsLength =
      tabItems.filter((t) =>
        t.path.startsWith(`${EmployeeRoutes.NewCustomer}?n=`),
      ).length + 1;

    const path = `${EmployeeRoutes.NewCustomer}?n=${newTabsLength}`;
    const exist = tabItems.find((t) => t.path === path);
    if (!exist) {
      onNavigate({
        title: `${
          EmployeeRoutesLabel[EmployeeRoutes.NewCustomer]
        } (${toPersianDigits(newTabsLength)})`,
        path,
      });
    }
    handleClose();
  };

  const handleNavigateToNewSalesProspect = () => {
    const newTabsLength =
      tabItems.filter((t) =>
        t.path.startsWith(`${EmployeeRoutes.NewSalesProspect}?n=`),
      ).length + 1;

    const path = `${EmployeeRoutes.NewSalesProspect}?n=${newTabsLength}`;
    const exist = tabItems.find((t) => t.path === path);
    if (!exist) {
      onNavigate({
        title: `${EmployeeRoutesLabel[EmployeeRoutes.NewSalesProspect]} (${toPersianDigits(newTabsLength)})`,
        path,
      });
    }
    handleClose();
  };

  const handleNavigateToNewSalesOpportunity = () => {
    const newTabsLength =
      tabItems.filter((t) =>
        t.path.startsWith(`${EmployeeRoutes.NewSalesOpportunity}?n=`),
      ).length + 1;

    const path = `${EmployeeRoutes.NewSalesOpportunity}?n=${newTabsLength}`;
    const exist = tabItems.find((t) => t.path === path);
    if (!exist) {
      onNavigate({
        title: `${EmployeeRoutesLabel[EmployeeRoutes.NewSalesOpportunity]} (${toPersianDigits(newTabsLength)})`,
        path,
      });
    }
    handleClose();
  };

  return (
    <>
      <Box className="flex justify-between items-center md:justify-end gap-5">
        <Box
          className="flex flex-row-reverse gap-2 rounded-xl"
          onClick={handleClick}
        >
          <ButtonUI className="!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !transition-opacity !duration-200 !shadow-sm">
            <ICONS.Add className="size-7" />
          </ButtonUI>
        </Box>
        {/* <ProfileMenu /> */}
      </Box>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{
          paper: {
            className: "!min-w-[200px]",
          },
        }}
      >
        <p className="text-center font-semibold mt-0.5 mb-2.5">
          دسترسی سریع برای
        </p>
        <hr className="mb-2 text-gray-200/80" />
        <MenuItem
          onClick={handleNavigateToNewCustomer}
          className="!w-full flex justify-between gap-2"
        >
          <ICONS.User className="size-5" />
          <p className="text-sm">ایجاد مشتری</p>
        </MenuItem>
        <hr className="my-2 text-gray-200/80" />
        <MenuItem
          onClick={handleNavigateToNewSalesProspect}
          className="!w-full flex justify-between gap-2"
        >
          <ICONS.UserCircle className="size-5" />
          <p className="text-sm">ایجاد سرنخ</p>
        </MenuItem>
        <hr className="my-2 text-gray-200/80" />
        <MenuItem
          onClick={handleNavigateToNewSalesOpportunity}
          className="!w-full flex justify-between gap-2"
        >
          <ICONS.Services className="size-5" />
          <p className="text-sm">ایجاد فرصت فروش</p>
        </MenuItem>
        <hr className="my-2 text-gray-200/80" />
        <MenuItem
          onClick={handleAddTask}
          className="!w-full flex justify-between gap-2"
        >
          <ICONS.Task className="size-5" />
          <p className="text-sm">ایجاد تسک</p>
        </MenuItem>
        <hr className="my-2 text-gray-200/80" />
        <MenuItem
          onClick={() =>
            setActions((prev) => ({ ...prev, addCustomerActivity: true }))
          }
          className="!w-full flex justify-between gap-2"
        >
          <ICONS.Activity className="size-5" />
          <p className="text-sm">ایجاد فعالیت مشتری</p>
        </MenuItem>
      </Menu>

      {actions.addCustomerActivity && (
        <AddCustomerActivityForShortcut
          onClose={() => {
            setActions((prev) => ({ ...prev, addCustomerActivity: false }));
          }}
        />
      )}
    </>
  );
};

export default Shortcuts;
