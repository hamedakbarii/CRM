import { z } from "zod";
import { useMemo, useState, useEffect } from "react";
import { useForm, useController } from "react-hook-form";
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
  displayName: string;
  centerName: string;
  phone: string;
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

    if (data ) {
      const formattedData = data.map((item) => ({
        id: item.id,
        name: item.name,
        displayName: item.displayName,
        centerName: item.centerName,
        phone: item.phone || "-",
        isSelected: selectedRows.includes(item.id),
      }));
      setCustomersData(formattedData);
     
    }
  };

  // بارگذاری اولیه
  useEffect(() => {
    loadCustomers(currentPage);
  }, [currentPage, pageSize]);

  // انتخاب/عدم انتخاب همه ردیف‌ها
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIds = customersData.map((c) => c.id);
      setSelectedRows(allIds);
      setValue(
        "customers",
        customersData.map((c) => ({ label: c.displayName, value: c.id }))
      );
    } else {
      setSelectedRows([]);
      setValue("customers", []);
    }
  };

  // انتخاب/عدم انتخاب یک ردیف
  const handleSelectRow = (id: number, checked: boolean) => {
    let newSelectedRows: number[];
    let newCustomers: { label: string; value: number }[];

    if (checked) {
      newSelectedRows = [...selectedRows, id];
      const selectedCustomer = customersData.find((c) => c.id === id);
      newCustomers = [
        ...(watch("customers") || []),
        { label: selectedCustomer?.displayName || "", value: id },
      ];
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
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      const { message } = await sendSmsToCustomers(
        {
          customerIds:
            !values.sendAll && values.customers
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
            disabled={isPending || sendAll}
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
      contentClassName="!pb-5 !pt-3 "
      maxWidth="md"
      fullWidth
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="grid grid-cols-5 gap-4">         
          <div className=" col-span-2">
           

            <div className=" rounded-lg overflow-hidden h-full flex flex-col translate-y-7.5"> 
               <div className="flex items-center justify-between">
              <p className="font-semibold text-sm">انتخاب مشتریان</p>
              {!sendAll && (
               <FormControlLabel
                  sx={{
                    '& .MuiFormControlLabel-label': {
                      fontSize: "0.75rem", // یا هر سایز دلخواه دیگر
                    }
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
                      onChange={(_, checked) => handleSelectAll(checked)}
                    />
                  }
                />
              )}
            </div>
              <div>
                 <MuiTable
                loading={isLoading}
                rowKey="id"
                columns={columns}
                data={customersData}
              />
              </div>
             
              <div>
                 <p className="text-xs text-gray-500">
                  {toPersianDigits(selectedRows.length)} مشتری انتخاب شده است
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

        {/* گزینه ارسال برای همه */}
        {/* <div className="!space-y-1 mt-5">
          <FormField
            control={control}
            name="sendAll"
            errors={errors}
            renderField={(field) => (
              <FormControlLabel
                disabled={isPending}
                label="ارسال برای همه مشتریان (بدون در نظر گرفتن انتخاب‌ها)"
                control={
                  <Checkbox
                    {...field}
                    size="small"
                    checked={field.value}
                    onChange={(_, c) => {
                      field.onChange(c);
                      if (c) {
                        setSelectedRows([]);
                        setValue("customers", []);
                      }
                    }}
                  />
                }
              />
            )}
          />
        </div> */}

        {/* دکمه‌های اقدام */}
        <div className="sticky bottom-0 bg-white flex items-center justify-center gap-2 py-2 mt-3">
          <SubmitButtons
            loading={isPending}
            disabled={isPending}
            submitLabel="ارسال پیامک"
            cancelLabel="لغو"
            onCancel={handleClose}
          />
        </div>
      </form>
    </DialogUI>
  );
};