/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";

import { DialogUI } from "@/shared/ui/dialogUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";

import { getAllTenants } from "../../services";
import { superAdminLogin } from "@/features/auth/services";

import { useAppDispatch } from "@/app/store/hooks/useAppDispatch";
import {
  login,
  logout,
  setUserInfo,
  setUserRoles,
  setUserType,
} from "@/app/store/user";
import { User } from "@/shared/constants/enums";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getUserDetail } from "@/shared/services";
import { saveWorkPlacePrefs } from "@/shared/lib/helper/workPlacePreferences";

export default function ShowAllTenantsModal({
  onClose,
  onAfterSubmit,
}: {
  onClose: () => void;
  onAfterSubmit?: () => void;
}) {
  const dispatch = useAppDispatch();

  const [tenantOptions, setTenantOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [selectedTenantId, setSelectedTenantId] = useState<number | null>(null);

  const loadTenantOptions = async () => {
    try {
      const response = await getAllTenants();
      const list = response?.data?.list ?? [];

      setTenantOptions(
        list.map((tenant: any) => ({
          label: tenant.name,
          value: tenant.id,
        })),
      );
    } catch (err) {
      console.error("Failed to load tenants", err);
      setTenantOptions([]);
    }
  };

  useEffect(() => {
    loadTenantOptions();
  }, []);

  const handleCancel = () => {
    dispatch(logout());
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(async () => {
    if (selectedTenantId === null) return;

    try {
      const response = await superAdminLogin(selectedTenantId);
      const jwtToke = response?.data?.jwtToke;

      if (!jwtToke?.token) {
        dispatch(logout());
        onClose();
        return;
      }

      dispatch(login(jwtToke));

      const { data } = await getUserDetail();

      if (!data) {
        dispatch(logout());
        onClose();
        return;
      }

      dispatch(setUserInfo(data));
      dispatch(setUserRoles(data.userRoles));

      // نقش فعال باید از نقش‌های واقعی سرور انتخاب شود؛ نه ادمینِ ثابت.
      const serverRoleKeys = [
        ...((response?.data?.roles ?? []) as { key: number }[]).map(
          (role) => role.key,
        ),
        ...(data.userRoles ?? []),
      ].filter((role): role is number => typeof role === "number");

      const activeUserType = serverRoleKeys.includes(User.SuperAdmin)
        ? User.SuperAdmin
        : serverRoleKeys.includes(User.Admin)
          ? User.Admin
          : (serverRoleKeys[0] as User | undefined) ?? User.Admin;

      dispatch(setUserType(activeUserType));

      const selectedTenant = tenantOptions.find(
        (option) => option.value === selectedTenantId,
      );
      saveWorkPlacePrefs({
        tenantId: selectedTenantId,
        tenantName: selectedTenant?.label,
        userType: activeUserType,
      });

      onAfterSubmit?.();
      onClose();
    } catch (err) {
      console.error(err);
      dispatch(logout());
      onClose();
    }
  });

  return (
    <DialogUI onClose={handleCancel} open title="انتخاب مرکز" maxWidth="sm">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit({});
        }}
      >
        <div className="p-4">
          <AutocompleteUI
            label="مرکز"
            required
            selectOption={tenantOptions}
            value={
              tenantOptions.find((o) => o.value === selectedTenantId) ?? null
            }
            onChange={(o) => setSelectedTenantId(o?.value ?? null)}
            disabled={isPending}
          />
        </div>

        <SubmitButtons
          loading={isPending}
          disabled={isPending || selectedTenantId === null}
          onCancel={handleCancel}
        />
      </form>
    </DialogUI>
  );
}
