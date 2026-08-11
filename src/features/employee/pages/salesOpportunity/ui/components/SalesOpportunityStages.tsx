import { Check } from "lucide-react";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";

interface SalesOpportunityStagesProps {
  stages: IAutoCompleteUIOptions<string, number>[];
  currentStage?: number;
}

export default function SalesOpportunityStages({
  stages,
  currentStage,
}: SalesOpportunityStagesProps) {
  if (!stages.length) return null;

  const currentIndex = stages.findIndex(
    (stage) => stage.value === currentStage,
  );

  return (
    <div dir="rtl" className="w-full overflow-x-auto py-2">
      <div className="flex min-w-max justify-center px-5">
        {stages.map((stage, index) => {
          const isCurrent = index === currentIndex;
          const isCompleted =
            currentIndex !== -1 && index < currentIndex;
          const isPending =
            currentIndex !== -1 && index > currentIndex;

          const isFailed = stage.label === "فروش ناموفق";

          // مرحله فعلی فروش ناموفق است
          const isCurrentFailed = isCurrent && isFailed;

          let className = "bg-gray-300 text-gray-500";

          // مراحل قبلی
          if (isCompleted) {
            className = "bg-green-500 text-white";
          }

          // مرحله فعلی
          if (isCurrent) {
            className = isCurrentFailed
              ? "bg-red-500 text-white"
              : "bg-blue-600 text-white";
          }

          // مراحل بعدی
          if (isPending) {
            className = "bg-gray-300 text-gray-500";
          }

          return (
            <div
              key={stage.value}
              className={`
                relative h-10
                ${index !== 0 ? "-mr-3" : ""}
              `}
            >
              <div
                className={`
                  flex h-10 min-w-[150px]
                  items-center justify-center
                  gap-2 px-6
                  text-sm font-medium
                  ${className}
                `}
                style={{
                  clipPath:
                    "polygon(0 0, calc(100% - 14px) 0, 100% 50%, calc(100% - 14px) 100%, 0 100%, 14px 50%)",
                }}
              >
                {/* فقط مراحل انجام شده و مرحله فعلی تیک داشته باشند */}
                {(isCompleted || isCurrent) && (
                  <Check size={17} strokeWidth={3} />
                )}

                <span>{stage.label}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}