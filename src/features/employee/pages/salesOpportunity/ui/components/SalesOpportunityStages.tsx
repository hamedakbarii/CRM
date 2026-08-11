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

  if (!stages.length) return null;

  // ------------------------------------------
  // پیدا کردن مراحل نهایی
  // ------------------------------------------

  const successStage = stages.find(
    (stage) => stage.label === "فروش موفق",
  );

  const failedStage = stages.find(
    (stage) => stage.label === "فروش ناموفق",
  );

  // ------------------------------------------
  // ID مراحل نهایی
  // ------------------------------------------

  const finalStageIds = [
    successStage?.value,
    failedStage?.value,
  ].filter((value): value is number => value !== undefined);

  // ------------------------------------------
  // آیا مرحله فعلی فروش موفق/ناموفق است؟
  // ------------------------------------------

  const isFinalStage = finalStageIds.includes(
    currentStage ?? -1,
  );

  // ------------------------------------------
  // مراحل اصلی Timeline
  //
  // فروش موفق و فروش ناموفق حذف می‌شوند
  // چون در UI فقط یک مرحله "فروش" داریم
  // ------------------------------------------

  const normalStages = stages.filter(
    (stage) => !finalStageIds.includes(stage.value),
  );

  // ------------------------------------------
  // اضافه کردن مرحله فروش
  // ------------------------------------------

  const displayStages: IAutoCompleteUIOptions<string, number>[] = [
    ...normalStages,
    {
      label: "فروش",
      value:
        successStage?.value ??
        failedStage?.value ??
        -1,
    },
  ];

  // ------------------------------------------
  // پیدا کردن index مرحله فعلی
  // ------------------------------------------

  const currentIndex = displayStages.findIndex((stage) => {
    if (stage.label === "فروش") {
      return isFinalStage;
    }

    return stage.value === currentStage;
  });

  // ------------------------------------------
  // وضعیت فروش موفق
  // ------------------------------------------

  const isCurrentSuccess =
    currentStage === successStage?.value;

  // ------------------------------------------
  // وضعیت فروش ناموفق
  // ------------------------------------------

  const isCurrentFailed =
    currentStage === failedStage?.value;

  // ------------------------------------------
  // کلیک روی مرحله فروش
  // ------------------------------------------

  const handleFinalStageClick = () => {
    setIsFinalModalOpen(true);
  };

  // ------------------------------------------
  // انتخاب مرحله نهایی
  // ------------------------------------------

  const handleFinalStageChange = (stageId: number) => {
    setIsFinalModalOpen(false);

    onStageChange?.(stageId);
  };

  return (
    <>
      {/* ====================================== */}
      {/* Timeline */}
      {/* ====================================== */}

      <div className="w-full overflow-x-auto py-4">
        <div
          className="flex min-w-max justify-center px-5"
          dir="ltr"
        >
          {displayStages.map((stage, index) => {
            const isCurrent = index === currentIndex;

            const isCompleted =
              currentIndex !== -1 &&
              index < currentIndex;

            const isPending =
              currentIndex !== -1 &&
              index > currentIndex;

            const isFinal = stage.label === "فروش";

            // ----------------------------------
            // رنگ پیش‌فرض
            // ----------------------------------

            let className =
              "bg-gray-300 text-gray-500";

            // ----------------------------------
            // مراحل تکمیل شده
            // ----------------------------------

            if (isCompleted) {
              className =
                "bg-green-500 text-white";
            }

            // ----------------------------------
            // مرحله فعلی
            // ----------------------------------

            if (isCurrent) {
              if (isCurrentFailed) {
                className =
                  "bg-red-500 text-white";
              } else if (isCurrentSuccess) {
                className =
                  "bg-green-500 text-white";
              } else {
                className =
                  "bg-blue-600 text-white";
              }
            }

            // ----------------------------------
            // مراحل آینده
            // ----------------------------------

            if (isPending) {
              className =
                "bg-gray-300 text-gray-500";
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
                  // ==================================
                  // مرحله فروش - قابل کلیک
                  // ==================================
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
                    <span dir="rtl">
                      فروش
                    </span>

                    {(isCompleted || isCurrent) && (
                      <Check
                        size={17}
                        strokeWidth={3}
                      />
                    )}
                  </button>
                ) : (
                  // ==================================
                  // سایر مراحل
                  // ==================================
                  <div
                    className={`
                      relative
                      flex h-10 min-w-[150px]
                      items-center justify-center
                      gap-2 px-6
                      text-sm font-medium
                      ${className}
                    `}
                    style={{
                      clipPath:
                        "polygon(0 0, calc(100% - 15px) 0, 100% 50%, calc(100% - 15px) 100%, 0 100%, 15px 50%)",
                    }}
                  >
                    <span dir="rtl">
                      {stage.label}
                    </span>

                    {(isCompleted || isCurrent) && (
                      <Check
                        size={17}
                        strokeWidth={3}
                      />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ====================================== */}
      {/* Final Stage Modal */}
      {/* ====================================== */}

      {isFinalModalOpen && (
        <div
          className="
            fixed inset-0 z-[100]
            flex items-center justify-center
            bg-black/40
            p-4
          "
          onClick={() =>
            setIsFinalModalOpen(false)
          }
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
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            {/* عنوان */}

            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800">
                نتیجه فروش
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                وضعیت نهایی فرصت فروش را انتخاب کنید.
              </p>
            </div>

            {/* گزینه‌ها */}

            <div className="flex flex-col gap-3">
              {/* ------------------------------ */}
              {/* فروش موفق */}
              {/* ------------------------------ */}

              {successStage && (
                <button
                  type="button"
                  onClick={() =>
                    handleFinalStageChange(
                      successStage.value,
                    )
                  }
                  className={`
                    flex w-full
                    items-center
                    justify-between
                    rounded-lg
                    border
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

              {/* ------------------------------ */}
              {/* فروش ناموفق */}
              {/* ------------------------------ */}

              {failedStage && (
                <button
                  type="button"
                  onClick={() =>
                    handleFinalStageChange(
                      failedStage.value,
                    )
                  }
                  className={`
                    flex w-full
                    items-center
                    justify-between
                    rounded-lg
                    border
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
                    <Check
                      size={20}
                      className="text-red-600"
                      strokeWidth={3}
                    />
                  )}
                </button>
              )}
            </div>

            {/* دکمه انصراف */}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() =>
                  setIsFinalModalOpen(false)
                }
                className="
                  rounded-lg
                  border
                  border-gray-200
                  px-5 py-2
                  text-sm
                  text-gray-600
                  transition
                  hover:bg-gray-50
                "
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