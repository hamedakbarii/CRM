import { useState } from "react";
import { Link } from "react-router-dom";
import { Breadcrumbs } from "@mui/material";

import { ButtonUI } from "./buttonUI";
import { TooltipUI } from "./tooltipUI";

import { ICONS } from "../constants/icons";

interface BreadcrumbProps {
  isLoading?: boolean;
  copy?: boolean;
  prevRoutes: { path: string; title: string }[];
  currentRoute: string;
}

export const Breadcrumb = ({
  isLoading,
  prevRoutes,
  currentRoute,
  copy,
}: BreadcrumbProps) => {
  const [coppied, setCoppied] = useState(false);

  const handleCopy = () => {
    if (coppied) return;

    setCoppied(true);
    navigator.clipboard.writeText(window.location.href);
    setTimeout(() => {
      setCoppied(false);
    }, 1000);
  };

  return (
    <Breadcrumbs aria-label="breadcrumb" className="!p-1 !mb-2 !text-[0.8rem]">
      {prevRoutes?.map((route, index) => (
        <Link key={index} color="secondary" to={route.path}>
          {route.title}
        </Link>
      ))}
      <button type="button" className="text-primary">
        {isLoading ? (
          <ICONS.Loader className="size-4 animate-spin text-gray-500" />
        ) : (
          <>
            {currentRoute}
            {copy && (
              <TooltipUI title="کپی لینک تسک">
                <ButtonUI
                  onClick={handleCopy}
                  className="!shadow-none !bg-transparent !min-w-fit !text-slate-700 !rounded-full !p-2 !m-0"
                >
                  {coppied ? (
                    <ICONS.CopyCheck className="size-4 cursor-pointer" />
                  ) : (
                    <ICONS.Copy className="size-4 cursor-pointer" />
                  )}
                </ButtonUI>
              </TooltipUI>
            )}
          </>
        )}
      </button>
    </Breadcrumbs>
  );
};
