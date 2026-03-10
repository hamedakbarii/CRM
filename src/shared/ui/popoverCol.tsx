import { cn } from "@/shared/lib/utils/cn";

import { TooltipUI } from "./tooltipUI";

interface PopoverColProps
  extends React.DetailedHTMLProps<
    React.HTMLAttributes<HTMLSpanElement>,
    HTMLSpanElement
  > {
  title: string;
  code?: string;
  maxLengthValue?: number;
  className?: string;
}

const PopoverCol = ({
  title,
  code,
  maxLengthValue = 70,
  className,
  ...props
}: PopoverColProps) => {
  const isShowable = title.length < maxLengthValue;

  if (isShowable)
    return (
      <span {...props} className={cn("", className)}>
        {title}
      </span>
    );

  return (
    <TooltipUI title={code ? `(${code}) ${title}` : title}>
      <span {...props} className={cn("cursor-pointer", className)}>
        {`${title.slice(0, maxLengthValue)}...`}
      </span>
    </TooltipUI>
  );
};

export { PopoverCol };
