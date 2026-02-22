import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "@/common/ui/toast";

import { useAbortableCall } from "@/hooks/useAbortableCall";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { Auth_Services } from "@/features/auth/services";
import { login, setUserRoles } from "@/store/user";

import { TextFieldUI } from "@/common/ui/textFieldUI";
import { FormField } from "@/common/ui/formField";
import { PasswordFieldUI } from "@/common/ui/passwordFieldUI";
import { ButtonUI } from "@/common/ui/buttonUI";
import { Captcha } from "@/common/ui/captcha";

import { LoginSchema } from "@/features/auth/schema";

type IForm = z.infer<ReturnType<typeof LoginSchema>>;

const randomNumberGenerator = () =>
  Math.floor(1000 + Math.random() * 9000).toString();

export const LoginForm = () => {
  const [showCaptcha, setShowCaptcha] = useState(false);
  const [check, setCheck] = useState<boolean | null>(null);
  // const [openWorkPlace, setOpenWorkPlace] = useState(false);

  const { Login } = new Auth_Services();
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

  // const handleClose = () => {
  //   dispatch(logout());

  //   setOpenWorkPlace(false);
  // };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      const { data } = await Login(
        {
          username: values.username,
          password: values.password,
        },
        { signal }
      );

      return data;
    },
    (data) => {
      if (!data) return;

      toast.success("عملیات با موفقیت انجام شد");

      const { jwtToken, roles } = data;

      dispatch(login(jwtToken));
      dispatch(setUserRoles(roles));
      if (showCaptcha) setShowCaptcha(false);
    },
    () => {
      setShowCaptcha(true);
      handleRefresh();
    }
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
        className="w-full !text-sm !py-2"
      >
        ورورد
      </ButtonUI>
    </form>
  );
};
