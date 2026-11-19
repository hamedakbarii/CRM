import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { setTenantSetting } from "../../services";
import { ButtonUI } from "@/shared/ui/buttonUI";

type TenantSettingData = {
  host: string;
  port: number;
  username: string;
  password: string;
};

export default function Connecting() {
  const [settingData, setSettingData] = useState<TenantSettingData>({
    host: "",
    port: 5060,
    username: "",
    password: "",
  });

  const [loadingSettings, setLoadingSettings] = useState(false);

  //   const [settingsMessage, setSettingsMessage] = useState<{
  //     type: "success" | "error";
  //     text: string;
  //   } | null>(null);

  const handleSettingChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setSettingData((prev) => ({
      ...prev,
      [name]: name === "port" ? Number(value) : value,
    }));
  };

  const handleSaveSettings = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoadingSettings(true);
    // setSettingsMessage(null);

    try {
      await setTenantSetting(settingData);

      //   setSettingsMessage({
      //     type: "success",
      //     text: "تنظیمات با موفقیت ذخیره شد.",
      //   });
    } catch {
      //   setSettingsMessage({
      //     type: "error",
      //     text: error?.response?.data?.message || "خطایی رخ داد.",
      //   });
    } finally {
      setLoadingSettings(false);
    }
  };

  return (
    <form
      onSubmit={handleSaveSettings}
      className="w-full h-full min-h-[500px] flex flex-col"
    >
      <div className="w-full grid md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            آدرس سرور (Host)
          </label>

          <input
            type="text"
            name="host"
            value={settingData.host}
            onChange={handleSettingChange}
            required
            className="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-colors text-left"
            placeholder="sip.example.com"
            dir="ltr"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            پورت (Port)
          </label>

          <input
            type="number"
            name="port"
            value={settingData.port}
            onChange={handleSettingChange}
            required
            min={1}
            max={65535}
            className="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-colors text-left"
            placeholder="5060"
            dir="ltr"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            نام کاربری (Username)
          </label>

          <input
            type="text"
            name="username"
            value={settingData.username}
            onChange={handleSettingChange}
            required
            className="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-colors text-left"
            dir="ltr"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            رمز عبور (Password)
          </label>

          <input
            type="password"
            name="password"
            value={settingData.password}
            onChange={handleSettingChange}
            required
            className="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-colors text-left"
            dir="ltr"
          />
        </div>
      </div>

      {/* {settingsMessage && (
        <div
          className={`mt-4 p-3.5 rounded-lg text-sm font-medium ${
            settingsMessage.type === "success"
              ? "bg-green-50 text-green-700 border border-green-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {settingsMessage.text}
        </div>
      )} */}

      <div className="mt-auto flex justify-center">
        <ButtonUI
          type="submit"
          disabled={loadingSettings}
          className="bg-gray-700!"
        >
          {loadingSettings ? "در حال ذخیره..." : "ذخیره تنظیمات"}
        </ButtonUI>
      </div>
    </form>
  );
}
