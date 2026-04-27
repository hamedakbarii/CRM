import moment from "jalali-moment";
import { z } from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { editCustomer } from "../../../services";
import { convertISOToDayValue } from "@/shared/lib/helper/dateTimeHelper";

import toast from "@/shared/ui/toast";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TabUI } from "@/shared/ui/tab";

import { BaseInfo } from "../../shared/ui/baseInfo";
import { ProductInfo } from "../../shared/ui/productInfo";
import { ATMInfo } from "../../shared/ui/atmInfo";
// import { SmsInfo } from "../../shared/ui/smsInfo";
import { UserInfo } from "../../shared/ui/userInfo";

import { AddCustomerSchema } from "../../shared/schema";
import { ITabChildren } from "@/shared/ui/tab";
import { AccountType } from "@/shared/constants/enums/accountType";
import { FolderFileTypes } from "@/shared/constants/enums/folderFileTypes";
import { CenterDetailsTypesLabel } from "@/shared/constants/enums/centerDetailsTypes";
import { SoftwareStatusLabel } from "@/shared/constants/enums/softwareStatus";
import { DepartmentTypesLabel } from "@/shared/constants/enums/departmentTypes";
import { IGetCustomerResponse } from "../../../services/models/getCustomer";
import { AdminRoutes } from "@/app/routes/privateRoutes/admin/types";
import { SmsInfo } from "../../shared/ui/smsInfo";
import { useFormDraft } from "@/shared/hooks/useFormDraft";

interface EditCustomerFormProps {
  customer: IGetCustomerResponse | null;
}
enum TabKind {
  /**
   * اطلاعات پایه
   */
  BaseInfo,
  /**
   * اطلاعات محصول
   */
  ProductInfo,
  /**
   * اطلاعات درگاه پرداخت
   */
  ATMInfo,
  /**
   * اطلاعات پیامک
   */
  SmsInfo,
  /**
   * اطلاعات کاربر
   */
  UserInfo,
}

const TabKindLabel = {
  [TabKind.BaseInfo]: "اطلاعات پایه",
  [TabKind.ProductInfo]: "اطلاعات محصول",
  [TabKind.ATMInfo]: "اطلاعات درگاه پرداخت",
  [TabKind.SmsInfo]: "اطلاعات پیامک",
  [TabKind.UserInfo]: "اطلاعات کاربر",
} as const;
type ITabKindLabel = (typeof TabKindLabel)[TabKind];
// TODO: Find a better solution for making optional the password property
// AddCustomerSchema.omit({
//   password: true,
// });
// const EditCustomerFormSchema = AddCustomerSchema.extend({
//   password: z.string().nullable().optional(),
// });
const EditCustomerFormSchema = AddCustomerSchema.omit({
  password: true,
}).extend({
  password: z.string().nullable().optional(),
});

