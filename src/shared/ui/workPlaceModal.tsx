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
      normalizedLabel === UserLabelFa[User.Admin] ||
      normalizedLabel === UserLabelEng[User.Admin].toLocaleLowerCase();

    return {
      label: role.label,
      value: isAdminRole ? User.Admin : User.Employee,
    };
  });
};

export const WorkPlaceModal = ({
  tenants,
  // roles,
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
  const [tenantSelected, setTenantSelected] = useState(!tenants?.length);

  const handleClose = () => {
    if (userInfo) return onClose();

    dispatch(logout());
    onClose();
  };

  const handleRedirect = () => {
    return onClose();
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
        setUserRolesOptions(normalizeRoleOptions(userInfo.userRoles));
        setShowModal(true);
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

      // If only 1 role and no centers, skip modal and redirect
      if (!hasMultipleRoles) {
        dispatch(setUserType(userRoles[0]));
        saveWorkPlacePrefs({ userType: userRoles[0] });
        onAfterSubmit?.();
        handleRedirect();
        return;
      }

      // Otherwise, show modal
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
      if (tenants?.length && !tenantSelected) {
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
          setTenantSelected(true);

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

          if (data.userRoles.length === 1) {
            dispatch(setUserType(data.userRoles[0]));
            saveWorkPlacePrefs({
              tenantId: selectedTenantId!,
              userType: data.userRoles[0],
            });
            onAfterSubmit?.();
            handleRedirect();
            return;
          }

          setValue("userType", data.userRoles[0]);
          setUserRolesOptions(normalizeRoleOptions(data.userRoles));
          return;
        } catch (error) {
          console.error(error);
          handleClose();
          return;
        }
      }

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

  const isTenantSelection = Boolean(tenants?.length) && !tenantSelected;
  const isTenantMissing = isTenantSelection && selectedTenantId === null;
  const isUserTypeMissing = !selectedUserType;

  const submitDisabled = disabled || isTenantMissing || isUserTypeMissing;
  // const isTenantSelection = Boolean(tenants?.length) && !tenantSelected;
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
