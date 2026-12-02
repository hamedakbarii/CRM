import { useState } from "react";

import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";

import { useProductsCtx } from "../context/hooks";
import { AddProduct } from "./addProduct";
import { EditProduct } from "./editProduct";

import { ICONS } from "@/shared/constants/icons";

interface ActionsProps {
  onMenuClick: () => void;
}

export const Actions = ({ onMenuClick }: ActionsProps) => {
  const {
    states: { isLoading, selectedProduct, product },
    actions: { setSelectedProduct, setProduct },
    handlers: { getProductsList, getProductById },
  } = useProductsCtx();

  const [actions, setActions] = useState({
    add: false,
    edit: false,
  });

  const actionButtons = [
    {
      label: "منو",
      icon: (
        <ICONS.Menu className={cn("size-5", isLoading ? "" : "text-black")} />
      ),
      onClick: onMenuClick,
      disabled: isLoading,
    },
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
