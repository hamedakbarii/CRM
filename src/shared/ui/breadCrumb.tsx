import { Breadcrumbs } from "@mui/material";
import { Link } from "react-router-dom";

interface BreadcrumbProps {
  prevRoutes: { path: string; title: string }[];
  currentRoute: string;
}

export const Breadcrumb = ({ prevRoutes, currentRoute }: BreadcrumbProps) => {
  return (
    <Breadcrumbs aria-label="breadcrumb" className="!p-1 !mb-2 !text-[0.8rem]">
      {prevRoutes?.map((route, index) => (
        <Link key={index} color="secondary" to={route.path}>
          {route.title}
        </Link>
      ))}
      <button type="button" className="text-primary">
        {currentRoute}
      </button>
    </Breadcrumbs>
  );
};
