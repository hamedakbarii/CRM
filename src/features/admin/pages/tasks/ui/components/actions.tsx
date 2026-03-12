import { cn } from "@/shared/lib";

import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";

import { useTasksCtx } from "../context/hooks";

import { ICONS } from "@/shared/constants/icons";
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";

export const Actions = () => {
  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useTabCtx();
  const {
    states: { isLoading, selectedTask },
    handlers: { getTasksList },
  } = useTasksCtx();

  // TODO: Keep it may be added in the future
  // const handleRemove = async () => {
  //   if (!selectedTask) return;

  //   await confirm({
  //     description: "آیا از حذف این تسک مطمئنید؟",
  //   }).then(async () => {
  //     const res = await deleteTask(selectedTask.id);
  //     if (!res) return;

  //     const { message } = res;
  //     toast.success(message);
  //     getTasksList({});
  //     setSelectedTask(null);
  //   });
  // };

  const actionButtons = [
    {
      label: "افزودن",
      icon: (
        <ICONS.Add className={cn("size-5", !isLoading && "text-green-600")} />
      ),
      onClick: () => {
        // TODO: Write more advanced algorithm
        const newTabsLength =
          tabItems.filter((t) => t.path.startsWith(`${AdminRoutes.NewTask}?n=`))
            .length + 1;

        const path = `${AdminRoutes.NewTask}?n=${newTabsLength}`;
        const exist = tabItems.find((t) => t.path === path);
        if (!exist) {
          onNavigate({
            title: `${
              AdminRoutesLabel[AdminRoutes.NewTask]
            } ${newTabsLength ? `(${toPersianDigits(newTabsLength)})` : ""}`,
            path,
          });
        }
      },
      disabled: isLoading,
    },
    {
      label: "ویرایش",
      icon: (
        <ICONS.Edit
          className={cn("size-5", selectedTask && !isLoading && "text-sky-600")}
        />
      ),
      onClick: () => {
        if (!selectedTask) return;

        const path = `${AdminRoutes.Tasks}/${selectedTask.id}`;
        const exist = tabItems.find((t) => t.path === path);
        if (!exist) {
          onNavigate({
            title: `${AdminRoutesLabel[AdminRoutes.EditTask]} ${
              selectedTask.title
            }`,
            path,
          });
        }
      },
      disabled: !selectedTask || isLoading,
    },
    // TODO: Keep it may be added in the future
    // {
    //   label: "حذف",
    //   icon: (
    //     <ICONS.Remove
    //       className={cn(
    //         "size-5",
    //         selectedTask && !isLoading && "text-rose-600 "
    //       )}
    //     />
    //   ),
    //   onClick: handleRemove,
    //   disabled: !selectedTask || isLoading,
    // },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getTasksList({ reset: true }),
      disabled: isLoading,
    },
  ];

  return (
    <div className="flex items-center gap-2">
      {actionButtons.map((a) => (
        <TooltipUI key={a.label} title={a.label} placement="bottom">
          <ButtonUI
            disabled={a.disabled}
            onClick={a.onClick}
            className="!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
          >
            {a.icon}
          </ButtonUI>
        </TooltipUI>
      ))}
    </div>
  );
};
