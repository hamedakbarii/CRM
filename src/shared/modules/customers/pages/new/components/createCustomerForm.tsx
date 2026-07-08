import moment from "jalali-moment";
import { z } from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { createCustomer } from "../../../services";

import toast from "@/shared/ui/toast";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TabUI } from "@/shared/ui/tab";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";

import { BaseInfo } from "../../shared/ui/baseInfo";
import { ProductInfo } from "../../shared/ui/productInfo";
import { ATMInfo } from "../../shared/ui/atmInfo";
// import { SmsInfo } from "../../shared/ui/smsInfo";
import { UserInfo } from "../../shared/ui/userInfo";

import { AddCustomerSchema } from "../../shared/schema";
import { ITabChildren } from "@/shared/ui/tab";
import { FolderFileTypes } from "@/shared/constants/enums/folderFileTypes";
import { AccountType } from "@/shared/constants/enums/accountType";
import { SmsInfo } from "../../shared/ui/smsInfo";
// import { ISoftwareStatusLabel, SoftwareStatus, SoftwareStatusLabel } from "@/shared/constants/enums/softwareStatus";
import { utils } from "@hassanmojab/react-modern-calendar-datepicker";
import {
  ISoftwareStatusLabel,
  SoftwareStatus,
  SoftwareStatusLabel,
} from "@/shared/constants/enums/softwareStatus";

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

const softwareStatusOptions = Object.entries(SoftwareStatus)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: SoftwareStatusLabel[v as SoftwareStatus],
    value: v as SoftwareStatus,
  }));

const today = utils("fa").getToday();

type LogoObject = {
  file: string;
  fileName: string;
  fileExtension: string;
};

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
      accountType: AccountType.Real,
      logo: null,
      centerType: null,
      departmentType: null,
      deploymentType: null,
      serverType: null,
      serviceType: null,
      softwareStatus: [softwareStatusOptions[0]],
      posDeviceIPAddress: null,
      province: null,
      city: null,
      phones: null,
      address: null,
      centerDetailsType: null,
      psbCompanyName: null,
      purchaseDate: today,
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
      website: null,
      payments: null,
      parsizLicenseId: null,
      parsiztebId: null,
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
      let logoObject: LogoObject | null = null;

      if (values.logo) {
        let logoFile = "";
        let logoFileName = "";
        let logoFileExtension = "";

        if (typeof values.logo === "object") {
          logoFile =
            (values.logo as any).file || (values.logo as any).base64 || "";
          logoFileName =
            (values.logo as any).fileName ||
            (values.logo as any).name ||
            "logo";
          logoFileExtension =
            (values.logo as any).fileExtension ||
            (values.logo as any).name?.split(".").pop() ||
            "png";
        } else if (typeof values.logo === "string") {
          const parts = values.logo.split("/");
          const fileNameWithExt = parts[parts.length - 1];
          const nameParts = fileNameWithExt.split(".");

          logoFile = values.logo;
          logoFileName = nameParts[0] || "logo";
          logoFileExtension =
            nameParts.length > 1
              ? `.${nameParts.pop()?.toLowerCase()}`
              : ".png";
        }

        logoObject = {
          file: logoFile,
          fileName: logoFileName,
          fileExtension: logoFileExtension,
        };
      }

      const date = values.purchaseDate;
      const purchaseDate = date
        ? moment(
            `${date.year}/${date.month}/${date.day}`,
            "jYYYY/jMM/jDD",
          ).toISOString()
        : undefined;

      const { message } = await createCustomer(
        {
          centerName: values.centerName,
          userName: values.userName,
          accountType: values.accountType,
          logo: logoObject as any,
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
          softwareStatus: values.softwareStatus.map((item) => ({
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

          parsizLicenseId: values.parsizLicenseId
            ? Number(values.parsizLicenseId)
            : 0,
          parsiztebId: values.parsiztebId ?? "",
        },
        {
          signal,
        },
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);

      const path = `${location.pathname}${location.search}`;
      onCloseTab(path);
      resetForm();
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_FORM", error),
  );

  const onerror = (err: any) => {
    console.log("err ==>", err);
  };

  const [isSyncing, setIsSyncing] = useState(true);

  const centerNameValue = form.watch("centerName");
  const displayNameValue = form.watch("displayName");

  useEffect(() => {
    if (isSyncing && centerNameValue) {
      form.setValue("displayName", centerNameValue);
    }
  }, [centerNameValue, form, isSyncing]);

  useEffect(() => {
    if (
      displayNameValue &&
      centerNameValue &&
      displayNameValue !== centerNameValue
    ) {
      setIsSyncing(false);
    } else if (displayNameValue === centerNameValue) {
      setIsSyncing(true);
    }
  }, [displayNameValue, centerNameValue]);

  const isFirstRun = useRef(true);
  const formValues = form.watch("softwareStatus");

  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }

    if (!formValues || formValues.length === 0) return;

    const maxStatusValue = Math.max(...formValues.map((item) => item.value));

    const hasChanged = formValues.some((item, index) => item.value !== index);
    if (!hasChanged) return;

    const newStatusList: {
      label: ISoftwareStatusLabel;
      value: SoftwareStatus;
    }[] = [];

    for (let i = 0; i <= maxStatusValue; i++) {
      if (SoftwareStatusLabel[i as SoftwareStatus]) {
        newStatusList.push({
          label: SoftwareStatusLabel[
            i as SoftwareStatus
          ] as ISoftwareStatusLabel,
          value: i as SoftwareStatus,
        });
      }
    }

    form.setValue("softwareStatus", newStatusList, { shouldValidate: false });
  }, [formValues, form]);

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
    // {
    //   key: TabKind.ProductInfo,
    //   label: TabKindLabel[TabKind.ProductInfo],
    //   value: TabKind.ProductInfo,
    //   disabled: isPending,
    // },
    // {
    //   key: TabKind.ATMInfo,
    //   label: TabKindLabel[TabKind.ATMInfo],
    //   value: TabKind.ATMInfo,
    //   disabled: isPending,
    // },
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
      <form
        onSubmit={form.handleSubmit(onSubmit, onerror)}
        className="space-y-3 pb-10"
      >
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

        <div className="fixed bottom-0 right-1/2 translate-x-1/2 z-10 flex items-center justify-center gap-2 sm:col-span-2">
          <SubmitButtons
            loading={isPending}
            disabled={isPending}
            isShowCancelBtn={false}
          />
        </div>
      </form>
    </FormProvider>
  );
};
