import { Payments } from "./payments/ui";

interface CorporationInfoProps {
  disabled?: boolean;
}

export const ATMInfo = ({ disabled }: CorporationInfoProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 h-full">
      <div className="col-span-2 h-172 overflow-y-auto">
        <Payments disabled={disabled} />
      </div>
    </div>
  );
};
