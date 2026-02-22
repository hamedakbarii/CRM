import { Stack } from "@mui/material";
import { LoginForm } from "./loginForm";
import { toPersianDigits } from "@/lib/helper/dateTimeHelper";

export const LoginSection = () => {
  return (
    <Stack className="relative size-full space-y-2 p-4 flex items-center justify-center">
      <img
        src="/images/logo-parsizteb-landscape.png"
        alt="logo"
        width={250}
        height={250}
        className="object-fill"
      />
      <LoginForm />
      <span className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[0.9rem]">
        {`نسخه : ${toPersianDigits(import.meta.env.VITE_REACT_APP_VERSION)}`}
      </span>
    </Stack>
  );
};
