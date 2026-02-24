import { cn } from "@/shared/lib/utils/cn";

import { ButtonUI } from "./buttonUI";

import { ICONS } from "@/shared/constants/icons";

interface CaptchaProps {
  disabled?: boolean;
  captcha: string;
  randomString: string;
  check: boolean | null;
  setCheck: React.Dispatch<React.SetStateAction<boolean | null>>;
  setCaptcha: React.Dispatch<React.SetStateAction<string>>;
  refreshCaptcha: () => void;
}

export const Captcha = ({
  disabled,
  captcha,
  randomString,
  check,
  setCheck,
  setCaptcha,
  refreshCaptcha,
}: CaptchaProps) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === randomString && value.length === 4) {
      setCheck(true);
    } else if (value !== randomString && value.length >= 4) {
      setCheck(false);
    } else setCheck(null);
    setCaptcha(value);
  };

  return (
    <div className="w-full flex flex-row items-end gap-3">
      <input
        disabled={disabled}
        id="captchaCode"
        type="number"
        placeholder="کد امنیتی را وارد کنید"
        value={captcha}
        onChange={handleChange}
        style={{ padding: "7px 15px" }}
        className={cn(
          "w-full rounded-sm pl-10 py-2 px-3 text-base font-medium bg-white border border-gray-300 text-gray-600 focus:outline-primary-dark disabled:text-gray-300",
          check === true &&
            `border-green-500 text-green-500 placeholder-green-500 focus:border-green-500 
            dark:border-green-600 dark:placeholder-green-600 dark:text-green-600 dark:focus:border-green-600 focus:outline-green-600 disabled:border-gray-300`,
          check === false &&
            `border-rose-500 text-rose-500 placeholder-rose-500 focus:border-rose-500
                  dark:border-rose-500 dark:placeholder-rose-500 dark:text-rose-500 dark:focus:border-rose-500 focus:outline-rose-600 disabled:border-gray-300`
        )}
      />

      <div className="py-0.5 pr-1 pl-15 relative border border-gray-300 rounded-sm text-[#3d3d3d] overflow-hidden">
        <ColorfullCaptcha captcha={randomString} />
        <ButtonUI
          disabled={disabled}
          type="button"
          onClick={refreshCaptcha}
          className="!bg-transparent hover:!bg-gray-50 !h-full !shadow-none !min-w-fit !absolute !left-0 !top-1/2 !-translate-y-1/2 !text-primary-dark hover:!text-primary disabled:!text-gray-300 !transition-colors !duration-300"
        >
          <ICONS.Refresh className="size-4" />
        </ButtonUI>
      </div>
    </div>
  );
};

const ColorfullCaptcha = ({ captcha }: { captcha: string }) => {
  const captchaColors: Record<string, string> = {
    "0": "#dc4e4e",
    "1": "#dc4eaa",
    "2": "#ce4edc",
    "3": "#8e4edc",
    "4": "#4e61dc",
    "5": "#4e95dc",
    "6": "#4ec4dc",
    "7": "#4edcc6",
    "8": "#4edc7b",
    "9": "#dcc94e",
  };
  const colorfullCaptcha = captcha.split("");
  return (
    <div className="line-through decoration-wavy decoration-slate-500/80 text-3xl w-fit">
      {colorfullCaptcha.map((d, index) => (
        <span
          key={index}
          style={{
            color: `${captchaColors[d]}`,
          }}
        >
          {d}
        </span>
      ))}
    </div>
  );
};
