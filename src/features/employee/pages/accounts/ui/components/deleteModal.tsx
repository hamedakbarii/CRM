import { ICONS } from "@/shared/constants/icons";
import { DialogUI } from "@/shared/ui/dialogUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import toast from "react-hot-toast";
import { deleteAccount } from "../../services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { useAccountCtx } from "../context/hooks";

interface IDeleteModalProps {
  selectedAccount: any;
  setSelectedAccount: any;
  onClose: any;
}

export default function DeleteModal({
  selectedAccount,
  setSelectedAccount,
  onClose,
}: IDeleteModalProps) {
  const {
    handlers: { getAllAccountsAsync },
  } = useAccountCtx();

  const { isPending: isDeleting, onSubmit: handleDelete } = useAbortableCall(
    async ({ signal }) => {
      if (!selectedAccount?.id) {
        throw new Error("شناسه حساب انتخاب نشده است");
      }

      const result = await deleteAccount(selectedAccount.id, { signal });
      return result;
    },
    () => {
      toast.success("حساب با موفقیت حذف شد");
      onClose();
      setSelectedAccount(null);
      getAllAccountsAsync();
    },
    (error) => {
      console.error("ERROR_IN_DELETE_ACCOUNT", error);
    },
  );

  return (
    <DialogUI
      title="حذف حساب"
      open
      onClose={() => {
        if (!isDeleting) {
          onClose();
          setSelectedAccount(null);
        }
      }}
    >
      <div className="py-4">
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
            <ICONS.Remove size={32} className="text-red-600" />
          </div>

          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900">
              آیا از حذف این حساب اطمینان دارید؟
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              این عمل غیرقابل بازگشت است و تمام اطلاعات مرتبط با این حساب حذف
              خواهد شد.
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-center gap-3">
          <SubmitButtons
            submitLabel="حذف"
            onCancel={() => {
              if (!isDeleting) {
                onClose();
                setSelectedAccount(null);
              }
            }}
            onSubmit={handleDelete}
            loading={isDeleting}
          />
        </div>
      </div>
    </DialogUI>
  );
}
