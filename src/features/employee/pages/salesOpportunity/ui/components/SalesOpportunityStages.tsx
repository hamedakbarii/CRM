import { Check } from "lucide-react";
import { useState } from "react";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";

interface SalesOpportunityStagesProps {
  stages: IAutoCompleteUIOptions<string, number>[];
  currentStage?: number;
  onStageChange?: (stageId: number) => void;
}

export default function SalesOpportunityStages({
  stages,
  currentStage,
  onStageChange,
}: SalesOpportunityStagesProps) {
  const [isFinalModalOpen, setIsFinalModalOpen] = useState(false);
  const [isBackModalOpen, setIsBackModalOpen] = useState(false);
  const [pendingStage, setPendingStage] = useState<number | null>(null);

  if (!stages.length) return null;

  const successStage = stages.find((stage) => stage.label === "فروش موفق");

  const failedStage = stages.find((stage) => stage.label === "فروش ناموفق");

  const finalStageIds = [successStage?.value, failedStage?.value].filter(
    (value): value is number => value !== undefined,
  );

  const isFinalStage = finalStageIds.includes(currentStage ?? -1);

  // -----------------------------
  // مراحل عادی
  // -----------------------------

  const normalStages = stages.filter(
    (stage) => !finalStageIds.includes(stage.value),
  );

  // -----------------------------
  // مرحله فروش
  // -----------------------------

  const displayStages: IAutoCompleteUIOptions<string, number>[] = [
    ...normalStages,
    {
      label: "فروش",
      value: successStage?.value ?? failedStage?.value ?? -1,
    },
  ];

  // -----------------------------
  // مرحله فعلی
  // -----------------------------

  const currentIndex = displayStages.findIndex((stage) => {
    if (stage.label === "فروش") {
      return isFinalStage;
    }

    return stage.value === currentStage;
  });

  const isCurrentSuccess = currentStage === successStage?.value;

  const isCurrentFailed = currentStage === failedStage?.value;

  // -----------------------------
  // کلیک روی فروش
  // -----------------------------

  const handleFinalStageClick = () => {
    setIsFinalModalOpen(true);
  };

  // -----------------------------
  // انتخاب نتیجه فروش
  // -----------------------------

  const handleFinalStageChange = (stageId: number) => {
    setIsFinalModalOpen(false);

    // فقط مقدار انتخاب شده را به parent می‌فرستیم
    // API اینجا صدا زده نمی‌شود
    onStageChange?.(stageId);
  };

  const handleStageClick = (stageId: number, stageIndex: number) => {
    if (currentIndex !== -1 && stageIndex < currentIndex) {
      setPendingStage(stageId);
      setIsBackModalOpen(true);
      return;
    }

    onStageChange?.(stageId);
  };

  const handleBackStageChange = () => {
    if (pendingStage === null) return;

    onStageChange?.(pendingStage);
    setPendingStage(null);
    setIsBackModalOpen(false);
  };

  return (
    <>
      {/* ================================= */}
      {/* Timeline */}
      {/* ================================= */}

      <div className="w-full overflow-x-auto py-4">
        <div className="flex min-w-max justify-center px-5" dir="ltr">
          {displayStages.map((stage, index) => {
            const isCurrent = index === currentIndex;

            const isCompleted = currentIndex !== -1 && index < currentIndex;

            const isPending = currentIndex !== -1 && index > currentIndex;

            const isFinal = stage.label === "فروش";

            let className = "bg-gray-300 text-gray-500";

            // مراحل قبلی
            if (isCompleted) {
              className = "bg-green-500 text-white";
            }

            // مرحله فعلی
            if (isCurrent) {
              if (isCurrentFailed) {
                className = "bg-red-500 text-white";
              } else if (isCurrentSuccess) {
                className = "bg-green-500 text-white";
              } else {
                className = "bg-blue-600 text-white";
              }
            }

            // مراحل بعدی
            if (isPending) {
              className = "bg-gray-300 text-gray-500";
            }

            return (
              <div
                key={`${stage.value}-${stage.label}`}
                className={`
                  relative h-10
                  ${index !== 0 ? "-ml-3" : ""}
                `}
              >
                {isFinal ? (
                  <button
                    type="button"
                    onClick={handleFinalStageClick}
                    className={`
                      relative
                      flex h-10 min-w-[150px]
                      items-center justify-center
                      gap-2 px-6
                      text-sm font-medium
                      transition
                      hover:brightness-95
                      ${className}
                    `}
                    style={{
                      clipPath:
                        "polygon(0 0, calc(100% - 15px) 0, 100% 50%, calc(100% - 15px) 100%, 0 100%, 15px 50%)",
                    }}
                  >
                    <span dir="rtl">فروش</span>

                    {(isCompleted || isCurrent) && (
                      <Check size={17} strokeWidth={3} />
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleStageClick(stage.value, index)}
                    className={`
                      relative
                      flex h-10 min-w-[150px]
                      items-center justify-center
                      gap-2 px-6
                      text-sm font-medium
                      transition
                      hover:brightness-95
                      ${className}
                    `}
                    style={{
                      clipPath:
                        "polygon(0 0, calc(100% - 15px) 0, 100% 50%, calc(100% - 15px) 100%, 0 100%, 15px 50%)",
                    }}
                  >
                    <span dir="rtl">{stage.label}</span>

                    {(isCompleted || isCurrent) && (
                      <Check size={17} strokeWidth={3} />
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ================================= */}
      {/* فروش Modal */}
      {/* ================================= */}

      {isFinalModalOpen && (
        <div
          className="
            fixed inset-0 z-[100]
            flex items-center justify-center
            bg-black/40
            p-4
          "
          onClick={() => setIsFinalModalOpen(false)}
        >
          <div
            dir="rtl"
            className="
              w-full max-w-md
              rounded-xl
              bg-white
              p-6
              shadow-2xl
            "
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800">
                نتیجه فروش
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                وضعیت نهایی فرصت فروش را انتخاب کنید.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {/* فروش موفق */}

              {successStage && (
                <button
                  type="button"
                  onClick={() => handleFinalStageChange(successStage.value)}
                  className={`
                    flex w-full
                    items-center justify-between
                    rounded-lg border
                    px-4 py-3
                    text-right
                    transition
                    hover:bg-gray-50
                    ${
                      isCurrentSuccess
                        ? "border-green-500 bg-green-50"
                        : "border-gray-200"
                    }
                  `}
                >
                  <span
                    className={
                      isCurrentSuccess
                        ? "font-semibold text-green-600"
                        : "text-gray-700"
                    }
                  >
                    فروش موفق
                  </span>

                  {isCurrentSuccess && (
                    <Check
                      size={20}
                      className="text-green-600"
                      strokeWidth={3}
                    />
                  )}
                </button>
              )}

              {/* فروش ناموفق */}

              {failedStage && (
                <button
                  type="button"
                  onClick={() => handleFinalStageChange(failedStage.value)}
                  className={`
                    flex w-full
                    items-center justify-between
                    rounded-lg border
                    px-4 py-3
                    text-right
                    transition
                    hover:bg-gray-50
                    ${
                      isCurrentFailed
                        ? "border-red-500 bg-red-50"
                        : "border-gray-200"
                    }
                  `}
                >
                  <span
                    className={
                      isCurrentFailed
                        ? "font-semibold text-red-600"
                        : "text-gray-700"
                    }
                  >
                    فروش ناموفق
                  </span>

                  {isCurrentFailed && (
                    <Check size={20} className="text-red-600" strokeWidth={3} />
                  )}
                </button>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setIsFinalModalOpen(false)}
                className="
                  rounded-lg
                  border border-gray-200
                  px-5 py-2
                  text-sm text-gray-600
                  hover:bg-gray-50
                "
              >
                انصراف
              </button>
            </div>
          </div>
        </div>
      )}

      {isBackModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
          onClick={() => {
            setIsBackModalOpen(false);
            setPendingStage(null);
          }}
        >
          <div
            dir="rtl"
            className="w-full max-w-sm rounded-xl bg-white p-5 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-gray-800">
              بازگشت به مرحله قبل
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              آیا از بازگشت به این مرحله اطمینان دارید؟
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={handleBackStageChange}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
              >
                تأیید
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsBackModalOpen(false);
                  setPendingStage(null);
                }}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
              >
                انصراف
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
