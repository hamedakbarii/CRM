import { useState } from "react";

import CallLogs from "./components/callLogs";
import Connecting from "./components/connecting";
import EmployeesManagement from "./components/employeesManagement";

export default function VoipPage() {
  const [activeTab, setActiveTab] = useState<"settings" | "employees" | "logs">(
    "settings",
  );

  return (
    <div
      className="p-4 md:p-6 w-full mx-auto relative bg-gray-50/50 h-full overflow-hidden flex flex-col"
      dir="rtl"
    >
      <div className="mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            مدیریت سیستم تلفن (VoIP Gateway)
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            مدیریت تنظیمات، کارمندان و تاریخچه تماس‌ها
          </p>
        </div>
      </div>

      <div className="relative flex-1 min-h-0 w-full flex flex-col overflow-hidden bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="flex border-b border-gray-200 bg-gray-50/50 px-4 pt-2 gap-2 rounded-t-xl overflow-hidden">
          <button
            onClick={() => setActiveTab("settings")}
            className={`py-3 px-6 text-sm font-medium rounded-t-lg transition-all duration-200 ${activeTab === "settings" ? "bg-white text-blue-600 border-t-2 border-t-blue-500 shadow-[0_-2px_10px_rgba(0,0,0,0.02)]" : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"}`}
          >
            تنظیمات اتصال
          </button>
          <button
            onClick={() => setActiveTab("employees")}
            className={`py-3 px-6 text-sm font-medium rounded-t-lg transition-all duration-200 ${activeTab === "employees" ? "bg-white text-blue-600 border-t-2 border-t-blue-500 shadow-[0_-2px_10px_rgba(0,0,0,0.02)]" : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"}`}
          >
            مدیریت کارمندان
          </button>
          <button
            onClick={() => setActiveTab("logs")}
            className={`py-3 px-6 text-sm font-medium rounded-t-lg transition-all duration-200 ${activeTab === "logs" ? "bg-white text-blue-600 border-t-2 border-t-blue-500 shadow-[0_-2px_10px_rgba(0,0,0,0.02)]" : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"}`}
          >
            گزارش تماس‌ها
          </button>
        </div>

        {/* Tabs Content */}
        <div className="p-6 flex-1 min-h-0 overflow-y-auto">
          {activeTab === "settings" && <Connecting />}

          {activeTab === "employees" && (
            <EmployeesManagement activeTab={activeTab} />
          )}

          {activeTab === "logs" && <CallLogs activeTab={activeTab} />}
        </div>
      </div>
    </div>
  );
}
