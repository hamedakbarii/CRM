import { useState } from "react";
import { useAppDispatch } from "@/app/store/hooks/useAppDispatch";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import {
  login,
  setUserInfo,
  setUserRoles,
  setUserType,
} from "@/app/store/user";
import {
  localStoragesName,
  User,
  UserLabelFa,
  getUserTypeFromRoleLabel,
} from "@/shared/constants/enums";
import {
  IAutoCompleteUIOptions,
  AutocompleteUI,
} from "@/shared/ui/autoCompleteUI";
import { DialogUI } from "@/shared/ui/dialogUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import localStorageUtils from "@/shared/lib/utils/localStorage";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getUserDetail } from "@/shared/services";
import { getTeanantDetails } from "@/features/auth/services";

interface IRoleOption extends IAutoCompleteUIOptions<string, string> {
  userType: User;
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
  const {
    tenants,
    userInfo,
    userType,
    userRoles: storedUserRoles,
  } = useAppSelector((state) => state.user);
  const preferences = localStorageUtils.getItem(
    localStoragesName.workPlacePreferencesKey,
  ) as { tenantId?: number; userType?: User } | null;
  const currentRole = userType ?? preferences?.userType;

  const tenantOptions: IAutoCompleteUIOptions<string, number>[] = (
    tenants ?? []
  ).map((tenant) => ({ label: tenant.name, value: tenant.id }));

  const [selectedTenantId, setSelectedTenantId] = useState<number | null>(() => {
    const list = tenants ?? [];
    const savedTenantId = preferences?.tenantId;

    if (
      savedTenantId !== undefined &&
      list.some((tenant) => tenant.id === savedTenantId)
    ) {
      return savedTenantId;
    }

    return list[0]?.id ?? null;
  });

  const selectedTenant = tenants?.find(
    (tenant) => tenant.id === selectedTenantId,
  );

  // برچسب نقش‌های مرکز، برای نقش‌های عددی بدون معادل در enum کاربر
  const employeeRoleLabelByKey = new Map<number, string>();
  tenants?.forEach((tenant) => {
    tenant.employeeRoles?.forEach((role) => {
      if (!employeeRoleLabelByKey.has(role.key)) {
        employeeRoleLabelByKey.set(role.key, role.label);
      }
    });
  });

  // نقش‌های واقعی کاربر طبق پاسخ سرور؛ نقش فعلی ذخیره‌شده اگر جزو آن‌ها نباشد
  // نباید به‌عنوان گزینه اضافه شود (مثلاً نقش ادمینِ پیش‌فرض برای سوپر ادمین).
  const userRoleList = Array.from(
    new Set<number>([
      ...(userInfo?.userRoles ?? []),
      ...(storedUserRoles ?? []),
    ]),
  ).filter((role) => role !== User.None);

  const fallbackRoles = userRoleList.length
    ? userRoleList
    : currentRole
      ? [currentRole]
      : [];

  // نقش‌های هر مرکز جداگانه از employeeRoles همان مرکز خوانده می‌شود
  const roleOptions: IRoleOption[] = selectedTenant?.employeeRoles?.length
    ? selectedTenant.employeeRoles
        .filter((role) => {
          if (!userRoleList.length) return true;
          const mappedUserType =
            getUserTypeFromRoleLabel(role.label) ?? User.Employee;
          return (
            userRoleList.includes(role.key) ||
            userRoleList.includes(mappedUserType)
          );
        })
        .map((role) => ({
          label: role.label,
          value: `tenant-${selectedTenant.id}-role-${role.key}`,
          userType: getUserTypeFromRoleLabel(role.label) ?? User.Employee,
        }))
    : fallbackRoles.map((role) => ({
        label:
          UserLabelFa[role] ??
          employeeRoleLabelByKey.get(role) ??
          `نقش ${role}`,
        value: `user-role-${role}`,
        userType: role as User,
      }));

  const preferredRoleValue =
    roleOptions.find((option) => option.userType === currentRole)?.value ??
    roleOptions[0]?.value ??
    "";

  const [pickedRoleValue, setPickedRoleValue] = useState("");
  // اگر نقش انتخاب‌شده مربوط به مرکز دیگری باشد، نقش معتبر این مرکز انتخاب می‌شود
  const roleValue =
    pickedRoleValue &&
    roleOptions.some((option) => option.value === pickedRoleValue)
      ? pickedRoleValue
      : preferredRoleValue;

  const { isPending, onSubmit } = useAbortableCall(
    async () => {
      const selectedRole = roleOptions.find(
        (option) => option.value === roleValue,
      );
      if (!selectedRole) return;

      const targetTenantId = selectedTenantId ?? undefined;
      const isTenantChanged =
        Boolean(tenants?.length) &&
        targetTenantId !== undefined &&
        targetTenantId !== preferences?.tenantId;

      if (isTenantChanged) {
        const tenantToken = await getTeanantDetails(targetTenantId);
        if (!tenantToken?.token) return;

        dispatch(login(tenantToken));

        const { data } = await getUserDetail();
        if (data) {
          dispatch(setUserInfo(data));
          dispatch(setUserRoles(data.userRoles));
        }
      }

      dispatch(setUserType(selectedRole.userType));
      localStorageUtils.setItem(localStoragesName.workPlacePreferencesKey, {
        ...preferences,
        tenantId: targetTenantId ?? preferences?.tenantId,
        userType: selectedRole.userType,
      });
      onAfterSubmit?.();
      onClose();
    },
    undefined,
    (error) => console.error("ROLE_CHANGE_ERROR", error),
  );

  const submitDisabled =
    isPending ||
    !roleOptions.length ||
    (tenantOptions.length > 0 && selectedTenantId === null);

  return (
    <DialogUI open title="تغییر نقش" onClose={onClose} maxWidth="xs">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit({});
        }}
        className="space-y-3"
      >
        {tenantOptions.length > 0 && (
          <AutocompleteUI
            label="مرکز"
            required
            disabled={isPending}
            selectOption={tenantOptions}
            value={
              tenantOptions.find(
                (option) => option.value === selectedTenantId,
              ) ?? null
            }
            onChange={(option) => {
              setSelectedTenantId(option?.value ?? null);
              setPickedRoleValue("");
            }}
          />
        )}

        <AutocompleteUI
          label="نقش"
          required
          disabled={isPending}
          selectOption={roleOptions}
          value={
            roleOptions.find((option) => option.value === roleValue) ?? null
          }
          onChange={(option) => setPickedRoleValue(option?.value ?? "")}
        />

        <SubmitButtons
          loading={isPending}
          disabled={submitDisabled}
          onCancel={onClose}
        />
      </form>
    </DialogUI>
  );
};
