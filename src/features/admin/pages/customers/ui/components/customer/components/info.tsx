import {
  toPersianDigits,
  ToShamsiDate,
} from "@/shared/lib/helper/dateTimeHelper";

import { useCustomersCtx } from "../../../context/hooks";

import { TooltipUI } from "@/shared/ui/tooltipUI";
import { BadgeUI } from "@/shared/ui/badgeUI";
import { PopoverCol } from "@/shared/ui/popoverCol";

import { DepartmentTypesLabel } from "@/shared/constants/enums/departmentTypes";
import { CenterTypesLabel } from "@/shared/constants/enums/centerTypes";
import { ServiceTypesLabel } from "@/shared/constants/enums/serviceTypes";
import { ServerTypesLabel } from "@/shared/constants/enums/serverTypes";
import { DeploymentTypesLabel } from "@/shared/constants/enums/deploymentTypes";
import { AccountTypeLabel } from "@/shared/constants/enums/accountType";
import { CenterDetailsTypesLabel } from "@/shared/constants/enums/centerDetailsTypes";
import { ICONS } from "@/shared/constants/icons";

const BASE_URL =
  import.meta.env.VITE_REACT_APP_API_BASE_URL?.replace(/\/api\/?$/, "") ?? "";

export const Info = () => {
  const {
    states: { customer },
  } = useCustomersCtx();

  // const [showMore, setShowMore] = useState(false);

  if (!customer)
    return <p className="p-3 text-center">اطلاعات مشتری یافت نشد</p>;

  return (
    <div className="flex justify-evenly gap-5 p-2.5">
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">نام مرکز:</p>
          <p>{customer.centerName ?? "ثبت نشده"}</p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">نام خلاصه مرکز:</p>
          <p>{customer.name ?? "ثبت نشده"}</p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">نوع مرکز:</p>
          <p>
            {customer.centerType !== null
              ? CenterTypesLabel[customer.centerType]
              : "ثبت نشده"}
          </p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">نوع سرور:</p>
          <p>
            {customer.serverType !== null
              ? ServerTypesLabel[customer.serverType]
              : "ثبت نشده"}
          </p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">نوع خدمت:</p>
          <p>
            {customer.serviceType !== null
              ? ServiceTypesLabel[customer.serviceType]
              : "ثبت نشده"}
          </p>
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
          <p className="font-semibold">جزئیات بخش های مرکز:</p>
          <PopoverCol
            title={
              customer.departmentType
                ? customer.departmentType
                    .map((t) => DepartmentTypesLabel[t])
                    .join(", ")
                : "ثبت نشده"
            }
            maxLengthValue={20}
          />
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">نام راهبر:</p>
          <p>{customer.guideName ?? "ثبت نشده"}</p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">تلفن راهبر:</p>
          <p>
            {customer.guidePhone
              ? toPersianDigits(customer.guidePhone)
              : "ثبت نشده"}
          </p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">وضعیت استقرار:</p>
          <p>
            {customer.deploymentType !== null
              ? DeploymentTypesLabel[customer.deploymentType]
              : "ثبت نشده"}
          </p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">تلفن‌ها:</p>
          <p>
            {customer.phones
              ? customer.phones.map((p) => toPersianDigits(p)).join(", ")
              : "ثبت نشده"}
          </p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">آدرس:</p>
          <p>{customer.address ?? "ثبت نشده"}</p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">شناسه مرکز در پارسیزطب:</p>
          <TooltipUI title={customer.uniqId ?? "ثبت نشده"}>
            <span>{`${(customer.uniqId ?? "ثبت نشده").slice(0, 10)}...`}</span>
          </TooltipUI>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">تاریخ خرید نرم افزار:</p>
          <p>
            {customer.purchaseDate
              ? ToShamsiDate(customer.purchaseDate, "fullDate")
              : "ثبت نشده"}
          </p>
        </div>

        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">جزئیات مرکز:</p>
          <PopoverCol
            title={
              customer.centerDetailsType
                ? customer.centerDetailsType
                    .map((t) => CenterDetailsTypesLabel[t])
                    .join(", ")
                : "ثبت نشده"
            }
            maxLengthValue={20}
          />
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">نیاز به پیگیری مدیریت:</p>
          <BadgeUI
            label={customer.managementFollowUp ? "دارد" : "ندارد"}
            varriant={customer.managementFollowUp ? "error" : "success"}
          />
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">وضعیت:</p>
          <BadgeUI
            label={customer.status ? "فعال" : "غیرفعال"}
            varriant={customer.status ? "success" : "error"}
          />
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">استان:</p>
          <p>{customer.iranProvinceName ?? "ثبت نشده"}</p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">شهر:</p>
          <p>{customer.iranCityName ?? "ثبت نشده"}</p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">نام شرکت PSB:</p>
          <p>{customer.psbCompanyName ?? "ثبت نشده"}</p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">IP دستگاه POS:</p>
          <p>{customer.posDeviceIPAddress ?? "ثبت نشده"}</p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">شماره ترمینال:</p>
          <p>{customer.terminalNumber ?? "ثبت نشده"}</p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">شماره پیامک اختصاصی:</p>
          <p>{customer.smsPrivateLineNumber ?? "ثبت نشده"}</p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">نام کاربری پیامک:</p>
          <p>{customer.smsUserName ?? "ثبت نشده"}</p>
        </div>
        <div className="flex items-center gap-x-1.5">
          <p className="font-semibold">رمز عبور پیامک:</p>
          <p>{customer.smsPassword ?? "ثبت نشده"}</p>
        </div>
        {/* <hr className="col-span-1 sm:col-span-2 lg:col-span-3 xl:col-span-4 text-gray-300" /> */}
        {/* TODO: Use the Collapse component from MUI (for animation purposes) */}
        {/* {showMore && (
          <>
            <div className="flex items-center gap-x-1.5">
              <p className="font-semibold">استان:</p>
              <p>{customer.iranProvinceName ?? "ثبت نشده"}</p>
            </div>
            <div className="flex items-center gap-x-1.5">
              <p className="font-semibold">شهر:</p>
              <p>{customer.iranCityName ?? "ثبت نشده"}</p>
            </div>
            <div className="flex items-center gap-x-1.5">
              <p className="font-semibold">نام شرکت PSB:</p>
              <p>{customer.psbCompanyName ?? "ثبت نشده"}</p>
            </div>
            <div className="flex items-center gap-x-1.5">
              <p className="font-semibold">IP دستگاه POS:</p>
              <p>{customer.posDeviceIPAddress ?? "ثبت نشده"}</p>
            </div>
            <div className="flex items-center gap-x-1.5">
              <p className="font-semibold">شماره ترمینال:</p>
              <p>{customer.terminalNumber ?? "ثبت نشده"}</p>
            </div>
            <div className="flex items-center gap-x-1.5">
              <p className="font-semibold">شماره پیامک اختصاصی:</p>
              <p>{customer.smsPrivateLineNumber ?? "ثبت نشده"}</p>
            </div>
            <div className="flex items-center gap-x-1.5">
              <p className="font-semibold">نام کاربری پیامک:</p>
              <p>{customer.smsUserName ?? "ثبت نشده"}</p>
            </div>
            <div className="flex items-center gap-x-1.5">
              <p className="font-semibold">رمز عبور پیامک:</p>
              <p>{customer.smsPassword ?? "ثبت نشده"}</p>
            </div>
          </>
        )}
        <div className="flex justify-center items-center gap-x-1.5 col-span-1 sm:col-span-2 lg:col-span-3 xl:col-span-4">
          <TooltipUI title={showMore ? "نمایش کمتر" : "نمایش بیشتر"}>
            <ButtonUI
              className="!min-w-fit !p-1 !bg-transparent disabled:!bg-gray-300/50 opacity-80 hover:opacity-100 !border !border-gray-300 !shadow-sm !rounded-full"
              onClick={() => setShowMore((prev) => !prev)}
            >
              <ICONS.ChevronDown
                className={cn(
                  "size-6 text-gray-500 transition-transform",
                  showMore && "rotate-180"
                )}
              />
            </ButtonUI>
          </TooltipUI>
        </div> */}
      </div>
    </div>
  );
};
