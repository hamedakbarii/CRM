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

  if (isShowable) {
    if (props.dangerouslySetInnerHTML)
      return (
        <span
          {...props}
          className={cn("", className)}
          dangerouslySetInnerHTML={{
            __html: title,
          }}
        />
      );

    return (
      <span {...props} className={cn("", className)}>
        {title}
      </span>
    );
  }

  return (
    <TooltipUI title={code ? `(${code}) ${title}` : title}>
      {props.dangerouslySetInnerHTML ? (
        <span
          {...props}
          className={cn("cursor-pointer", className)}
          dangerouslySetInnerHTML={{
            __html: `${title.slice(0, maxLengthValue)}...`,
          }}
        />
      ) : (
        <span {...props} className={cn("cursor-pointer", className)}>
          {`${title.slice(0, maxLengthValue)}...`}
        </span>
      )}
    </TooltipUI>
  );
};

export { PopoverCol };
