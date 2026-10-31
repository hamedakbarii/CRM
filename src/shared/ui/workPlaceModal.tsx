/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import { z } from "zod";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ErrorMessage } from "@hookform/error-message";

import { getUserDetail } from "../services";
import { getTeanantDetails } from "@/features/auth/services";
import { ILoginResponse } from "@/features/auth/services/models/login";
import { useAppDispatch } from "@/app/store/hooks/useAppDispatch";
import {
  login,
  logout,
  setUserInfo,
  setUserRoles,
  setUserType,
} from "@/app/store/user";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";

import { DialogUI } from "./dialogUI";
import { AutocompleteUI } from "./autoCompleteUI";
import { SubmitButtons } from "./submitButtons";

import { IAutoCompleteUIOptions } from "./autoCompleteUI";
import {
  localStoragesName,
  User,
  UserLabelEng,
  UserLabelFa,
} from "@/shared/constants/enums";
import { ICONS } from "@/shared/constants/icons";
import localStorageUtils from "../lib/utils/localStorage";

interface WorkPlaceModalProps {
  tenants?: ILoginResponse["tenants"];
  roles?: ILoginResponse["roles"];
  userType?: User | null;
  onAfterSubmit?: () => void;
  onClose: () => void;
}

const WorkPlaceSchema = z.object({
  userType: z.enum(User),
});

type IForm = z.infer<typeof WorkPlaceSchema>;

type WorkPlacePrefs = {
  tenantId?: number;
  userType?: User;
};

