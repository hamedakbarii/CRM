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
  IUserLabelFa,
  localStoragesName,
  User,
  UserLabelFa,
} from "@/shared/constants/enums";
import { ICONS } from "@/shared/constants/icons";
import localStorageUtils from "../lib/utils/localStorage";

interface WorkPlaceModalProps {
  tenants?: ILoginResponse["tenants"];
  userType?: User | null;
  onAfterSubmit?: () => void;
  onClose: () => void;
}

const WorkPlaceSchema = z.object({
  userType: z.enum(User),
});

type IForm = z.infer<typeof WorkPlaceSchema>;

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
  } = useForm<IForm>({
    defaultValues: {
      userType: userType ?? User.None,
    },
    resolver: zodResolver(WorkPlaceSchema),
  });
  const dispatch = useAppDispatch();
  const { userInfo, userRoles } = useAppSelector((s) => s.user);

  const [isLoadingUserData, setIsLoadingUserData] = useState(false);
  const [userRolesOptions, setUserRolesOptions] = useState<
    IAutoCompleteUIOptions<IUserLabelFa, User>[]
  >(
    userRoles
      ? userRoles.map((r) => ({ label: UserLabelFa[r], value: r }))
      : [],
  );

  const [showModal, setShowModal] = useState<boolean>(false);
  const [selectedTenantId, setSelectedTenantId] = useState<number | null>(null);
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
        return;
      }

      if (userInfo) return setShowModal(true);

      const { data } = await getUserDetail();

      if (!data) {
        handleClose();

        return null;
      }

      dispatch(setUserInfo(data));

      const { userRoles } = data;
      dispatch(setUserRoles(userRoles));
      const hasMultipleRoles = userRoles.length > 1;

      // If only 1 role and no centers, skip modal and redirect
      if (!hasMultipleRoles) {
        dispatch(setUserType(userRoles[0]));

        // handleRedirect();
        return;
      }

      // Otherwise, show modal
      setShowModal(true);

      // Populate form
      const userRolesOptions =
        userRoles.map((r) => ({
          label: UserLabelFa[r],
          value: r,
        })) || [];

      if (!userType) setValue("userType", userRoles[0]);
      setUserRolesOptions(userRolesOptions);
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

          if (data.userRoles.length === 1) {
            dispatch(setUserType(data.userRoles[0]));
            onAfterSubmit?.();
            handleRedirect();
            return;
          }

          setValue("userType", data.userRoles[0]);
          setUserRolesOptions(
            data.userRoles.map((role) => ({
              label: UserLabelFa[role],
              value: role,
            })),
          );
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
      dispatch(setUserType(values.userType));

      if (onAfterSubmit) onAfterSubmit();
      handleRedirect();
    },
  );

  if (!showModal) return null;

  const disabled = isLoading || isLoadingUserData;
  const isTenantSelection = Boolean(tenants?.length) && !tenantSelected;
  const tenantOptions: IAutoCompleteUIOptions<string, number>[] =
    tenants?.map((tenant) => ({ label: tenant.name, value: tenant.id })) ?? [];

  return (
    <DialogUI
      open
      title={isTenantSelection ? "انتخاب مرکز" : "انتخاب محل کار"}
      onClose={handleClose}
      maxWidth="xs"
    >
      {isLoadingUserData ? (
        <div className="min-h-50 flex items-center justify-center">
          <ICONS.Loader className="size-8 animate-spin" />
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
          {isTenantSelection && (
            <AutocompleteUI
              disabled={disabled}
              label="مرکز"
              selectOption={tenantOptions}
              value={
                tenantOptions.find(
                  (option) => option.value === selectedTenantId,
                ) ?? null
              }
              onChange={(option) => setSelectedTenantId(option?.value ?? null)}
            />
          )}
          {!isTenantSelection && userRolesOptions.length > 0 && (
            <div className="space-y-1!">
              <Controller
                control={control}
                name="userType"
                render={({ field }) => (
                  <AutocompleteUI
                    {...field}
                    disabled={disabled}
                    label="نقش"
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
          )}

          <div className="sticky bottom-0 bg-white flex items-center justify-center gap-2 py-2 mt-3">
            <SubmitButtons
              loading={disabled}
              disabled={
                disabled || (isTenantSelection && selectedTenantId === null)
              }
              onCancel={handleClose}
            />
          </div>
        </form>
      )}
    </DialogUI>
  );
};
