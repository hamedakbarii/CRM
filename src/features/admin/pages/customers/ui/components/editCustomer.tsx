import moment from "jalali-moment";
import { z } from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { editCustomer } from "../../services";
import { convertISOToDayValue } from "@/shared/lib/helper/dateTimeHelper";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TabUI } from "@/shared/ui/tabUI";

import { useCustomersCtx } from "../context/hooks";
import { BaseInfo } from "./baseInfo";
import { ProductInfo } from "./productInfo";
import { ATMInfo } from "./atmInfo";
import { SmsInfo } from "./smsInfo";

import { AddCustomerSchema } from "../../schema";
import { ITabChildren } from "@/shared/ui/tabUI";
import { AccountType } from "@/shared/constants/enums/accountType";
import { FolderFileTypes } from "@/shared/constants/enums/folderFileTypes";
import { CenterDetailsTypesLabel } from "@/shared/constants/enums/centerDetailsTypes";
import { SoftwareStatusLabel } from "@/shared/constants/enums/softwareStatus";

interface EditCustomerProps {
  onClose: () => void;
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
}

const TabKindLabel = {
  [TabKind.BaseInfo]: "اطلاعات پایه",
  [TabKind.ProductInfo]: "اطلاعات محصول",
  [TabKind.ATMInfo]: "اطلاعات درگاه پرداخت",
  [TabKind.SmsInfo]: "اطلاعات پیامک",
} as const;
type ITabKindLabel = (typeof TabKindLabel)[TabKind];
type IForm = z.infer<typeof AddCustomerSchema>;

export const EditCustomer = ({ onClose }: EditCustomerProps) => {
  const {
    states: { customer },
    handlers: { getCustomersList },
  } = useCustomersCtx();
  const form = useForm<IForm>({
    defaultValues: {
      name: customer?.name ?? "",
      userName: customer?.userName ?? "",
      picture: customer?.picture ?? null,
      logo: customer?.logo ?? null,
      accountType: customer?.accountType ?? AccountType.None,
      centerType: customer?.centerType ?? null,
      departmentType: customer?.departmentType ?? null,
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
      centerName: customer?.centerName ?? null,
      guideName: customer?.guideName ?? null,
      guidePhone: customer?.guidePhone ?? null,
      psbCompanyName: customer?.psbCompanyName ?? null,
      purchaseDate: customer?.purchaseDate
        ? convertISOToDayValue(customer.purchaseDate)
        : null,
      smsPassword: null,
      smsPrivateLineNumber: customer?.smsPrivateLineNumber ?? null,
      smsUserName: customer?.smsUserName ?? null,
      terminalNumber: customer?.terminalNumber ?? null,
      uniqId: customer?.uniqId ?? null,
      managementFollowUp: customer?.managementFollowUp ?? undefined,
      status: customer?.status ?? undefined,
      nationalId: customer?.nationalId ?? undefined,
      registrationNumber: customer?.registrationNumber ?? undefined,
      files: customer
        ? customer.files?.map((f, index) => {
            const fileNameWithExtension = f.picture.split("/").pop() ?? "";
            const fileName = fileNameWithExtension.substring(
              0,
              fileNameWithExtension.indexOf(".")
            );

            return {
              id: index,
              file: f.picture,
              fileName,
              fileExtension: f.picture.substring(f.picture.lastIndexOf(".")),
            };
          })
        : null,
      password: "",
    },
    resolver: zodResolver(AddCustomerSchema),
  });

  const [tab, setTab] = useState(TabKind.BaseInfo);

  const handleClose = () => {
    form.reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!customer) return;

      let pictureFile: string | undefined;
      let pictureFileExtension: string | undefined;
      let logoFile: string | undefined;
      let logoFileExtension: string | undefined;
      const picture = values.picture;
      const logo = values.logo;
      if (picture && typeof picture !== "string") {
        pictureFile = picture.base64;
        pictureFileExtension = `.${(
          picture.path.split(".").pop() || "png"
        ).toLocaleLowerCase()}`;
      }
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
          userId: customer.userId,
          name: values.name,
          userName: values.userName,
          accountType: values.accountType,
          picture:
            picture && pictureFile && pictureFileExtension
              ? {
                  picture: pictureFile,
                  pictureExtension: pictureFileExtension,
                  type: FolderFileTypes.User,
                }
              : undefined,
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
            ? values.centerDetailsType.map((o) => o.value)
            : undefined,
          centerName: values.centerName ?? undefined,
          centerType: values.centerType ?? undefined,
          departmentType: values.departmentType ?? undefined,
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
            id: item.value,
          })),
          terminalNumber: values.terminalNumber ?? undefined,
          uniqId: values.uniqId ?? undefined,
          password: values.password ? values.password : undefined,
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
        },
        {
          signal,
        }
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);

      getCustomersList({});
      handleClose();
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
  ];

  return (
    <DialogUI
      open
      title={`ویرایش مشتری ${customer?.name}`}
      onClose={handleClose}
      contentClassName="!pb-12 !pt-4"
      fullScreen
    >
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
              onCancel={handleClose}
            />
          </div>
        </form>
      </FormProvider>
    </DialogUI>
  );
};
