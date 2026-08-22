import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";

import { ICONS } from "@/shared/constants/icons";
import EditActivity from "./editActivity";
import AddActivity from "./addActivity";
import { useSalesOpportunityActivitiesCtx } from "../context/hooks";
import DeleteActivity from "./deleteActivity";

export const Actions = ({
  onActivityAdded,
  onActivityUpdated,
}: {
  onActivityAdded: () => void;
  onActivityUpdated: () => void;
}) => {
  const {
    states: { actions },
    actions: { setActions },
  } = useSalesOpportunityActivitiesCtx();

  const actionButtons = [
    {
      icon: <ICONS.Add className={cn("size-5", "text-green-600")} />,
      onClick: () => setActions((prev) => ({ ...prev, add: true })),
      label: "افزودن فعالیت",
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

      {actions.add && (
        <AddActivity
          onClose={() => setActions((prev) => ({ ...prev, add: false }))}
          onActivityAdded={onActivityAdded}
        />
      )}
      {actions.edit && <EditActivity onActivityUpdated={onActivityUpdated} />}
      {actions.delete && (
        <DeleteActivity onActivityUpdated={onActivityUpdated} />
      )}
    </div>
  );
};
