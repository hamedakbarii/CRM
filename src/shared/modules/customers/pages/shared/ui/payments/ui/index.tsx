import { useState } from "react";
import { z } from "zod";
import { useFormContext } from "react-hook-form";

import { cn } from "@/shared/lib";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { FormField } from "@/shared/ui/formField";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import MuiTable from "@/shared/ui/table/muiTable";

import { AddCustomerSchema } from "../../../schema";
import {
  PaymentMethods,
  PaymentMethodsLabel,
} from "@/shared/constants/enums/paymentMethods";
import { ICONS } from "@/shared/constants/icons";
import { IColumn } from "@/shared/ui/table/muiTable";
import { AddPayment } from "./addPayment";

interface PaymentsProps {
  disabled?: boolean;
}

type IForm = z.infer<typeof AddCustomerSchema>;
interface IPaymentItem {
  paymentMethod: PaymentMethods;
  psbName?: string | null;
  posDeviceIPAddress?: string | null;
  terminalNumber?: string | null;
  description?: string | null;
}

export const Payments = ({ disabled }: PaymentsProps) => {
  const {
    control,
    formState: { errors },
    getValues,
    setValue,
  } = useFormContext<IForm>();
  const confirm = useConfirm();

  const [selectedPayment, setSelectedPayment] = useState<IPaymentItem | null>(
    null,
  );
  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });

  const onAdd = (item: IPaymentItem) => {
    const stalelist = getValues("payments");
    const exist = stalelist?.some(
      (p) => p.paymentMethod === item.paymentMethod,
    );
    if (exist) return;

    const newList = [...(stalelist ?? []), item];
    setValue("payments", newList);
    setSelectedPayment(null);
  };

  const onDelete = () => {
    if (!selectedPayment) return;

    confirm({
      description: "آیا از حذف این روش پرداخت مطمئنید؟",
    }).then(() => {
      const payments = getValues("payments");
      if (!payments) return setValue("payments", null);

      const newArray = payments.filter(
        (p) => p.paymentMethod !== selectedPayment.paymentMethod,
      );

      setValue("payments", newArray);

      setSelectedPayment(null);
    });
  };

  const actionButtons = [
    {
      label: "افزودن",
      icon: (
        <ICONS.Add className={cn("size-5", !disabled && "text-green-600")} />
      ),
      onClick: () => {
        setActions((prev) => ({ ...prev, add: true }));
      },
      disabled,
    },
    // {
    //   label: "ویرایش",
    //   icon: (
    //     <ICONS.Edit
    //       className={cn(
    //         "size-5",
    //         selectedPayment && !disabled && "text-sky-600"
    //       )}
    //     />
    //   ),
    //   onClick: () => {
    //     if (!selectedPayment) return;

    //     setActions((prev) => ({ ...prev, edit: true }));
    //   },
    //   disabled: !selectedPayment || disabled,
    // },
    {
      label: "حذف",
      icon: (
        <ICONS.Remove
          className={cn(
            "size-5",
            selectedPayment && !disabled && "text-rose-600 ",
          )}
        />
      ),
      onClick: onDelete,
      disabled: !selectedPayment || disabled,
    },
  ];

  const columns: IColumn<IPaymentItem>[] = [
    {
      title: "درگاه پرداخت",
      key: "paymentMethod",
      dataIndex: "paymentMethod",
      render: (v: PaymentMethods) => PaymentMethodsLabel[v],
    },
    {
      title: "نام PSB",
      key: "psbName",
      dataIndex: "psbName",
      render: (v) => v ?? "-",
    },
    {
      title: "آدرس ip دستگاه پوز",
      key: "posDeviceIPAddress",
      dataIndex: "posDeviceIPAddress",
      render: (v) => v ?? "-",
    },
    {
      title: "شماره ترمینال",
      key: "terminalNumber",
      dataIndex: "terminalNumber",
      render: (v) => v ?? "-",
    },
    {
      title: "توضیجات",
      key: "description",
      dataIndex: "description",
      render: (v) => v ?? "-",
    },
  ];

  return (
    <>
      <FormField
        control={control}
        errors={errors}
        name="payments"
        renderField={(field) => (
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {actionButtons.map((a) => (
                <TooltipUI key={a.label} title={a.label} placement="bottom">
                  <ButtonUI
                    disabled={a.disabled}
                    onClick={a.onClick}
                    className="!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm"
                  >
                    {a.icon}
                  </ButtonUI>
                </TooltipUI>
              ))}
            </div>

            {/* <div className="max-h-[200px] overflow-hidden"> */}
              <MuiTable
                rowKey="paymentMethod"
                columns={columns}
                data={field.value ?? []}
                selectedRow={selectedPayment}
                onClick={setSelectedPayment}
              />
            {/* </div> */}
          </div>
        )}
      />

      {actions.add && (
        <AddPayment
          onSubmit={onAdd}
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              add: false,
            }));
            setSelectedPayment(null);
          }}
        />
      )}
    </>
  );
};
