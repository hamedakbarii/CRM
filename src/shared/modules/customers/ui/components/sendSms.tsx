import { z } from "zod";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Checkbox, FormControlLabel, Stack } from "@mui/material";

import { getCustomersSelectListNotPagination } from "@/shared/services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { sendSmsToCustomers } from "../../services";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";

import { TooltipUI } from "@/shared/ui/tooltipUI";
import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import MuiTable from "@/shared/ui/table/muiTable";

import { useCustomersCtx } from "../context/hooks";

import { SendSmsSchema } from "../../schema";
import { IColumn } from "@/shared/ui/table/muiTable";

interface SendSmsProps {
  onClose: () => void;
}

type IForm = z.infer<typeof SendSmsSchema>;

interface ICustomerTableItem {
  id: number;
  name: string;
  isSelected: boolean;
}

export const SendSms = ({ onClose }: SendSmsProps) => {
  const {
    states: {
      name,
      accountType,
      centerType,
      iranCity,
      guideName,
      softwareStatus,
      serviceType,
      serverType,
      uniqueId,
      status,
      managementFollowUp,
      centerDetailsTypes,
      departmentTypes,
      pageSize,
      isLoading,
      selectedCustomer,
    },
  } = useCustomersCtx();

  const [customersData, setCustomersData] = useState<ICustomerTableItem[]>([]);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [currentPage] = useState(1);

  const {
    formState: { errors },
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
  } = useForm<IForm>({
    defaultValues: {
      customers: [],
      message: "",
      sendAll: false,
    },
    resolver: zodResolver(SendSmsSchema),
  });

  const sendAll = watch("sendAll");

  // بارگذاری مشتری‌ها با فیلترهای جاری
  const loadCustomers = async (page: number) => {
    const { data } = await getCustomersSelectListNotPagination(
      {
        Q: name ? name : undefined,
        AccountType: accountType !== null ? accountType : undefined,
        CenterType: centerType !== null ? centerType : undefined,
        IranCityId: iranCity ? iranCity.value : undefined,
        GuideName: guideName ? guideName : undefined,
        SoftwareStatus: softwareStatus !== null ? softwareStatus : undefined,
        ServiceType: serviceType !== null ? serviceType : undefined,
        ServerType: serverType !== null ? serverType : undefined,
        CenterUniqId: uniqueId ? uniqueId : undefined,
        Status: status !== null ? Boolean(status) : undefined,
        ManagementFollowUp:
          managementFollowUp !== null ? Boolean(managementFollowUp) : undefined,
        CenterDetailsType:
          centerDetailsTypes.length > 0
            ? centerDetailsTypes.map((o) => o.value)
            : undefined,
        DepartmentType:
          departmentTypes.length > 0
            ? departmentTypes.map((o) => o.value)
            : undefined,
        PageNumber: page,
        PageSize: pageSize,
      },
      {}
    );

    if (data && data.length > 0) {
      let formattedData: ICustomerTableItem[] = [];
      let newSelectedRows: number[] = [];

      if (!selectedCustomer) {
        // اگر مشتری انتخاب نشده → همه انتخاب شوند
        formattedData = data.map((item) => ({
          id: item.id,
          name: item.name,
          isSelected: true,
        }));
        newSelectedRows = data.map((item) => item.id);
      } else {
        // اگر مشتری انتخاب شده → فقط او انتخاب شود و اول لیست
        const selectedCustomerOption = {
          id: selectedCustomer.customerId,
          name: selectedCustomer.userName,
          isSelected: true,
        };

        formattedData = [
          selectedCustomerOption,
          ...data
            .filter((item) => item.id !== selectedCustomer.customerId)
            .map((item) => ({
              id: item.id,
              name: item.name,
              isSelected: false,
            })),
        ];
        newSelectedRows = [selectedCustomer.customerId];
      }

      setCustomersData(formattedData);
      setSelectedRows(newSelectedRows);

      // همگام‌سازی form
      const formCustomers = newSelectedRows
        .map((id) => {
          const customer = formattedData.find((c) => c.id === id);
          return customer ? { label: customer.name, value: id } : null;
        })
        .filter(Boolean) as { label: string; value: number }[];

      setValue("customers", formCustomers);
    }
  };

  // بارگذاری اولیه
  useEffect(() => {
    loadCustomers(currentPage);
  }, [currentPage, pageSize, selectedCustomer]);

  // انتخاب/عدم انتخاب همه ردیف‌ها
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      // همه را انتخاب کن
      const allIds = customersData.map((c) => c.id);
      setSelectedRows(allIds);
      setValue(
        "customers",
        customersData.map((c) => ({ label: c.name, value: c.id }))
      );
    } else {
      // فقط selectedCustomer را نگه دار (اگر وجود دارد)
      if (selectedCustomer) {
        const remainingIds = [selectedCustomer.customerId];
        const remainingCustomers = [
          {
            label: selectedCustomer.userName,
            value: selectedCustomer.customerId,
          },
        ];
        setSelectedRows(remainingIds);
        setValue("customers", remainingCustomers);
      } else {
        // اگر selectedCustomer نیست → هیچ‌کدام
        setSelectedRows([]);
        setValue("customers", []);
      }
    }
  };

  // انتخاب/عدم انتخاب یک ردیف
  const handleSelectRow = (id: number, checked: boolean) => {
    // selectedCustomer را فقط در صورت وجود و checked=true تغییر نده
    if (selectedCustomer && id === selectedCustomer.customerId && !checked) {
      return; // نمی‌تونه unselect بشه
    }

    let newSelectedRows: number[];
    let newCustomers: { label: string; value: number }[];

    if (checked) {
      if (!selectedRows.includes(id)) {
        newSelectedRows = [...selectedRows, id];
        const customerData = customersData.find((c) => c.id === id);
        newCustomers = [
          ...(watch("customers") || []),
          { label: customerData?.name || "", value: id },
        ];
      } else {
        return;
      }
    } else {
      newSelectedRows = selectedRows.filter((rowId) => rowId !== id);
      newCustomers = (watch("customers") || []).filter((c) => c.value !== id);
    }

    setSelectedRows(newSelectedRows);
    setValue("customers", newCustomers);
  };

  const handleClose = () => {
    reset();
    setSelectedRows([]);
    setCustomersData([]);
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!values.customers) {
        toast.error("باید حد اقل یک مشتری انتخاب کنید .")
        return;
      }
      if (!values.message) {
        toast.error("لطفا یک متن را وارد کنید .")
        return;
      }
      const { message } = await sendSmsToCustomers(
        {
          customerIds:
            !values.sendAll && values.customers && values.customers.length > 0
              ? values.customers.map((c) => c.value)
              : undefined,
          sendAll: values.sendAll ? values.sendAll : undefined,
          message: values.message,
        },
        { signal }
      );
      return message;
    },
    (message) => {
      if (message) toast.success(message);
      handleClose();
    }
  );

  // ستون‌های جدول
  const columns: IColumn<ICustomerTableItem>[] = [
    {
      key: "selection",
      title: "انتخاب",
      width: 15,
      render: (_, row) => (
        <div className="flex justify-center">
          <Checkbox
            size="small"
            checked={selectedRows.includes(row.id)}
            disabled={
              isPending ||
              sendAll ||
              (selectedCustomer &&
                row.id === selectedCustomer.customerId &&
                !row.isSelected) ||
              undefined
            }
            onChange={(_, checked) => handleSelectRow(row.id, checked)}
          />
        </div>
      ),
    },
    {
      key: "name",
      dataIndex: "name",
      title: "نام نمایشی",
      width: 200,
    },
  ];

  return (
    <DialogUI
      open
      title="ارسال پیامک"
      onClose={handleClose}
      contentClassName="!pb-5 !pt-3"
      maxWidth="md"
      fullWidth
      showFullScreen={false}
      PaperProps={{
        sx: {
          overflow: "scroll",
          marginRight: { xs: 0, sm: "70px" },
          width: { xs: "80%", sm: "100%" },
          maxWidth: { xs: "80%", sm: "md" },
          transform: { xs: "translateX(10%)", lg: "translateX(0%)" },
        },
      }}
    >
      <form onSubmit={() => { handleSubmit(onSubmit) }} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="col-span-2">
            <div className="rounded-lg overflow-hidden h-full flex flex-col translate-y-7.5">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-sm">
                  انتخاب مشتریان{" "}
                  {selectedCustomer && `(${selectedCustomer.userName})`}
                </p>
                {!sendAll && customersData.length > 0 && (
                  <FormControlLabel
                    sx={{
                      "& .MuiFormControlLabel-label": {
                        fontSize: "0.75rem",
                      },
                    }}
                    disabled={isPending}
                    label="انتخاب همه"
                    control={
                      <Checkbox
                        size="small"
                        checked={
                          selectedRows.length === customersData.length &&
                          customersData.length > 0
                        }
                        indeterminate={
                          selectedRows.length > 0 &&
                          selectedRows.length < customersData.length
                        }
                        onChange={(_, checked) => handleSelectAll(checked)}
                      />
                    }
                  />
                )}
              </div>
              <div className="flex-1 min-h-[200px]">
                <MuiTable
                  loading={isLoading}
                  rowKey="id"
                  columns={columns}
                  data={customersData}
                />
              </div>
              <div>
                <p className="text-xs text-gray-500">
                  {toPersianDigits(selectedRows.length)} از{" "}
                  {toPersianDigits(customersData.length)} مشتری انتخاب شده
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2 col-span-3 pt-10">
            <p className="font-semibold text-sm">متن پیامک</p>
            <FormField
              control={control}
              name="message"
              errors={errors}
              renderField={(field) => {
                const text = field.value;
                const totalPages = Math.ceil((text?.length || 0) / 72);
                const totalCharacters = text?.length || 0;
                return (
                  <Stack className="relative w-full h-full">
                    <TextFieldUI
                      {...field}
                      label=""
                      placeholder="متن پیامک خود را وارد کنید..."
                      multiline
                      minRows={12}
                      className="h-[50%]"
                      disabled={isPending}
                    />
                    <TooltipUI title="تعداد صفحه / تعداد کاراکتر">
                      <p className="absolute -bottom-2 left-0 border border-gray-200 bg-white rounded-sm shadow-sm text-sm py-[2px] px-1">
                        {`${toPersianDigits(totalPages)} / ${toPersianDigits(
                          totalCharacters
                        )}`}
                      </p>
                    </TooltipUI>
                  </Stack>
                );
              }}
            />
          </div>
        </div>

        <div className="sticky bottom-0 bg-white flex items-center justify-center gap-2 py-2 mt-3">
          <SubmitButtons
            loading={isPending}
            disabled={
              isPending
            }
            submitLabel="ارسال پیامک"
            cancelLabel="لغو"
            onCancel={handleClose}
          />
        </div>
      </form>
    </DialogUI>
  );
};
