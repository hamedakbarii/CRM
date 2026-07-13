import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

import { BadgeUI } from "@/shared/ui/badgeUI";

import { AccountTypeLabel } from "@/shared/constants/enums/accountType";
import { ICONS } from "@/shared/constants/icons";
import { IGetCustomerResponse } from "../../../services/models/getCustomer";

interface InfoProps {
  customer: IGetCustomerResponse | null;
}

export const Info = ({ customer }: InfoProps) => {
  // console.log("--customer:", customer);

  const getImageSrc = (src: string) => {
    if (!src) return "";
    if (src.startsWith("data:image")) return src;
    return `data:image/jpeg;base64,${src}`;
  };

  if (!customer)
    return <p className="p-3 text-center">اطلاعات مشتری یافت نشد</p>;

  return (
    <div className="relative flex flex-col md:flex-row justify-evenly text-[14px] lg:text-[16px] py-5">
      <div className="flex justify-center">
        {customer.picture ? (
          <div className="relative size-24 rounded-full overflow-hidden">
            <img
              src={getImageSrc(customer.picture ?? "")}
              alt={customer.centerName}
              className="object-fill"
            />
          </div>
        ) : (
          <ICONS.NoImage className="size-32 text-gray-500" />
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 w-full md:w-5/6">
        <div className="flex items-center gap-x-1.5">
          <p className="text-gray-500">نام خلاصه مرکز:</p>
          <p>{customer.displayName ?? "ثبت نشده"}</p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="text-gray-500">استان:</p>
          <p>
            {customer.iranProvinceName ? customer.iranProvinceName : "ثبت نشده"}
          </p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="text-gray-500">شهر:</p>
          <p>{customer.iranCityName ? customer.iranCityName : "ثبت نشده"}</p>
        </div>

        <div className="flex items-center gap-x-1.5">
          <p className="text-gray-500">نیاز به پیگیری مدیریت:</p>
          <BadgeUI
            className="p-1"
            label={customer.managementFollowUp ? "دارد" : "ندارد"}
            varriant={customer.managementFollowUp ? "error" : "success"}
          />
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="text-gray-500">وضعیت:</p>
          <BadgeUI
            className="p-1"
            label={customer.status ? "فعال" : "غیرفعال"}
            varriant={customer.status ? "success" : "error"}
          />
        </div>

        <div className="flex items-center gap-x-1.5">
          <p className="text-gray-500">نقش:</p>
          <p>
            {customer.accountType
              ? AccountTypeLabel[customer.accountType]
              : "ثبت نشده"}
          </p>
        </div>

        <div className="flex items-center gap-x-1.5">
          <p className="text-gray-500">تلفن‌ها:</p>
          <p>
            {customer.phones
              ? customer.phones.map((p) => toPersianDigits(p)).join(", ")
              : "ثبت نشده"}
          </p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="text-gray-500">آدرس:</p>
          <p>{customer.address ?? "ثبت نشده"}</p>
        </div>

        <div className="flex items-center gap-x-1.5">
          <p className="text-gray-500">شماره پیامک اختصاصی:</p>
          <p>{customer.smsPrivateLineNumber ?? "ثبت نشده"}</p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="text-gray-500">نام کاربری پیامک:</p>
          <p>{customer.smsUserName ?? "ثبت نشده"}</p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="text-gray-500">رمز عبور پیامک:</p>
          <p>{customer.smsPassword ?? "ثبت نشده"}</p>
        </div>
      </div>
    </div>
  );
};
