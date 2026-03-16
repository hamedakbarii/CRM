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
import { TabUI } from "@/shared/ui/tabUI";

import { BaseInfo } from "../../shared/ui/baseInfo";
import { ProductInfo } from "../../shared/ui/productInfo";
import { ATMInfo } from "../../shared/ui/atmInfo";
import { SmsInfo } from "../../shared/ui/smsInfo";
import { UserInfo } from "../../shared/ui/userInfo";

import { AddCustomerSchema } from "../../shared/schema";
import { ITabChildren } from "@/shared/ui/tabUI";
import { AccountType } from "@/shared/constants/enums/accountType";
import { FolderFileTypes } from "@/shared/constants/enums/folderFileTypes";
import { CenterDetailsTypesLabel } from "@/shared/constants/enums/centerDetailsTypes";
import { SoftwareStatusLabel } from "@/shared/constants/enums/softwareStatus";
import { DepartmentTypesLabel } from "@/shared/constants/enums/departmentTypes";
import { IGetCustomerResponse } from "../../../services/models/getCustomer";
import { AdminRoutes } from "@/app/routes/privateRoutes/admin/types";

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
AddCustomerSchema.omit({
  password: true,
});
const EditCustomerFormSchema = AddCustomerSchema.extend({
  password: z.string().nullable().optional(),
});

type IForm = z.infer<typeof EditCustomerFormSchema>;

export const EditCustomerForm = ({ customer }: EditCustomerFormProps) => {
  const {
    states: { tabItems },
    handlers: { onCloseTab },
  } = useTabCtx();
  const form = useForm<IForm>({
    defaultValues: {
      centerName: customer?.centerName ?? "",
      userName: customer?.userName ?? "",
      displayName: customer?.displayName ?? "",
      logo: customer?.logo ?? null,
      accountType: customer?.accountType ?? AccountType.None,
      centerType: customer?.centerType ?? null,
      departmentType: customer?.departmentType
        ? customer.departmentType.map((t) => ({
            label: DepartmentTypesLabel[t],
            value: t,
          }))
        : null,
      deploymentType: customer?.deploymentType ?? null,
      purchaseStatus: customer?.purchaseStatus ?? null,
      serverType: customer?.serverType ?? null,
      serviceType: customer?.serviceType ?? null,
      sofwareStatus: customer?.softwareStatus
        ? customer.softwareStatus.map((item) => ({
            label: SoftwareStatusLabel[item.softwareStatus],
            value: item.softwareStatus,
          }))
        : [],
      posDeviceIPAddress: customer?.posDeviceIPAddress ?? null,
      province:
        customer?.iranProvinceName && customer?.iranProvinceId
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
      guideName: customer?.guideName ?? null,
      guidePhone: customer?.guidePhone ?? null,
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
      files: customer
        ? customer.files?.map((f, index) => ({
            id: index,
            file: f.filePath,
            fileName: f.fileName,
            fileExtension: f.filePath.substring(f.filePath.lastIndexOf(".")),
          }))
        : null,
      password: null,
      smsNumberNotification: customer ? customer.smsNumberNotification : null,
      dorsandeskUserName: customer ? customer.dorsandeskUserName : null,
      dorsandeskPassword: customer ? customer.dorsandeskPassword : null,
      anydeskUserName: customer ? customer.anydeskUserName : null,
      anydeskPassword: customer ? customer.anydeskPassword : null,
      ipServer: customer ? customer.ipServer : null,
      serverAdministratorUserName: customer
        ? customer.serverAdministratorUserName
        : null,
      serverAdministratorPassword: customer
        ? customer.serverAdministratorPassword
        : null,
      website: customer ? customer.website : null,
      payments: customer?.payments ?? null,
    },
    resolver: zodResolver(EditCustomerFormSchema),
  });

  const [tab, setTab] = useState(TabKind.BaseInfo);

  const resetForm = () => {
    form.reset();
    form.clearErrors();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!customer) return;

      let logoFile: string | undefined;
      let logoFileExtension: string | undefined;
      const logo = values.logo;
      if (logo && typeof logo !== "string") {
        logoFile = logo.base64;
        logoFileExtension = `.${(
          logo.path.split(".").pop() || "png"
        ).toLocaleLowerCase()}`;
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
          logo:
            logo && logoFile && logoFileExtension
              ? {
                  picture: logoFile,
                  pictureExtension: logoFileExtension,
                  type: FolderFileTypes.User,
                }
              : undefined,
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
          guideName: values.guideName ?? undefined,
          guidePhone: values.guidePhone ?? undefined,
          iranCityId: values.city?.value,
          phones: values.phones ?? undefined,
          posDeviceIPAddress: values.posDeviceIPAddress ?? undefined,
          psbCompanyName: values.psbCompanyName ?? undefined,
          purchaseDate,
          purchaseStatus: values.purchaseStatus ?? undefined,
          serverType: values.serverType ?? undefined,
          serviceType: values.serviceType ?? undefined,
          smsPassword: values.smsPassword ?? undefined,
          smsPrivateLineNumber: values.smsPrivateLineNumber ?? undefined,
          smsUserName: values.smsUserName ?? undefined,
          softwareStatusList: values.sofwareStatus.map((item) => ({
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
                  picture: f.file,
                  pictureExtension: f.fileExtension,
                  type: FolderFileTypes.User,
                  pictureType: FolderFileTypes.User,
                }))
              : undefined
            : undefined,
          password: values.password ?? undefined,
          smsNumberNotification: values.smsNumberNotification ?? undefined,
          dorsandeskUserName: values.dorsandeskUserName ?? undefined,
          dorsandeskPassword: values.dorsandeskPassword ?? undefined,
          anydeskUserName: values.anydeskUserName ?? undefined,
          anydeskPassword: values.anydeskPassword ?? undefined,
          ipServer: values.ipServer ?? undefined,
          serverAdministratorUserName:
            values.serverAdministratorUserName ?? undefined,
          serverAdministratorPassword:
            values.serverAdministratorPassword ?? undefined,
          payments: values.payments
            ? values.payments.length > 0
              ? values.payments.map((p) => ({
                  psbName: p.psbName ?? undefined,
                  description: p.description ?? undefined,
                  posDeviceIPAddress: p.posDeviceIPAddress ?? undefined,
                  terminalNumber: p.terminalNumber ?? undefined,
                  paymentMethod: p.paymentMethod,
                }))
              : undefined
            : undefined,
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
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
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

        <div className="absolute right-1/2 translate-x-1/2 bottom-0 flex items-center justify-center gap-2 sm:col-span-2">
          <SubmitButtons
            loading={isPending}
            disabled={isPending}
            cancelLabel="لغو"
            onCancel={() => onCloseTab(location.pathname)}
          />
        </div>
      </form>
    </FormProvider>
  );
};
