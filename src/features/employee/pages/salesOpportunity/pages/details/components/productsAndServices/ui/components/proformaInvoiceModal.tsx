import { DialogUI } from "@/shared/ui/dialogUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { createProformaFactor } from "../../services";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
// import { useEffect } from "react";

export default function ProformaInvoiceModal({ products, onClose }) {
  const createProformaFactorHandler = async () => {
    const payload: any = {
      customerUserId: 0,
      description: "string",
      settlementType: 0,
      paymentMethod: 0,
      proformaFactorDetails: [
        {
          id: 0,
          unitPrice: 0,
          count: 0,
          valueAddedPrecent: 0,
          discount: 0,
          description: "string",
        },
      ],
    };
    const response = await createProformaFactor(payload);
    console.log("--x--response", response);
  };

  const { handleSubmit } = useForm();

  const onsubmit = async () => {
    await createProformaFactorHandler();
  };

  useEffect(() => {
    console.log("--products:", products);
  }, [products]);

  return (
    <DialogUI open title="" onClose={onClose}>
      <form onSubmit={handleSubmit(onsubmit)}>
        <div></div>

        <SubmitButtons onCancel={onClose} />
      </form>
    </DialogUI>
  );
}