const getWorkPlacePrefs = (): WorkPlacePrefs => {
  try {
    const raw = localStorageUtils.getItem(
      localStoragesName.workPlacePreferencesKey,
    );
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const saveWorkPlacePrefs = (prefs: WorkPlacePrefs) => {
  try {
    localStorageUtils.setItem(
      localStoragesName.workPlacePreferencesKey,
      JSON.stringify(prefs),
    );
  } catch {
    /* ignore */
  }
};

const normalizeRoleOptions = (
  roleList?: Array<User | { key: number; label: string }>,
): IAutoCompleteUIOptions<string, User>[] => {
  if (!roleList?.length) return [];

  return roleList.map((role) => {
    if (typeof role === "number") {
      return {
        label: UserLabelFa[role],
        value: role,
      };
    }

    const normalizedLabel = role.label.trim().toLocaleLowerCase();
    const isAdminRole =
      normalizedLabel === UserLabelFa[User.Admin].toLocaleLowerCase() ||
      normalizedLabel === UserLabelEng[User.Admin].toLocaleLowerCase();

    return {
      label: role.label,
      value: isAdminRole ? User.Admin : User.Employee,
    };
  });
};

const getSingleRoleValue = (
  roleList?: Array<User | { key: number; label: string }>,
): User | null => {
  if (!roleList?.length || roleList.length !== 1) return null;
  const options = normalizeRoleOptions(roleList);
  return options.length === 1 ? options[0].value : null;
};

export const WorkPlaceModal = ({
  tenants,
  userType,
  onAfterSubmit,
  onClose,
}: WorkPlaceModalProps) => {
  const {
    control,
    formState: { errors },
    setValue,
    handleSubmit,
    watch,
  } = useForm<IForm>({
    defaultValues: {
      userType: userType ?? User.None,
    },
    resolver: zodResolver(WorkPlaceSchema),
  });

  const dispatch = useAppDispatch();
  const { userInfo } = useAppSelector((s) => s.user);

  const [isLoadingUserData, setIsLoadingUserData] = useState(false);
  const [userRolesOptions, setUserRolesOptions] = useState<
    IAutoCompleteUIOptions<string, User>[]
  >([]);

  const [showModal, setShowModal] = useState<boolean>(false);
  const [selectedTenantId, setSelectedTenantId] = useState<number | null>(
    () => {
      if (!tenants?.length) return null;

      if (tenants.length === 1) return tenants[0].id;

      const saved = getWorkPlacePrefs().tenantId;
      const exists = tenants.some((t) => t.id === saved);

      return exists ? saved! : tenants[0].id;
    },
  );

  const selectedUserType = watch("userType");

  const handleClose = () => {
    if (userInfo) return onClose();
    dispatch(logout());
    onClose();
  };

  const handleRedirect = () => {
    return onClose();
  };

  const applySingleRoleAndRedirect = (roleValue: User) => {
    dispatch(setUserType(roleValue));
    saveWorkPlacePrefs({ userType: roleValue });
    onAfterSubmit?.();
    handleRedirect();
  };

  const loadUserData = async () => {
    try {
      setIsLoadingUserData(true);

      if (tenants?.length) {
        setShowModal(true);

        if (!userType && userRolesOptions.length) {
          const saved = getWorkPlacePrefs().userType;
          const validSaved = userRolesOptions.some((o) => o.value === saved);
          const defaultRole = validSaved ? saved! : userRolesOptions[0].value;
          setValue("userType", defaultRole);
        }

        return;
      }

      if (userInfo) {
        const normalizedRoles = normalizeRoleOptions(userInfo.userRoles);
        const singleRole = getSingleRoleValue(userInfo.userRoles);

        if (singleRole !== null) {
          applySingleRoleAndRedirect(singleRole);
          return;
        }

        setUserRolesOptions(normalizedRoles);
        setShowModal(true);

        if (!userType) {
          const saved = getWorkPlacePrefs().userType;
          const validSaved = normalizedRoles.some((o) => o.value === saved);
          const defaultRole = validSaved ? saved! : normalizedRoles[0].value;
          setValue("userType", defaultRole);
        }
        return;
      }

      const { data } = await getUserDetail();

      if (!data) {
        handleClose();
        return null;
      }

      dispatch(setUserInfo(data));

      const { userRoles } = data;
      dispatch(setUserRoles(userRoles));
      const normalizedRoles = normalizeRoleOptions(userRoles);
      const hasMultipleRoles = userRoles.length > 1;

      if (!hasMultipleRoles) {
        const singleRole = normalizedRoles[0].value;
        applySingleRoleAndRedirect(singleRole);
        return;
      }

      setShowModal(true);
      setUserRolesOptions(normalizedRoles);

      if (!userType) {
        const saved = getWorkPlacePrefs().userType;
        const validSaved = normalizedRoles.some((o) => o.value === saved);
        const defaultRole = validSaved ? saved! : normalizedRoles[0].value;
        setValue("userType", defaultRole);
      }
    } catch (error) {
      console.error(error);
      handleClose();
    } finally {
      setIsLoadingUserData(false);
    }
  };

  useEffect(() => {
    loadUserData();
  }, []);

  useEffect(() => {
    if (!tenants?.length || selectedTenantId === null) return;

    const currentTenant = tenants.find((t) => t.id === selectedTenantId);
    if (!currentTenant) return;

    const employeeRoles = currentTenant.employeeRoles ?? [];
    const newOptions = normalizeRoleOptions(employeeRoles);

    setUserRolesOptions(newOptions);

    if (newOptions.length) {
      const saved = getWorkPlacePrefs().userType;
      const validSaved = newOptions.some((o) => o.value === saved);
      const defaultRole = validSaved ? saved! : newOptions[0].value;
      setValue("userType", defaultRole);
    } else {
      setValue("userType", User.None);
    }
  }, [selectedTenantId, tenants, setValue]);

  const { isPending: isLoading, onSubmit } = useAbortableCall(
    async (values: z.infer<typeof WorkPlaceSchema>) => {
      // اگر کاربر در حال انتخاب مرکز است (تنانت‌ها وجود دارند)
      if (tenants?.length) {
        if (selectedTenantId === null) return;

        try {
          const tenantToken = await getTeanantDetails(selectedTenantId);

          if (!tenantToken?.token) {
            handleClose();
            return;
          }

          dispatch(login(tenantToken));

          const { data } = await getUserDetail();

          if (!data) {
            handleClose();
            return;
          }

          dispatch(setUserInfo(data));
          dispatch(setUserRoles(data.userRoles));

          // 🟢 اصلاح اصلی: نرمال‌سازی نقش‌ها برای تبدیل آبجکت به Enum
          const normalizedRoles = normalizeRoleOptions(data.userRoles);

          if (values.userType === User.Admin) {
            dispatch(setUserType(User.Admin));
            saveWorkPlacePrefs({
              tenantId: selectedTenantId,
              userType: User.Admin,
            });
            onAfterSubmit?.();
            handleRedirect();
            return;
          }

          // اگر فقط یک نقش داشت (مثل برنامه‌نویس/کارمند)
          if (normalizedRoles.length === 1) {
            const singleRoleValue = normalizedRoles[0].value;

            dispatch(setUserType(singleRoleValue));
            saveWorkPlacePrefs({
              tenantId: selectedTenantId,
              userType: singleRoleValue,
            });
            onAfterSubmit?.();
            handleRedirect();
            return;
          }

          // اگر چند نقش داشت
          setValue("userType", normalizedRoles[0].value);
          setUserRolesOptions(normalizedRoles);
          return;
        } catch (error) {
          console.error(error);
          handleClose();
          return;
        }
      }

      // اگر کاربر فقط نقش خود را انتخاب می‌کند (بدون انتخاب مرکز)
      if (userType) {
        localStorageUtils.removeItem(localStoragesName.navigationTabsKey);
      }
      saveWorkPlacePrefs({
        tenantId: selectedTenantId ?? undefined,
        userType: values.userType,
      });

      dispatch(setUserType(values.userType));

      if (onAfterSubmit) onAfterSubmit();
      handleRedirect();
    },
  );

  if (!showModal) return null;

  const disabled = isLoading || isLoadingUserData;
  const isTenantMissing = Boolean(tenants?.length) && selectedTenantId === null;
  const isUserTypeMissing = !selectedUserType;

  const submitDisabled = disabled || isTenantMissing || isUserTypeMissing;
  const tenantOptions: IAutoCompleteUIOptions<string, number>[] =
    tenants?.map((tenant) => ({ label: tenant.name, value: tenant.id })) ?? [];

  return (
    <DialogUI
      open
      title={"انتخاب محل کار و مرکز"}
      onClose={handleClose}
      maxWidth="xs"
    >
      {isLoadingUserData ? (
        <div className="min-h-50 flex items-center justify-center">
          <ICONS.Loader className="size-8 animate-spin" />
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
          {Boolean(tenants?.length) && (
            <AutocompleteUI
              disabled={disabled}
              label="مرکز"
              required
              selectOption={tenantOptions}
              value={
                tenantOptions.find(
                  (option) => option.value === selectedTenantId,
                ) ?? null
              }
              onChange={(option) => setSelectedTenantId(option?.value ?? null)}
            />
          )}

          <div className="space-y-1!">
            <Controller
              control={control}
              name="userType"
              render={({ field }) => (
                <AutocompleteUI
                  {...field}
                  disabled={disabled}
                  label="نقش"
                  required
                  selectOption={userRolesOptions}
                  value={
                    userRolesOptions.find((o) => o.value === field.value) ??
                    null
                  }
                  onChange={(o) => field.onChange(o ? o.value : 0)}
                />
              )}
            />
            <ErrorMessage
              name="userType"
              errors={errors}
              render={({ message }) => (
                <p className="text-rose-500 text-sm mr-1.5">{message}</p>
              )}
            />
          </div>

          <div className="sticky bottom-0 bg-white flex items-center justify-center gap-2 py-2 mt-3">
            <SubmitButtons
              loading={disabled}
              disabled={submitDisabled}
              onCancel={handleClose}
            />
          </div>
        </form>
      )}
    </DialogUI>
  );
};
