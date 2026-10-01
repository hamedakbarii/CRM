import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";
import { ICONS } from "@/shared/constants/icons";
import { cn } from "@/shared/lib";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { useSalesOpportunityCtx } from "../context/hooks";
import SendSmsModal from "./sendSmsModal";

export default function Actions() {
  const {
    states: { isLoading, actions, selectedSalesOpportunity },
    actions: { setActions },
    handlers: { exportToExcelHandler, getAllSalesOpportunityAsync },
  } = useSalesOpportunityCtx();

  const {
    states: { tabItems },
    handlers: { onNavigate },
  } = useTabCtx();

  const actionButtons = [
    {
      label: "منو",
      icon: (
        <ICONS.Menu
          className={cn("size-5", isLoading ? "animate-spin" : "text-black ")}
        />
      ),
      onClick: () => setActions((prev) => ({ ...prev, showSidebar: true })),
      disabled: isLoading,
    },
    {
      label: "افزودن",
      icon: (
        <ICONS.Add className={cn("size-5", !isLoading && "text-green-600")} />
      ),
      onClick: () => {
        // TODO: Write more advanced algorithm
        const newTabsLength =
          tabItems.filter((t) =>
            t.path.startsWith(`${EmployeeRoutes.NewSalesOpportunity}`),
          ).length + 1;

        const path = `${EmployeeRoutes.NewSalesOpportunity}?n=${newTabsLength}`;
        const exist = tabItems.find((t) => t.path === path);

        if (!exist) {
          onNavigate({
            title: `${EmployeeRoutesLabel[EmployeeRoutes.NewSalesOpportunity]} ${
              newTabsLength ? `(${toPersianDigits(newTabsLength)})` : ""
            }`,
            path,
          });
        }
      },
      disabled: isLoading,
    },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getAllSalesOpportunityAsync({ reset: true }),
      disabled: isLoading,
    },
    {
      label: "ارسال پیامک",
      icon: (
        <ICONS.Consultation
          className={cn("size-5", !isLoading && "text-sky-600 ")}
        />
      ),
      onClick: () => {
        setActions((prev) => ({ ...prev, sendSms: true }));
      },
      disabled: isLoading,
    },
    {
      label: "خروجی اکسل",
      icon: (
        <ICONS.FileDown
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => {
        exportToExcelHandler();
      },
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
      {actions.sendSms && (
        <SendSmsModal
          selectedOpportunity={selectedSalesOpportunity}
          onClose={() =>
            setActions((current) => ({ ...current, sendSms: false }))
          }
        />
      )}
    </div>
  );
}
