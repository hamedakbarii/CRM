import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "@/shared/ui/toast";
import { customerLogin, Login } from "@/features/auth/services";
import { ILoginResponse } from "@/features/auth/services/models/login";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { useAppDispatch } from "@/app/store/hooks/useAppDispatch";
import { login, logout } from "@/app/store/user";
import { User } from "@/shared/constants/enums";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { FormField } from "@/shared/ui/formField";
import { PasswordFieldUI } from "@/shared/ui/passwordFieldUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { Captcha } from "@/shared/ui/captcha";
import { LoginSchema } from "@/features/auth/schema";

type IForm = z.infer<ReturnType<typeof LoginSchema>>;

interface LoginResult {
  data: ILoginResponse;
  token: ILoginResponse["jwtToken"];
}

interface LoginFormProps {
  onSuccess: (loginData: ILoginResponse) => void;
}

const randomNumberGenerator = () =>
  Math.floor(1000 + Math.random() * 9000).toString();

export const LoginForm = ({ onSuccess }: LoginFormProps) => {
  const [showCaptcha, setShowCaptcha] = useState(false);
  const [check, setCheck] = useState<boolean | null>(null);

  const {
    formState: { errors },
    control,
    handleSubmit,
    resetField,
    setValue,
    getValues,
  } = useForm<IForm>({
    defaultValues: {
      username: "",
      password: "",
      captcha: "",
      captchaCode: randomNumberGenerator(),
    },
    resolver: zodResolver(LoginSchema(showCaptcha)),
  });
  const dispatch = useAppDispatch();

  const handleRefresh = () => {
    setCheck(null);
    resetField("captcha");
    setValue("captchaCode", randomNumberGenerator());
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      const { data } = await Login(
        {
          username: values.username,
          password: values.password,
        },
        { signal },
      );

      if (!data) return;

      const isCustomerLogin = data.roles?.some(
        (role) => role.key === User.Customer,
      );
      if (!isCustomerLogin) {
        return { data, token: data.jwtToken } satisfies LoginResult;
      }

      const customerResponse = await customerLogin(data.jwtToken, { signal });
      const customerToken = customerResponse.data?.jwtToke;
      if (!customerToken?.token) {
        throw new Error("Customer login did not return a valid token");
      }

      return { data, token: customerToken } satisfies LoginResult;
    },
    ({ data, token }) => {
      toast.success("عملیات با موفقیت انجام شد");

      if (showCaptcha) setShowCaptcha(false);

      // پاک کردن وضعیت قدیمی کاربر قبل از باز کردن مدال انتخاب محل کار.
      // در صورتی که userType قدیمی در localStorage باقی مانده باشد، با تنظیم
      // توکن، RouteProvider بلافاصله به مسیرهای خصوصی میرود و مدال قبل از
      // نمایش، unmount میشود.
      dispatch(logout());
      onSuccess(data);
      dispatch(login(token));
    },
    () => {
      setShowCaptcha(true);
      handleRefresh();
    },
  );

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 w-full max-w-sm"
    >
      <div className="!space-y-1">
        <FormField
          control={control}
          name="username"
          renderField={(field) => (
            <TextFieldUI
              {...field}
              autoFocus
              disabled={isPending}
              label="نام کاربری"
            />
          )}
          errors={errors}
        />
      </div>

      <div className="!space-y-1">
        <FormField
          control={control}
          name="password"
          renderField={(field) => (
            <PasswordFieldUI {...field} disabled={isPending} label="رمز عبور" />
          )}
          errors={errors}
        />
      </div>

      {showCaptcha && (
        <div className="!space-y-1">
          <FormField
            control={control}
            name="captcha"
            renderField={(field) => (
              <Captcha
                disabled={isPending}
                captcha={field.value ?? ""}
                setCaptcha={field.onChange}
                check={check}
                setCheck={setCheck}
                refreshCaptcha={handleRefresh}
                randomString={getValues("captchaCode")}
              />
            )}
            errors={errors}
          />
        </div>
      )}

      <ButtonUI
        type="submit"
        disabled={isPending}
        loading={isPending}
        onClick={handleSubmit(onSubmit)}
        className="w-full !text-sm !py-2 !bg-gray-700"
      >
        ورود
      </ButtonUI>
    </form>
  );
};
