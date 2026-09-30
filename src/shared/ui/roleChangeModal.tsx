import { useForm } from "react-hook-form";
import { useAppDispatch } from "@/app/store/hooks/useAppDispatch";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { setUserType } from "@/app/store/user";
import {
  localStoragesName,
  User,
  UserLabelEng,
  UserLabelFa,
} from "@/shared/constants/enums";
import {
  IAutoCompleteUIOptions,
  AutocompleteUI,
} from "@/shared/ui/autoCompleteUI";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import localStorageUtils from "@/shared/lib/utils/localStorage";

interface IRoleOption extends IAutoCompleteUIOptions<string, string> {
  userType: User;
}

interface IFormValues {
  role: string;
}

interface RoleChangeModalProps {
  onClose: () => void;
  onAfterSubmit?: () => void;
}

export const RoleChangeModal = ({
  onClose,
  onAfterSubmit,
}: RoleChangeModalProps) => {
  const dispatch = useAppDispatch();
  const { tenants, userInfo, userType } = useAppSelector((state) => state.user);
  const preferences = localStorageUtils.getItem(
    localStoragesName.workPlacePreferencesKey,
  ) as { tenantId?: number; userType?: User } | null;
  const activeTenant =
    tenants?.find((tenant) => tenant.id === preferences?.tenantId) ??
    (tenants?.length === 1 ? tenants[0] : undefined);
  const currentRole = userType ?? preferences?.userType;
  const fallbackRoles = currentRole
    ? [currentRole]
    : (userInfo?.userRoles ?? []);

  const roleOptions: IRoleOption[] = activeTenant?.employeeRoles?.length
    ? activeTenant.employeeRoles.map((role) => {
        const label = role.label.trim().toLocaleLowerCase();
        const roleType =
          label === UserLabelFa[User.Admin] ||
          label === UserLabelEng[User.Admin].toLocaleLowerCase()
            ? User.Admin
            : User.Employee;

        return {
          label: role.label,
          value: `tenant-role-${role.key}`,
          userType: roleType,
        };
      })
    : fallbackRoles
        .filter((role) => role !== User.None)
        .map((role) => ({
          label: UserLabelFa[role],
          value: `user-role-${role}`,
          userType: role,
        }));

  const defaultRole =
    roleOptions.find((option) => option.userType === currentRole)?.value ??
    roleOptions[0]?.value ??
    "";
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<IFormValues>({ defaultValues: { role: defaultRole } });

  const onSubmit = (values: IFormValues) => {
    const selectedRole = roleOptions.find(
      (option) => option.value === values.role,
    );
    if (!selectedRole) return;

    dispatch(setUserType(selectedRole.userType));
    localStorageUtils.setItem(localStoragesName.workPlacePreferencesKey, {
      ...preferences,
      userType: selectedRole.userType,
    });
    onAfterSubmit?.();
    onClose();
  };

  return (
    <DialogUI open title="تغییر نقش" onClose={onClose} maxWidth="xs">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <FormField
          control={control}
          name="role"
          errors={errors}
          renderField={(field) => (
            <AutocompleteUI
              {...field}
              label="نقش"
              required
              selectOption={roleOptions}
              value={
                roleOptions.find((option) => option.value === field.value) ??
                null
              }
              onChange={(option) => field.onChange(option?.value ?? "")}
            />
          )}
        />
        <SubmitButtons
          loading={isSubmitting}
          disabled={!roleOptions.length}
          onCancel={onClose}
        />
      </form>
    </DialogUI>
  );
};
