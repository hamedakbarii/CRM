import { z } from "zod";
import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Checkbox,
  FormControlLabel,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { SendSmsSchema } from "@/shared/modules/customers/schema";
import { useSalesProspectCtx } from "../context/hooks";
import { calculateForProspect, sendSmsToProspect } from "../../services";
import { IGetSalesProspectList } from "../../services/types";
import SmsCoastModal from "./smsCoastModal";

interface SendSmsProps {
  onClose: () => void;
}

type IForm = z.infer<typeof SendSmsSchema>;

interface IProspectTableItem {
  id: number;
  name: string;
  isSelected: boolean;
  contactCount: number;
}

export const SendSms = ({ onClose }: SendSmsProps) => {
  const {
    states: { selectedSalesProspect, salesProspectList },
  } = useSalesProspectCtx();

  const [customersData, setCustomersData] = useState<IProspectTableItem[]>([]);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [sendContact, setSendContact] = useState<boolean>(false);
  const [isShowSmsCoastModal, setIsShowSmsCoastModal] =
    useState<boolean>(false);

  const formRef = useRef<HTMLFormElement>(null);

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
      sendContact: false,
    },
    resolver: zodResolver(SendSmsSchema),
  });

  const sendAll = watch("sendAll");
  const formValues = watch();

  useEffect(() => {
    const prospects: IGetSalesProspectList[] =
      salesProspectList?.data?.list ?? [];

    const selectedId = selectedSalesProspect?.id;

    const selectedProspect = selectedSalesProspect
      ? {
          id: selectedSalesProspect.id,
          name: selectedSalesProspect.targetFullName,
          contactCount: Number(selectedSalesProspect.contactCount ?? 0),
          isSelected: true,
        }
      : null;

    const formattedData: IProspectTableItem[] = prospects
      .filter((prospect: IGetSalesProspectList) => prospect.id !== selectedId)
      .map((prospect: IGetSalesProspectList) => ({
        id: prospect.id,
        name: prospect.targetFullName,
        contactCount: Number(prospect.contactCount ?? 0),
        isSelected: false,
      }));

    if (selectedProspect) formattedData.unshift(selectedProspect);

    const newSelectedRows = selectedId
      ? [selectedId]
      : formattedData.map((prospect) => prospect.id);

    setCustomersData(formattedData);
    setSelectedRows(newSelectedRows);
    setValue(
      "customers",
      formattedData
        .filter((prospect) => newSelectedRows.includes(prospect.id))
        .map((prospect) => ({
          label: prospect.name,
          value: prospect.id,
        })),
    );
  }, [salesProspectList, selectedSalesProspect, setValue]);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIds = customersData.map((c) => c.id);
      setSelectedRows(allIds);
      setValue(
        "customers",
        customersData.map((c) => ({ label: c.name, value: c.id })),
      );
    } else {
      if (selectedSalesProspect) {
        const remainingIds = [selectedSalesProspect.id];
        const remainingCustomers = [
          {
            label: selectedSalesProspect.targetFullName,
            value: selectedSalesProspect.id,
          },
        ];
        setSelectedRows(remainingIds);
        setValue("customers", remainingCustomers);
      } else {
        setSelectedRows([]);
        setValue("customers", []);
      }
    }
  };

  const handleSelectRow = (id: number, checked: boolean) => {
    if (selectedSalesProspect && id === selectedSalesProspect.id && !checked) {
      return;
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
      if (!values.customers || values.customers.length === 0) {
        return;
      }
      if (!values.message) {
        toast.error("لطفا یک متن را وارد کنید .");
        return;
      }
      const { message } = await sendSmsToProspect(
        {
          prospectIds:
            !values.sendAll && values.customers && values.customers.length > 0
              ? values.customers.map((c) => c.value)
              : undefined,
          sendAll: values.sendAll ? values.sendAll : undefined,
          sendContact: sendContact,
          message: values.message,
        },
        { signal },
      );
      return message;
    },
    (message) => {
      if (message) toast.success(message);
      handleClose();
    },
  );

  const triggerSubmit = () => {
    if (formRef.current) {
      formRef.current.dispatchEvent(
        new Event("submit", { cancelable: true, bubbles: true }),
      );
    }
  };

  const totalContacts = customersData.reduce(
    (sum, customer) => sum + (customer.contactCount || 0),
    0,
  );

  const selectedContacts = customersData.reduce((sum, customer) => {
    if (selectedRows.includes(customer.id)) {
      return sum + (customer.contactCount || 0);
    }
    return sum;
  }, 0);

  return (
    <>
      <DialogUI
        open
        title="ارسال پیامک"
        onClose={handleClose}
        maxWidth="md"
        fullWidth
        showFullScreen={false}
      >
        <form ref={formRef} onSubmit={handleSubmit(onSubmit)}>
          <div className="w-full flex items-start justify-center gap-4">
            {/* Right */}
            <div className="w-full">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-sm">
                  انتخاب سرنخ
                  {selectedSalesProspect &&
                    ` (${selectedSalesProspect.targetFullName})`}
                </p>

                <div>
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
              </div>

              <TableContainer component={Paper} sx={{ maxHeight: 302 }}>
                <Table
                  size="small"
                  stickyHeader
                  sx={{
                    "& .MuiTableRow-root": {
                      height: "28px !important",
                    },

                    "& .MuiTableCell-root": {
                      padding: "0px 2px !important",
                      height: "18px !important",
                      lineHeight: "18px",
                      fontSize: "11px",
                      whiteSpace: "nowrap",
                    },

                    "& .MuiCheckbox-root": {
                      padding: "0px",
                      transform: "scale(0.7)",
                    },
                  }}
                >
                  <TableHead>
                    <TableRow sx={{ height: "32px" }}>
                      <TableCell
                        align="center"
                        sx={{
                          padding: "0 4px",
                          height: "24px",
                        }}
                      >
                        انتخاب
                      </TableCell>
                      <TableCell
                        align="center"
                        sx={{
                          padding: "0 4px",
                          height: "24px",
                        }}
                      >
                        نام نمایشی
                      </TableCell>
                      <TableCell
                        align="center"
                        sx={{
                          padding: "0 4px",
                          height: "24px",
                        }}
                      >
                        تعداد مخاطب
                      </TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {customersData.length > 0 ? (
                      customersData.map((row) => (
                        <TableRow
                          key={row.id}
                          sx={{
                            height: "32px",
                            "&:nth-of-type(odd)": {
                              backgroundColor: "#f5f5f5",
                            },
                          }}
                        >
                          <TableCell align="center" sx={{ padding: "2px 4px" }}>
                            <Checkbox
                              size="small"
                              checked={selectedRows.includes(row.id)}
                              disabled={
                                isPending ||
                                sendAll ||
                                (selectedSalesProspect &&
                                  row.id === selectedSalesProspect.id &&
                                  !row.isSelected) ||
                                false
                              }
                              onChange={(_, checked) =>
                                handleSelectRow(row.id, checked)
                              }
                              sx={{
                                padding: 0,
                                transform: "scale(0.8)",
                              }}
                            />
                          </TableCell>
                          <TableCell align="center" sx={{ padding: "2px 4px" }}>
                            {row.name}
                          </TableCell>
                          <TableCell align="center" sx={{ padding: "2px 4px" }}>
                            <span>{toPersianDigits(row.contactCount)}</span>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow sx={{ height: "32px" }}>
                        <TableCell
                          colSpan={3}
                          align="center"
                          sx={{ padding: "2px 4px" }}
                        >
                          موردی جهت نمایش وجود ندارد
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              <div className="flex justify-between items-center mt-2">
                <div className="flex flex-col gap-2">
                  <div>
                    <p className="text-xs text-gray-500">
                      {toPersianDigits(selectedRows.length)} از{" "}
                      {toPersianDigits(customersData.length)} سرنخ انتخاب شده
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">
                      {toPersianDigits(selectedContacts)} از{" "}
                      {toPersianDigits(totalContacts)} مخاطب انتخاب شده
                    </p>
                  </div>
                </div>

                <div className="text-xs">
                  <FormControlLabel
                    sx={{
                      "& .MuiFormControlLabel-label": {
                        fontSize: "0.75rem",
                      },
                    }}
                    disabled={isPending}
                    label="ارسال به لیست مخاطبین سرنخ"
                    control={
                      <Checkbox
                        size="small"
                        checked={sendContact}
                        onChange={(_, checked) => setSendContact(checked)}
                      />
                    }
                  />
                </div>
              </div>
            </div>

            {/* Left */}
            <div className="w-full flex flex-col gap-2 mt-2">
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
                        disabled={isPending}
                      />
                      <TooltipUI title="تعداد صفحه / تعداد کاراکتر">
                        <p className="absolute -bottom-2 left-0 border border-gray-200 bg-white rounded-sm shadow-sm text-sm py-[2px] px-1">
                          {`${toPersianDigits(totalPages)} / ${toPersianDigits(
                            totalCharacters,
                          )}`}
                        </p>
                      </TooltipUI>
                    </Stack>
                  );
                }}
              />
            </div>
          </div>

          <div
            className="sticky bottom-0 bg-white flex items-center justify-center gap-2 py-2 mt-3"
            onClick={(e) => {
              e.preventDefault();
              setIsShowSmsCoastModal(true);
            }}
          >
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

      {isShowSmsCoastModal && (
        <SmsCoastModal
          isShowSmsCoastModal={isShowSmsCoastModal}
          setIsShowSmsCoastModal={setIsShowSmsCoastModal}
          onFinalSubmit={triggerSubmit}
          formData={formValues}
          sendContact={sendContact}
          calculateSms={calculateForProspect}
        />
      )}
    </>
  );
};

export default SendSms;
