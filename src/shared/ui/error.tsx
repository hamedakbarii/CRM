import { ICONS } from "@/shared/constants/icons";
import { NavLink, useRouteError } from "react-router-dom";

type RouteError = {
  statusText?: string;
  message?: string;
};

export default function Error() {
  const error = useRouteError() as RouteError | null;
  console.log(error);

  return (
    <div className="flex flex-col justify-center items-center size-full gap-1">
      <ICONS.ServerCrash className="size-8 text-rose-600" />
      <h1 className="text-xl mt-1">خطایی رخ داده است</h1>
      <p className="mt-4 p-2 border-t text-rose-600">
        <i>{error?.statusText || error?.message}</i>
      </p>
      <NavLink to="/" className={"mt-8"}>
        <span className="p-1 px-3 border rounded-md border-blue-400 shadow-lg">
          بازگشت
        </span>
      </NavLink>
    </div>
  );
}
