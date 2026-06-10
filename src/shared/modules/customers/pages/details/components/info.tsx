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
    <div className="relative flex flex-col md:flex-row justify-evenly text-[14px] lg:text-[16px]">
      <div className="flex justify-center">
        {customer.picture ? (
          <div className="relative size-32 rounded-full overflow-hidden">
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
          <p>نام خلاصه مرکز:</p>
          <p className="">{customer.displayName ?? "ثبت نشده"}</p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p>استان:</p>
          <p className="">{customer.iranProvinceName ?? "ثبت نشده"}</p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p>شهر:</p>
          <p className="">{customer.iranCityName ?? "ثبت نشده"}</p>
        </div>

        <div className="flex items-center gap-x-1.5">
          <p>نیاز به پیگیری مدیریت:</p>
          <BadgeUI
            label={customer.managementFollowUp ? "دارد" : "ندارد"}
            varriant={customer.managementFollowUp ? "error" : "success"}
          />
        </div>
        <div className="flex items-center gap-x-1.5">
          <p>وضعیت:</p>
          <BadgeUI
            label={customer.status ? "فعال" : "غیرفعال"}
            varriant={customer.status ? "success" : "error"}
          />
        </div>
        {/* TODO: Use the Collapse component from MUI (for animation purposes) */}

        <>
          <div className="flex items-center gap-x-1.5">
            <p>نقش:</p>
            <p className="">
              {customer.accountType
                ? AccountTypeLabel[customer.accountType]
                : "ثبت نشده"}
            </p>
          </div>

          <div className="flex items-center gap-x-1.5">
            <p>تلفن‌ها:</p>
            <p className="">
              {customer.phones
                ? customer.phones.map((p) => toPersianDigits(p)).join(", ")
                : "ثبت نشده"}
            </p>
          </div>
          <div className="flex items-center gap-x-1.5">
            <p>آدرس:</p>
            <p className="">{customer.address ?? "ثبت نشده"}</p>
          </div>

          <div className="flex items-center gap-x-1.5">
            <p>شماره پیامک اختصاصی:</p>
            <p className="">{customer.smsPrivateLineNumber ?? "ثبت نشده"}</p>
          </div>
          <div className="flex items-center gap-x-1.5">
            <p>نام کاربری پیامک:</p>
            <p className="">{customer.smsUserName ?? "ثبت نشده"}</p>
          </div>
          <div className="flex items-center gap-x-1.5">
            <p>رمز عبور پیامک:</p>
            <p className="">{customer.smsPassword ?? "ثبت نشده"}</p>
          </div>
        </>
      </div>
    </div>
  );
};
