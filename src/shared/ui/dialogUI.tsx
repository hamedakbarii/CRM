import { useState } from "react";
import { Dialog, DialogContent, DialogProps, DialogTitle } from "@mui/material";

import { cn } from "@/shared/lib";

import { ButtonUI } from "./buttonUI";
import { TooltipUI } from "./tooltipUI";

import { ICONS } from "@/shared/constants/icons";

interface DialogUIProps extends DialogProps {
  contentClassName?: string;
  onClose: () => void;
  children: React.ReactNode;
  showFullScreen?: boolean
}

export const DialogUI = ({
  title,
  onClose,
  contentClassName,
  children,
  showFullScreen,
  ...rest
}: DialogUIProps) => {
  const [fullScreen, setFullScreen] = useState(false);

  if (!!title && !onClose)
    console.warn(
      "The DialogUI is being used in the wrong order.(If you wanna pass title prop you have to pass the onClose prop either)"
    );

  return (
    <Dialog
      {...rest}
      fullWidth
      fullScreen={rest.fullScreen || fullScreen}
      onClose={onClose}
      scroll="body"
      PaperProps={{
        ...rest.PaperProps,
        sx: {
          overflow: "visible",
          maxHeight: "calc(100% - 40px)",
          margin: "20px auto",
          position: "relative",
          ...rest.PaperProps?.sx,
        },
      }}
    >
      {title ? (
        <DialogTitle className="!flex !justify-between !items-center border-b border-b-gray-200 !py-2.5">
          <p className="text-base">{title}</p>
          <div className="flex gap-2">
            {showFullScreen && (
              <TooltipUI
                title={fullScreen ? "کوچک کردن" : "تمام صفحه"}
                placement="bottom"

              >
                <ButtonUI
                  onClick={() => {
                    if (rest.fullScreen) return;

                    setFullScreen((prev) => !prev);
                  }}
                  className="!shadow-none !bg-transparent hover:!bg-gray-100 !min-w-fit !rounded-full !min-h-fit !p-1 !text-gray-400"
                >
                  {fullScreen ? (
                    <ICONS.Windowed className="size-5" />
                  ) : (
                    <ICONS.Fullscreen className="size-5" />
                  )}
                </ButtonUI>
              </TooltipUI>
            )}

            <ButtonUI
              onClick={onClose}
              className="!shadow-none !bg-transparent hover:!bg-gray-100 !min-w-fit !rounded-full !min-h-fit !p-1 !text-gray-400"
            >
              <ICONS.Close className="size-5 text-rose-500" />
            </ButtonUI>
          </div>
        </DialogTitle>
      ) : null}
      <DialogContent
        className={cn("!py-2", contentClassName, fullScreen && "!h-full")}
        sx={{
          overflow: "visible",
          height: "auto",
          maxHeight: "none",
        }}
      >
        {children}
      </DialogContent>
    </Dialog>
  );
};
