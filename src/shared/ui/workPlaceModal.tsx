/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import { z } from "zod";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ErrorMessage } from "@hookform/error-message";

import { getUserDetail } from "../services";
import { useAppDispatch } from "@/app/store/hooks/useAppDispatch";
import { logout, setUserInfo, setUserType } from "@/app/store/user";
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
  userType?: User | null;
  onAfterSubmit?: () => void;
  onClose: () => void;
}

const WorkPlaceSchema = z.object({
  userType: z.enum(User),
});

type IForm = z.infer<typeof WorkPlaceSchema>;

export const WorkPlaceModal = ({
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

      if (userInfo) return setShowModal(true);

      const { data } = await getUserDetail();

      if (!data) {
        handleClose();

        return null;
      }

      dispatch(setUserInfo(data));

      const { userRoles } = data;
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

  return (
    <DialogUI open title="انتخاب محل کار" onClose={handleClose} maxWidth="xs">
      {isLoadingUserData ? (
        <div className="min-h-50 flex items-center justify-center">
          <ICONS.Loader className="size-8 animate-spin" />
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
          {userRolesOptions.length > 0 && (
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
              disabled={disabled}
              onCancel={handleClose}
            />
          </div>
        </form>
      )}
    </DialogUI>
  );
};
