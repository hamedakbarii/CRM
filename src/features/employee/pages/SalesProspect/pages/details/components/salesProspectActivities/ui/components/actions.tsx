import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";

import { ICONS } from "@/shared/constants/icons";

import { useSalesProspectActivitiesCtx } from "../context/hooks";

import AddActivity from "./addActivity";
import EditActivity from "./editActivity";
import DeleteActivity from "./deleteActivity";
import { useParams } from "react-router-dom";

export const Actions = () => {
  const {
    states: { actions },
    actions: { setActions },
    handlers: { getAllProspectActivities },
  } = useSalesProspectActivitiesCtx();

  const params = useParams();
  const salesProspectId = params.salesProspectId;

  const refreshActivities = async (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    event.preventDefault();

    const prospectId = Number(salesProspectId);
    if (!Number.isFinite(prospectId)) return;

    await getAllProspectActivities(prospectId);
  };

  const actionButtons = [
    {
      icon: <ICONS.Add className={cn("size-5", "text-green-600")} />,
      onClick: () => setActions((prev) => ({ ...prev, add: true })),
      label: "افزودن فعالیت",
    },
    {
      label: "بازنشانی",
      icon: <ICONS.Refresh className={cn("size-5 text-sky-600 ")} />,
      onClick: refreshActivities,
    },
  ];

  return (
    <div className="flex items-center gap-2">
      {actionButtons.map((a) => (
        <TooltipUI key={a.label} title={a.label} placement="bottom">
          <ButtonUI
            onClick={a.onClick}
            className={cn(
              "min-w-fit! p-1.5! bg-transparent! disabled:bg-gray-300/50! opacity-60 hover:opacity-100 border! border-gray-300! shadow-sm!",
            )}
          >
            {a.icon}
          </ButtonUI>
        </TooltipUI>
      ))}

      {actions.add && <AddActivity />}
      {actions.edit && <EditActivity />}
      {actions.delete && <DeleteActivity />}
    </div>
  );
};
