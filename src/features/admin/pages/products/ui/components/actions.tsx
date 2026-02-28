import { useState } from "react";
import toast from "@/shared/ui/toast";

import { deleteProduct } from "../../services";
import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useConfirm } from "@/app/providers/confirm/useConfirm";

import { useProductsCtx } from "../context/hooks";
import { AddProduct } from "./addProduct";
import { EditProduct } from "./editProduct";

import { ICONS } from "@/shared/constants/icons";

export const Actions = () => {
  const {
    states: { isLoading, selectedProduct, product },
    actions: { setSelectedProduct, setProduct },
    handlers: { getProductsList, getProductById },
  } = useProductsCtx();

  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });
  const confirm = useConfirm();

  const handleRemove = async () => {
    if (!selectedProduct) return;

    await confirm({
      description: "آیا از حذف این محصول مطمئنید؟",
    }).then(async () => {
      const res = await deleteProduct(selectedProduct.id);
      if (!res) return;

      const { message } = res;
      toast.success(message);
      getProductsList({});
      setSelectedProduct(null);
    });
  };

  const actionButtons = [
    {
      label: "افزودن",
      icon: (
        <ICONS.Add className={cn("size-5", !isLoading && "text-green-600")} />
      ),
      onClick: () => setActions((prev) => ({ ...prev, add: true })),
      disabled: isLoading,
    },
    {
      label: "ویرایش",
      icon: (
        <ICONS.Edit
          className={cn(
            "size-5",
            selectedProduct && !isLoading && "text-sky-600"
          )}
        />
      ),
      onClick: () => {
        if (!selectedProduct) return;

        setActions((prev) => ({ ...prev, edit: true }));
        getProductById(selectedProduct.id);
      },
      disabled: !selectedProduct || isLoading,
    },
    {
      label: "حذف",
      icon: (
        <ICONS.Remove
          className={cn(
            "size-5",
            selectedProduct && !isLoading && "text-rose-600 "
          )}
        />
      ),
      onClick: handleRemove,
      disabled: !selectedProduct || isLoading,
    },
    {
      label: "بازنشانی",
      icon: (
        <ICONS.Refresh
          className={cn("size-5", isLoading ? "animate-spin" : "text-sky-600 ")}
        />
      ),
      onClick: () => getProductsList({ reset: true }),
      disabled: isLoading,
    },
  ];
  return (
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

      {actions.add && (
        <AddProduct
          onClose={() =>
            setActions((prev) => ({
              ...prev,
              add: false,
            }))
          }
        />
      )}

      {actions.edit && product && (
        <EditProduct
          onClose={() => {
            setActions((prev) => ({
              ...prev,
              edit: false,
            }));
            setSelectedProduct(null);
            setProduct(null);
          }}
        />
      )}
    </div>
  );
};
