import { BadgeUI } from "@/shared/ui/badgeUI";

import { useCustomerCtx } from "../context/hooks";

import { AccountTypeLabel } from "@/shared/constants/enums/accountType";
import { ICONS } from "@/shared/constants/icons";

const BASE_URL =
  import.meta.env.VITE_REACT_APP_API_BASE_URL?.replace(/\/api\/?$/, "") ?? "";

export const Info = () => {
  const {
    states: { customer },
  } = useCustomerCtx();

  if (!customer)
    return (
      <p className="p-3 text-center">
        اطلاعات مشتری یافت نشد
      </p>
    );

  return (
    <div className="flex items-center justify-between p-2.5">
      <div className="space-y-3">
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">نام:</p>
          <p>{customer.name ?? "ثبت نشده"}</p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">نام کاربری:</p>
          <p>{customer.userName ?? "ثبت نشده"}</p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">نقش:</p>
          <p>
            {customer.accountType
              ? AccountTypeLabel[customer.accountType]
              : "ثبت نشده"}
          </p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">وضعیت:</p>
          <BadgeUI
            label={customer.status ? "فعال" : "غیرفعال"}
            varriant={customer.status ? "success" : "error"}
          />
        </div>
      </div>

      <div className="flex justify-center">
        {customer.picture ? (
          <div className="relative size-32 rounded-full overflow-hidden">
            <img
              src={BASE_URL + customer.picture}
              alt={customer.userName}
              className="object-fill"
            />
          </div>
        ) : (
          <ICONS.NoImage className="size-32 text-gray-500" />
        )}
      </div>
    </div>
  );
};
