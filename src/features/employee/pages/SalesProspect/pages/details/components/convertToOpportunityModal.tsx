import { DialogUI } from "@/shared/ui/dialogUI";
import { useForm } from "react-hook-form";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { convertToOpportunity } from "../../../services";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { useSalesProspectCtx } from "../../../ui/context/hooks";
import { useLocation } from "react-router-dom";

export default function ConvertToOpportunityModal({
  onClose,
  data,
}: {
  onClose: () => void;
  data: any;
}) {
  const {
    handlers: { getSalesProspectList },
  } = useSalesProspectCtx();

  const { handleSubmit } = useForm<any>();

  const {
    handlers: { onCloseTab },
  } = useTabCtx();

  const location = useLocation();

  const onsubmit = async () => {
    try {
      await convertToOpportunity(data?.id);
      const path = `${location.pathname}${location.search}`;
      onCloseTab(path);
      getSalesProspectList({});
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <DialogUI title="تبدیل به فرصت فروش" open onClose={onClose}>
      <form className="relative" onSubmit={handleSubmit(onsubmit)}>
        <div className="text-center mt-10">
          آیا از تبدیل سرنخ به فرصت اطمینان دارید؟
        </div>

        <div className="mt-10">
          <SubmitButtons submitLabel="تبدیل" onCancel={onClose} />
        </div>
      </form>
    </DialogUI>
  );
}
