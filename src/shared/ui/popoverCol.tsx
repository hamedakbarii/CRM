import { cn } from "@/shared/lib/utils/cn";

import { TooltipUI } from "./tooltipUI";

interface PopoverColProps extends React.DetailedHTMLProps<
  React.HTMLAttributes<HTMLSpanElement>,
  HTMLSpanElement
> {
  title?: string;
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
  const safeTitle = title ?? "";
  const isShowable = safeTitle.length < maxLengthValue;
  const { dangerouslySetInnerHTML, ...rest } = props;

  if (isShowable) {
    if (dangerouslySetInnerHTML)
      return (
        <span
          {...rest}
          className={cn("", className)}
          dangerouslySetInnerHTML={{
            __html: safeTitle,
          }}
        />
      );

    return (
      <span {...rest} className={cn("", className)}>
        {safeTitle}
      </span>
    );
  }

  if (dangerouslySetInnerHTML)
    return (
      <TooltipUI
        title={
          <p
            className="text-sm"
            dangerouslySetInnerHTML={{
              __html: code ? `(${code}) ${safeTitle}` : safeTitle,
            }}
          />
        }
      >
        <span
          {...rest}
          className={cn("cursor-pointer", className)}
          dangerouslySetInnerHTML={{
            __html: `${safeTitle.slice(0, maxLengthValue)}...`,
          }}
        />
      </TooltipUI>
    );

  return (
    <TooltipUI title={code ? `(${code}) ${safeTitle}` : safeTitle}>
      <span {...rest} className={cn("cursor-pointer", className)}>
        {`${safeTitle.slice(0, maxLengthValue)}...`}
      </span>
    </TooltipUI>
  );
};

export { PopoverCol };
