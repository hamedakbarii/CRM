import { useState } from "react";

import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { cn } from "@/shared/lib";

import { TooltipUI } from "@/shared/ui/tooltipUI";
import { BadgeUI } from "@/shared/ui/badgeUI";
import { ButtonUI } from "@/shared/ui/buttonUI";

import { AccountTypeLabel } from "@/shared/constants/enums/accountType";
import { ICONS } from "@/shared/constants/icons";
import { IGetCustomerResponse } from "../../../services/models/getCustomer";

interface InfoProps {
  customer: IGetCustomerResponse | null;
}

export const Info = ({ customer }: InfoProps) => {
  const [showMore, setShowMore] = useState(false);

  // console.log("--customer:", customer);

  const getImageSrc = (src: string) => {
    if (!src) return "";
    if (src.startsWith("data:image")) return src;
    return `data:image/jpeg;base64,${src}`;
  };

  if (!customer)
    return <p className="p-3 text-center">اطلاعات مشتری یافت نشد</p>;

  return (
    <div className="relative flex flex-col md:flex-row justify-evenly gap-5 p-2.5 pb-16 text-[14px] lg:text-[16px]">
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
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 w-full md:w-5/6 gap-y-4 gap-x-8">
        <div className="flex items-center gap-x-1.5">
          <p>استان:</p>
          <p className="font-semibold">
            {customer.iranProvinceName ?? "ثبت نشده"}
          </p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p>شهر:</p>
          <p className="font-semibold">{customer.iranCityName ?? "ثبت نشده"}</p>
        </div>

        {/* <div className="flex items-center gap-x-1.5">
          <p>نام راهبر:</p>
          <PopoverCol
            title={customer.guideName ?? "ثبت نشده"}
            className="font-semibold"
            maxLengthValue={30}
          />
        </div>
        <div className="flex items-center gap-x-1.5">
          <p>تلفن راهبر:</p>
          <PopoverCol
            title={
              customer.guidePhone
                ? toPersianDigits(customer.guidePhone)
                : "ثبت نشده"
            }
            className="font-semibold"
            maxLengthValue={30}
          />
        </div> */}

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
        {showMore && (
          <>
            <div className="flex items-center gap-x-1.5">
              <p>نام خلاصه مرکز:</p>
              <p className="font-semibold">
                {customer.displayName ?? "ثبت نشده"}
              </p>
            </div>

            <div className="flex items-center gap-x-1.5">
              <p>نقش:</p>
              <p className="font-semibold">
                {customer.accountType
                  ? AccountTypeLabel[customer.accountType]
                  : "ثبت نشده"}
              </p>
            </div>

            <div className="flex items-center gap-x-1.5">
              <p>تلفن‌ها:</p>
              <p className="font-semibold">
                {customer.phones
                  ? customer.phones.map((p) => toPersianDigits(p)).join(", ")
                  : "ثبت نشده"}
              </p>
            </div>
            <div className="flex items-center gap-x-1.5">
              <p>آدرس:</p>
              <p className="font-semibold">{customer.address ?? "ثبت نشده"}</p>
            </div>

            <div className="flex items-center gap-x-1.5">
              <p>شماره پیامک اختصاصی:</p>
              <p className="font-semibold">
                {customer.smsPrivateLineNumber ?? "ثبت نشده"}
              </p>
            </div>
            <div className="flex items-center gap-x-1.5">
              <p>نام کاربری پیامک:</p>
              <p className="font-semibold">
                {customer.smsUserName ?? "ثبت نشده"}
              </p>
            </div>
            <div className="flex items-center gap-x-1.5">
              <p>رمز عبور پیامک:</p>
              <p className="font-semibold">
                {customer.smsPassword ?? "ثبت نشده"}
              </p>
            </div>
            {/* <div className="flex items-center gap-x-1.5">
              <p>قرارداد پشتیبانی:</p>
              <BadgeUI
                label={customer.isContractSupport ? "دارد" : "ندارد"}
                varriant={customer.isContractSupport ? "success" : "error"}
              />
            </div> */}
          </>
        )}
      </div>
      <div className="absolute bottom-0 right-1/2 translate-x-1/2 flex justify-center items-center gap-x-1.5 col-span-1 sm:col-span-2 lg:col-span-3 xl:col-span-4">
        <TooltipUI title={showMore ? "نمایش کمتر" : "نمایش بیشتر"}>
          <ButtonUI
            className="!min-w-fit !p-1 !bg-transparent disabled:!bg-gray-300/50 opacity-80 hover:opacity-100 !border !border-gray-300 !shadow-sm !rounded-full"
            onClick={() => setShowMore((prev) => !prev)}
          >
            <ICONS.ChevronDown
              className={cn(
                "size-6 text-gray-500 transition-transform",
                showMore && "rotate-180",
              )}
            />
          </ButtonUI>
        </TooltipUI>
      </div>
    </div>
  );
};
