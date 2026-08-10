import { DialogUI } from "@/shared/ui/dialogUI";
import { useForm } from "react-hook-form";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { convertToOpportunity } from "../../../services";

export default function ConvertToOpportunityModal({
  onClose,
  data,
}: {
  onClose: () => void;
  data: any;
}) {
  const { handleSubmit } = useForm<any>();

  const onsubmit = async () => {
    await convertToOpportunity(data?.id);
  };

  return (
    <DialogUI title="تبدیل به فرصت فروش" open onClose={onClose}>
      <form className="relative" onSubmit={handleSubmit(onsubmit)}>
        <div className="text-center mt-10">
          آیا از تبدیل سرنخ به فرصت اطمینان دارید؟
        </div>

        <div className="mt-10">
          <SubmitButtons submitLabel="تبدیل" />
        </div>
      </form>
    </DialogUI>
  );
}
