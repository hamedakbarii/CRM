import { useState } from "react";
import type { FormEvent } from "react";

import { setTenantSetting } from "../../services";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { numberCheck } from "@/shared/lib/helper/numberCheck";
import toast from "@/shared/ui/toast";

type TenantSettingData = {
  host: string;
  port: string;
  username: string;
  password: string;
};

export default function Connecting() {
  const [settingData, setSettingData] = useState<TenantSettingData>({
    host: "",
    port: "5060",
    username: "",
    password: "",
  });

  const [loadingSettings, setLoadingSettings] = useState(false);

  const handleChange = (field: keyof TenantSettingData, value: string) => {
    setSettingData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveSettings = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoadingSettings(true);
    try {
      const res = await setTenantSetting({
        ...settingData,
        port: Number(settingData.port),
      });

      if (res?.isSuccess === false) {
        toast.error(res?.message || "ذخیره تنظیمات انجام نشد.");
        return;
      }

      toast.success(res?.message || "تنظیمات با موفقیت ذخیره شد.");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "خطا در ذخیره تنظیمات.",
      );
    } finally {
      setLoadingSettings(false);
    }
  };

  return (
    <form
      onSubmit={handleSaveSettings}
      className="w-full grid md:grid-cols-2 gap-5"
    >
      <TextFieldUI
        label="آدرس سرور (Host)"
        value={settingData.host}
        onChange={(value) => handleChange("host", value)}
        required
        dir="ltr"
        placeholder="sip.example.com"
      />

      <TextFieldUI
        label="پورت (Port)"
        type="number"
        value={settingData.port}
        onChange={(value) => numberCheck(value, (val) => handleChange("port", val))}
        required
        dir="ltr"
        placeholder="5060"
      />

      <TextFieldUI
        label="نام کاربری (Username)"
        value={settingData.username}
        onChange={(value) => handleChange("username", value)}
        required
        dir="ltr"
      />

      <TextFieldUI
        label="رمز عبور (Password)"
        type="password"
        value={settingData.password}
        onChange={(value) => handleChange("password", value)}
        required
        dir="ltr"
      />

      <div className="md:col-span-2 flex justify-center mt-2">
        <ButtonUI
          type="submit"
          loading={loadingSettings}
          disabled={loadingSettings}
          className="bg-gray-700!"
        >
          ذخیره تنظیمات
        </ButtonUI>
      </div>
    </form>
  );
}
