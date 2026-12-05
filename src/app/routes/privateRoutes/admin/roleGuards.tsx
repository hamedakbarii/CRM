import { ReactNode } from "react";
import { Navigate } from "react-router-dom";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { User } from "@/shared/constants/enums";

interface RoleGuardProps {
  allowedUserTypes: User[];
  children: ReactNode;
}

/**
 * فقط نقش‌های مشخص‌شده به محتوای مسیر دسترسی دارند.
 * سایر نقش‌ها در صورت ورود مستقیم به آدرس، به میزکار هدایت می‌شوند.
 */
const RoleGuard = ({ allowedUserTypes, children }: RoleGuardProps) => {
  const userType = useAppSelector((state) => state.user.userType);

  if (userType === undefined || !allowedUserTypes.includes(userType)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const SuperAdminOnly = ({ children }: { children: ReactNode }) => (
  <RoleGuard allowedUserTypes={[User.SuperAdmin]}>{children}</RoleGuard>
);

const AdminOnly = ({ children }: { children: ReactNode }) => (
  <RoleGuard allowedUserTypes={[User.Admin]}>{children}</RoleGuard>
);

export { RoleGuard, SuperAdminOnly, AdminOnly };
