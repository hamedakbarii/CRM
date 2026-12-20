import { useState } from "react";
import Container from "@/shared/modules/container";
import { ICONS } from "@/shared/constants/icons";

import CreateTaskForm from "./components/createTaskForm";
import LatestTasksPanel from "./components/latestTasksPanel";

type ActiveTab = "latest" | "similar";

const NewTaskPage = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>("latest");

  return (
    <Container className="overflow-hidden h-full">
      <div className="w-full max-w-[100%] mx-auto py-2 space-y-1 h-[calc(100vh-150px)] flex flex-col">
        {/* Two-panel layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[18.5fr_6.5fr] gap-3 lg:gap-4 flex-1 min-h-0">
          {/* Right panel: create task form */}
          <div className="min-w-0 rounded-md p-4 min-h-0 border-gray-200">
            <CreateTaskForm />
          </div>

          {/* Left panel: latest tasks or similar tasks */}
          <div className="flex min-w-0 flex-col gap-2 min-h-0 border-gray-200 rounded-md">
            {/* Top navigation tabs */}
            <div className="flex justify-center shrink-0 pt-2">
              <div className="inline-flex rounded-lg border border-gray-300 overflow-hidden bg-white">
                <button
                  type="button"
                  onClick={() => setActiveTab("latest")}
                  className={`cursor-pointer px-4 py-1.5 text-sm transition-colors border-l border-gray-300 ${
                    activeTab === "latest"
                      ? "bg-gray-100 font-semibold text-gray-900"
                      : "bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  آخرین تسک‌ها
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("similar")}
                  className={`cursor-pointer px-4 py-1.5 text-sm transition-colors ${
                    activeTab === "similar"
                      ? "bg-gray-100 font-semibold text-gray-900"
                      : "bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  تسک‌های مشابه
                </button>
              </div>
            </div>

            <div className="bg-gray-50 rounded-md p-2 lg:p-6 overflow-y-auto min-h-0 [&>div]:lg:!w-full h-full">
              {activeTab === "latest" ? (
                <LatestTasksPanel />
              ) : (
                <div className="flex h-full min-h-[220px] flex-col items-center justify-center gap-3 text-center">
                  <span className="flex size-14 items-center justify-center rounded-full bg-white text-gray-400 shadow-sm">
                    <ICONS.Task className="size-7" />
                  </span>
                  <p className="text-sm font-semibold text-gray-700">
                    تسک‌های مشابه
                  </p>
                  <p className="max-w-xs text-xs leading-6 text-gray-500">
                    این بخش به‌زودی پیاده‌سازی می‌شود.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
};

export default NewTaskPage;