export const EditCustomerForm = ({ customer }: EditCustomerFormProps) => {
  const [tab, setTab] = useState(TabKind.BaseInfo);

  console.log('--customer:', customer);

  const {
    states: { tabItems },
    handlers: { onCloseTab },
  } = useTabCtx();

  const form = useForm<any>({
    defaultValues: {
      centerName: customer?.centerName ?? "",
      userName: customer?.userName ?? "",
      displayName: customer?.displayName ?? "",
      logo: customer?.logo,
      accountType: customer?.accountType ?? AccountType.Real,
      centerType: customer?.centerType ?? null,
      departmentType: customer?.departmentType
        ? customer.departmentType.map((t) => ({
          label: DepartmentTypesLabel[t],
          value: t,
        }))
        : null,
      deploymentType: customer?.deploymentType ?? null,
      serverType: customer?.serverType ?? null,
      serviceType: customer?.serviceType ?? null,
      softwareStatus: customer?.softwareStatus
        ? customer.softwareStatus.map((item) => ({
          label: SoftwareStatusLabel[item.softwareStatus],
          value: item.softwareStatus,
        }))
        : [],
      posDeviceIPAddress: customer?.posDeviceIPAddress ?? null,
      province:
        customer?.iranProvinceName
          ? { label: customer.iranProvinceName, value: customer.iranProvinceId }
          : null,
      city:
        customer?.iranCityName && customer?.iranCityId
          ? { label: customer.iranCityName, value: customer.iranCityId }
          : null,
      phones: customer?.phones ?? null,
      address: customer?.address ?? null,
      centerDetailsType: customer?.centerDetailsType
        ? customer.centerDetailsType.map((t) => ({
          label: CenterDetailsTypesLabel[t],
          value: t,
        }))
        : null,
      psbCompanyName: customer?.psbCompanyName ?? null,
      purchaseDate: customer?.purchaseDate
        ? convertISOToDayValue(customer.purchaseDate)
        : null,
      smsPassword: customer ? customer.smsPassword : null,
      smsPrivateLineNumber: customer?.smsPrivateLineNumber ?? null,
      smsUserName: customer?.smsUserName ?? null,
      terminalNumber: customer?.terminalNumber ?? null,
      uniqId: customer?.uniqId ?? null,
      managementFollowUp: customer?.managementFollowUp ?? false,
      status: customer?.status ?? false,
      nationalId: customer?.nationalId ?? null,
      registrationNumber: customer?.registrationNumber ?? null,
      files:
        customer?.files && Array.isArray(customer.files)
          ? customer.files.map((f, index) => ({
            id: index,
            file: f.file ?? "",
            fileName: f.fileName ?? "",
            fileExtension: f.file?.split(".").pop()?.toLowerCase() ?? "",
          }))
          : null,
      password: null,
      smsNumberNotification: customer ? customer.smsNumberNotification : null,
      website: customer ? customer.website : null,
      payments: customer?.payments ?? null,
      parsizLicenseId: customer?.parsizLicenseId
        ? String(customer.parsizLicenseId)
        : null,
      parsiztebId: customer?.parsiztebId,
    },
    resolver: zodResolver(EditCustomerFormSchema),
  });

  const resetForm = () => {
    form.reset();
    form.clearErrors();
  };
  const { clearDraft, markAsSubmitted } = useFormDraft({
    draftKey: `customerForm_${customer?.customerId}`,
    form,
    excludeFields: ['files', 'logo', 'payments'], // فایل‌ها را حذف کن
    onRestore: (draft) => console.log('داده‌ها بازیابی شد:', draft),
  });
  const { isPending, onSubmit } = useAbortableCall(
    async (values: any, { signal }) => {
      if (!customer) return;

      let logoFile = "";
      let logoFileName = "";
      let logoFileExtension = "";

      if (values.logo) {
        if (typeof values.logo === 'object') {
          logoFile = (values.logo as any).file || (values.logo as any).base64 || "";
          logoFileName = (values.logo as any).fileName || (values.logo as any).name || "logo";
          logoFileExtension = (values.logo as any).fileExtension ||
            (values.logo as any).name?.split('.').pop() || "png";
        }
        else if (typeof values.logo === 'string') {
          const parts = values.logo.split('/');
          const fileNameWithExt = parts[parts.length - 1];
          const nameParts = fileNameWithExt.split('.');

          logoFile = values.logo;
          logoFileName = nameParts[0] || "logo";
          logoFileExtension = nameParts.length > 1
            ? `.${nameParts.pop()?.toLowerCase()}`
            : ".png";
        }
      }

      const date = values.purchaseDate;
      const purchaseDate = date
        ? moment(
          `${date.year}/${date.month}/${date.day}`,
          "jYYYY/jMM/jDD"
        ).toISOString()
        : undefined;

      const { message } = await editCustomer(
        {
          id: customer.customerId,
          userId: customer.userId,
          centerName: values.centerName,
          userName: values.userName,
          accountType: values.accountType,
          logo: {
            file: logoFile,
            fileName: logoFileName,
            fileExtension: logoFileExtension,
          },
          address: values.address ?? undefined,
          centerDetailsType: values.centerDetailsType
            ? values.centerDetailsType.map((o) => ({
              centerDetailsType: o.value,
            }))
            : undefined,
          displayName: values.displayName,
          centerType: values.centerType ?? undefined,
          departmentType: values.departmentType
            ? values.departmentType.map((o) => ({ departmentType: o.value }))
            : undefined,
          deploymentType: values.deploymentType ?? undefined,
          iranCityId: values.city?.value,
          phones: values.phones ?? undefined,
          posDeviceIPAddress: values.posDeviceIPAddress ?? undefined,
          psbCompanyName: values.psbCompanyName ?? undefined,
          purchaseDate,
          serverType: values.serverType ?? undefined,
          serviceType: values.serviceType ?? undefined,
          smsPassword: values.smsPassword ?? undefined,
          smsPrivateLineNumber: values.smsPrivateLineNumber ?? undefined,
          smsUserName: values.smsUserName ?? undefined,
          softwareStatusList: values.softwareStatus.map((item) => ({
            softwareStatus: item.value,
            id:
              customer.softwareStatus?.find(
                (s) => s.softwareStatus === item.value
              )?.id ?? 0,
          })),
          terminalNumber: values.terminalNumber ?? undefined,
          uniqId: values.uniqId ?? undefined,
          managementFollowUp: values.managementFollowUp,
          status: values.status,
          nationalId: values.nationalId ?? undefined,
          registrationNumber: values.registrationNumber ?? undefined,
          files: values.files
            ? values.files.length > 0
              ? values.files.map((f) => ({
                file: f.file,
                fileExtension: f.fileExtension,
                pictureType: FolderFileTypes.User,
                fileName: f.fileName,
              }))
              : undefined
            : undefined,
          password: values.password ?? undefined,
          smsNumberNotification: values.smsNumberNotification ?? undefined,
          payments: values.payments?.length > 0
            ? values.payments.map((p) => ({
              psbName: p.psbName ?? undefined,
              description: p.description ?? undefined,
              posDeviceIPAddress: p.posDeviceIPAddress ?? undefined,
              terminalNumber: p.terminalNumber ?? undefined,
              paymentMethod: p.paymentMethod,
            }))
            : undefined,
          parsizLicenseId: values.parsizLicenseId
            ? Number(values.parsizLicenseId)
            : 0,
          parsiztebId: values.parsiztebId ?? "",
        },
        {
          signal,
        }
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);
      const path = location.pathname;
      markAsSubmitted();
      clearDraft();
      onCloseTab(path);
      resetForm();
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_FORM", error)
  );

  const renderContent = () => {
    switch (tab) {
      case TabKind.BaseInfo:
        return <BaseInfo disabled={isPending} />;
      case TabKind.ProductInfo:
        return <ProductInfo disabled={isPending} />;
      case TabKind.ATMInfo:
        return <ATMInfo disabled={isPending} />;
      case TabKind.SmsInfo:
        return <SmsInfo disabled={isPending} />;
      case TabKind.UserInfo:
        return <UserInfo disabled={isPending} />;
    }
  };

  const tabs: ITabChildren<ITabKindLabel, TabKind>[] = [
    {
      key: TabKind.BaseInfo,
      label: TabKindLabel[TabKind.BaseInfo],
      value: TabKind.BaseInfo,
      disabled: isPending,
    },
    {
      key: TabKind.ProductInfo,
      label: TabKindLabel[TabKind.ProductInfo],
      value: TabKind.ProductInfo,
      disabled: isPending,
    },
    {
      key: TabKind.ATMInfo,
      label: TabKindLabel[TabKind.ATMInfo],
      value: TabKind.ATMInfo,
      disabled: isPending,
    },
    {
      key: TabKind.SmsInfo,
      label: TabKindLabel[TabKind.SmsInfo],
      value: TabKind.SmsInfo,
      disabled: isPending,
    },
    {
      key: TabKind.UserInfo,
      label: TabKindLabel[TabKind.UserInfo],
      value: TabKind.UserInfo,
      disabled: isPending,
    },
  ];

  useEffect(() => {
    if (!customer) return;

    const path = `${AdminRoutes.Customers}/${customer.customerId}`;
    const exist = Boolean(tabItems.find((t) => t.path === path));
    if (!exist) resetForm();
  }, [location.pathname]);

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3 pt-4">
        <TabUI
          tabs={tabs}
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{
            ".material-ui-rtl-hzcega-MuiTabs-list": {
              justifyContent: "center",
            },
          }}
        />

        {renderContent()}

        <div className="fixed right-1/2 translate-x-1/2 bottom-0 flex items-center justify-center gap-2 sm:col-span-2">
          <SubmitButtons
            loading={isPending}
            disabled={isPending}
            cancelLabel="لغو"
            onSubmit={() => {
              const values = form.getValues();
              onSubmit(values);
            }}
            onCancel={() => onCloseTab(location.pathname)}
          />
        </div>
      </form>
    </FormProvider>
  );
};
