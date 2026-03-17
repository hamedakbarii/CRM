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
  const { dangerouslySetInnerHTML, ...rest } = props;

  if (isShowable) {
    if (dangerouslySetInnerHTML)
      return (
        <span
          {...rest}
          className={cn("", className)}
          dangerouslySetInnerHTML={{
            __html: title,
          }}
        />
      );

    return (
      <span {...rest} className={cn("", className)}>
        {title}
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
              __html: code ? `(${code}) ${title}` : title,
            }}
          />
        }
      >
        <span
          {...rest}
          className={cn("cursor-pointer", className)}
          dangerouslySetInnerHTML={{
            __html: `${title.slice(0, maxLengthValue)}...`,
          }}
        />
      </TooltipUI>
    );

  return (
    <TooltipUI title={code ? `(${code}) ${title}` : title}>
      <span {...rest} className={cn("cursor-pointer", className)}>
        {`${title.slice(0, maxLengthValue)}...`}
      </span>
    </TooltipUI>
  );
};

export { PopoverCol };
