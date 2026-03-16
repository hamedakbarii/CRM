import moment from "jalali-moment";
import { z } from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { createCustomer } from "../../../services";

import toast from "@/shared/ui/toast";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TabUI } from "@/shared/ui/tabUI";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";

import { BaseInfo } from "../../shared/ui/baseInfo";
import { ProductInfo } from "../../shared/ui/productInfo";
import { ATMInfo } from "../../shared/ui/atmInfo";
import { SmsInfo } from "../../shared/ui/smsInfo";
import { UserInfo } from "../../shared/ui/userInfo";

import { AddCustomerSchema } from "../../shared/schema";
import { ITabChildren } from "@/shared/ui/tabUI";
import { FolderFileTypes } from "@/shared/constants/enums/folderFileTypes";
import { AccountType } from "@/shared/constants/enums/accountType";

let init = true;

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
type IForm = z.infer<typeof AddCustomerSchema>;

export const CreateCustomerForm = () => {
  const {
    states: { tabItems },
    handlers: { onCloseTab },
  } = useTabCtx();
  const form = useForm<IForm>({
    defaultValues: {
      centerName: "",
      userName: "",
      password: "",
      displayName: "",
      accountType: AccountType.None,
      logo: null,
      centerType: null,
      departmentType: null,
      deploymentType: null,
      purchaseStatus: null,
      serverType: null,
      serviceType: null,
      sofwareStatus: [],
      posDeviceIPAddress: null,
      province: null,
      city: null,
      phones: null,
      address: null,
      centerDetailsType: null,
      guideName: null,
      guidePhone: null,
      psbCompanyName: null,
      purchaseDate: null,
      smsPassword: null,
      smsPrivateLineNumber: null,
      smsUserName: null,
      terminalNumber: null,
      uniqId: null,
      managementFollowUp: false,
      status: true,
      nationalId: null,
      registrationNumber: null,
      files: null,
      smsNumberNotification: null,
      dorsandeskUserName: null,
      dorsandeskPassword: null,
      anydeskUserName: null,
      anydeskPassword: null,
      ipServer: null,
      serverAdministratorUserName: null,
      serverAdministratorPassword: null,
      website: null,
      payments: null,
    },
    resolver: zodResolver(AddCustomerSchema),
  });

  const [tab, setTab] = useState(TabKind.BaseInfo);

  const resetForm = () => {
    form.reset();
    form.clearErrors();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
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

      const { message } = await createCustomer(
        {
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
          softwareStatus: values.sofwareStatus.map((item) => ({
            softwareStatus: item.value,
          })),
          terminalNumber: values.terminalNumber ?? undefined,
          uniqId: values.uniqId ?? undefined,
          managementFollowUp: values.managementFollowUp,
          status: values.status,
          nationalId: values.nationalId ?? undefined,
          registrationNumber: values.registrationNumber ?? undefined,
          files: values.files
            ? values.files.map((f) => ({
                picture: f.file,
                pictureExtension: f.fileExtension,
                type: FolderFileTypes.User,
                pictureType: FolderFileTypes.User,
              }))
            : undefined,
          password: values.password,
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
          website: values.website ?? undefined,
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

      const path = `${location.pathname}${location.search}`;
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
    if (init) {
      resetForm();
      init = false;
    }
    const path = `${location.pathname}${location.search}`;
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
            onCancel={() =>
              onCloseTab(`${location.pathname}${location.search}`)
            }
          />
        </div>
      </form>
    </FormProvider>
  );
};
