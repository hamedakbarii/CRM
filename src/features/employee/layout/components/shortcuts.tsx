import { MouseEvent, useState } from "react";
import {
  List,
  ListItemButton,
  ListItemText,
  Menu,
  MenuItem,
  Popover,
} from "@mui/material";
import Box from "@mui/material/Box";

import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { AddCustomerActivity } from "@/shared/modules/customerActivities/ui/components/addCustomerActivity";

import { useTabCtx } from "@/app/providers/tabProvider/hooks";

import { ICONS } from "@/shared/constants/icons";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";
import {
  TaskTypes,
  TaskTypesLabel,
  TaskTypesIcons,
} from "@/shared/constants/enums/taskType";

const taskTypesOptions = Object.entries(TaskTypes)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: TaskTypesLabel[v as TaskTypes],
    value: v as TaskTypes,
    icon: TaskTypesIcons[v as TaskTypes],
  }));

const Shortcuts = () => {
  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useTabCtx();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [addTasklAnchorEl, setAddTaskAnchorEl] = useState<HTMLLIElement | null>(
    null
  );
  const [actions, setActions] = useState({
    addCustomerActivity: false,
  });
  const open = Boolean(anchorEl);
  const openAddTask = Boolean(addTasklAnchorEl);

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAddTaskAnchorEl(null);
    setAnchorEl(null);
  };

  const handleAddTask = (event: React.MouseEvent<HTMLLIElement>) => {
    setAddTaskAnchorEl(event.currentTarget);
  };

  const handleCloseAddTask = () => {
    setAddTaskAnchorEl(null);
  };

  const handleNavigateToNewCustomer = () => {
    const newTabsLength =
      tabItems.filter((t) => t.path.startsWith(`${AdminRoutes.NewCustomer}?n=`))
        .length + 1;

    const path = `${AdminRoutes.NewCustomer}?n=${newTabsLength}`;
    const exist = tabItems.find((t) => t.path === path);
    if (!exist) {
      onNavigate({
        title: `${AdminRoutesLabel[AdminRoutes.NewCustomer]} (${toPersianDigits(
          newTabsLength
        )})`,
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
          <p className="text-sm">ایجاد فعالیت</p>
        </MenuItem>
        <Popover
          open={openAddTask}
          anchorEl={addTasklAnchorEl}
          onClose={handleCloseAddTask}
          anchorOrigin={{
            vertical: "bottom",
            horizontal: "left",
          }}
        >
          <List className="">
            {taskTypesOptions.map((o) => (
              <ListItemButton
                key={o.value}
                onClick={() => {
                  const path = `${AdminRoutes.NewTask}?types=${o.value}`;
                  handleCloseAddTask();
                  onNavigate({
                    title: `${AdminRoutesLabel[AdminRoutes.NewTask]} (${
                      TaskTypesLabel[o.value]
                    })`,
                    path,
                  });
                  handleClose();
                }}
              >
                <ListItemText
                  primary={
                    <div className="flex gap-3">
                      <span>{o.icon}</span>
                      <span>{o.label}</span>
                    </div>
                  }
                />
              </ListItemButton>
            ))}
          </List>
        </Popover>
      </Menu>

      {actions.addCustomerActivity && (
        <AddCustomerActivity
          onClose={() => {
            setActions((prev) => ({ ...prev, addCustomerActivity: false }));
          }}
        />
      )}
    </>
  );
};

export default Shortcuts;
