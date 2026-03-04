import moment from "jalali-moment";
import { z } from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";

import { editCustomer } from "../../services";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TabUI } from "@/shared/ui/tabUI";

import { useCustomersCtx } from "../context/hooks";
import { BaseInfo } from "./baseInfo";
import { ProductInfo } from "./productInfo";
import { CorporationInfo } from "./corporationInfo";
import { SmsInfo } from "./smsInfo";

import { AddCustomerSchema } from "../../schema";
import { ITabChildren } from "@/shared/ui/tabUI";
import { useState } from "react";
import { AccountType } from "@/shared/constants/enums/accountType";
import { CenterTypes } from "@/shared/constants/enums/centerTypes";
import { DepartmentTypes } from "@/shared/constants/enums/departmentTypes";
import { DeploymentTypes } from "@/shared/constants/enums/deploymentTypes";
import { PurchaseStatus } from "@/shared/constants/enums/purchaseStatus";
import { ServerTypes } from "@/shared/constants/enums/serverTypes";
import { ServiceTypes } from "@/shared/constants/enums/serviceTypes";
import { SoftwareStatus } from "@/shared/constants/enums/softwareStatus";
import { CenterDetailsTypesLabel } from "@/shared/constants/enums/centerDetailsTypes";
import { convertISOToDayValue } from "@/shared/lib/helper/dateTimeHelper";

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
   * اطلاعات مجموعه
   */
  CorporationInfo,
  /**
   * اطلاعات پیامک
   */
  SmsInfo,
}

const TabKindLabel = {
  [TabKind.BaseInfo]: "اطلاعات پایه",
  [TabKind.ProductInfo]: "اطلاعات محصول",
  [TabKind.CorporationInfo]: "اطلاعات مجموعه",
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
      picture: customer?.picture
        ? {
            file: customer.picture.picture,
            type: customer.picture.type,
          }
        : null,
      logo: customer?.logo
        ? {
            file: customer.logo.picture,
            type: customer.logo.type,
          }
        : null,
      accountType: customer?.accountType ?? AccountType.None,
      centerType: customer?.centerType ?? CenterTypes.Office,
      departmentType: customer?.departmentType ?? DepartmentTypes.Emergency,
      deploymentType: customer?.deploymentType ?? DeploymentTypes.InPerson,
      purchaseStatus: customer?.purchaseStatus ?? PurchaseStatus.UnPaid,
      serverType: customer?.serverType ?? ServerTypes.Cloud,
      serviceType: customer?.serviceType ?? ServiceTypes.Public,
      sofwareStatus: customer?.sofwareStatus ?? SoftwareStatus.Deployment,
      posDeviceIPAddress: customer?.posDeviceIPAddress ?? null,
      province:
        customer?.iranProvinceName && customer?.iranProvinceId
          ? { label: customer.iranProvinceName, value: customer.iranProvinceId }
          : null,
      city:
        customer?.iranCityName && customer?.iranCityId
          ? { label: customer.iranCityName, value: customer.iranCityId }
          : null,
      phones: customer?.phones ?? [],
      address: customer?.address ?? null,
      centerDetailsType: customer?.centerDetailsType
        ? customer.centerDetailsType.map((t) => ({
            label: CenterDetailsTypesLabel[t],
            value: t,
          }))
        : [],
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
      if (picture && typeof picture.file !== "string") {
        const file = picture.file;
        pictureFile = file.base64;
        pictureFileExtension = `.${(
          file.path.split(".").pop() || "png"
        ).toLocaleLowerCase()}`;
      }
      if (logo && typeof logo.file !== "string") {
        const file = logo.file;
        logoFile = file.base64;
        logoFileExtension = `.${(
          file.path.split(".").pop() || "png"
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
            picture && pictureFile && pictureFileExtension && picture.type
              ? {
                  picture: pictureFile,
                  pictureExtension: pictureFileExtension,
                  type: picture.type,
                }
              : undefined,
          logo:
            logo && logoFile && logoFileExtension && logo.type
              ? {
                  picture: logoFile,
                  pictureExtension: logoFileExtension,
                  type: logo.type,
                }
              : undefined,
          address: values.address ?? undefined,
          centerDetailsType: values.centerDetailsType
            ? values.centerDetailsType.map((o) => o.value)
            : undefined,
          centerName: values.centerName ?? undefined,
          centerType: values.centerType,
          departmentType: values.departmentType,
          deploymentType: values.deploymentType,
          guideName: values.guideName ?? undefined,
          guidePhone: values.guidePhone ?? undefined,
          iranCityId: values.city?.value,
          phones: values.phones ?? undefined,
          posDeviceIPAddress: values.posDeviceIPAddress ?? undefined,
          psbCompanyName: values.psbCompanyName ?? undefined,
          purchaseDate,
          purchaseStatus: values.purchaseStatus ?? undefined,
          serverType: values.serverType,
          serviceType: values.serviceType,
          smsPassword: values.smsPassword ?? undefined,
          smsPrivateLineNumber: values.smsPrivateLineNumber ?? undefined,
          smsUserName: values.smsUserName ?? undefined,
          sofwareStatus: values.sofwareStatus,
          terminalNumber: values.terminalNumber ?? undefined,
          uniqId: values.uniqId ?? undefined,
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
      case TabKind.CorporationInfo:
        return <CorporationInfo disabled={isPending} />;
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
      key: TabKind.CorporationInfo,
      label: TabKindLabel[TabKind.CorporationInfo],
      value: TabKind.CorporationInfo,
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
          <TabUI tabs={tabs} value={tab} onChange={(_, v) => setTab(v)} />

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
