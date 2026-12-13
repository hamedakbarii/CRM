import { useContext } from "react";

import { VoipContext } from "@/app/providers/VoipProvider";
import { ICONS } from "@/shared/constants/icons";
import { cn } from "@/shared/lib/utils/cn";
import { TooltipUI } from "@/shared/ui/tooltipUI";

/** آیکون وضعیت تلفن اینترنتی (VoIP) در نوار بالای پنل */
export const VoipStatusButton = () => {
  const voip = useContext(VoipContext);
  const isConnected = voip?.isConnected ?? false;

  return (
    <TooltipUI
      title={
        isConnected
          ? "تلفن اینترنتی: متصل"
          : "تلفن اینترنتی: متصل نیست"
      }
      placement="bottom"
    >
      <div
        className="relative bg-white p-2.5 rounded-full cursor-default"
        aria-label={
          isConnected
            ? "تلفن اینترنتی متصل است"
            : "تلفن اینترنتی متصل نیست"
        }
        role="img"
      >
        <ICONS.Call
          className={cn(
            "size-5",
            isConnected ? "text-green-600" : "text-gray-400",
          )}
        />

        {!isConnected && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="block h-0.5 w-7 rotate-45 rounded-full bg-red-500" />
          </span>
        )}
      </div>
    </TooltipUI>
  );
};
