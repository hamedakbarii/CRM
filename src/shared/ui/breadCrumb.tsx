import { Breadcrumbs } from "@mui/material";
import { Link } from "react-router-dom";
import { ICONS } from "../constants/icons";

interface BreadcrumbProps {
  isLoading?: boolean;
  prevRoutes: { path: string; title: string }[];
  currentRoute: string;
}

export const Breadcrumb = ({
  isLoading,
  prevRoutes,
  currentRoute,
}: BreadcrumbProps) => {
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
          currentRoute
        )}
      </button>
    </Breadcrumbs>
  );
};
