import { DialogUI } from "@/shared/ui/dialogUI";

export default function SendSmsModal({ onClose }: { onClose: any }) {
  return (
    <DialogUI open onClose={onClose}>
      <div>test</div>
    </DialogUI>
  );
}
