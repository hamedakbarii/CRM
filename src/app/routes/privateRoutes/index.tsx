import { useAppSelector } from "@/app/store/hooks/useAppSelector";

import { User } from "@/shared/constants/enums";
import { adminRoutes } from "./admin";
import { employeeRoutes } from "./employee";
import { customerRoutes } from "./customer";
import { publicRoutes } from "../publicRoutes";

const usePrivateRoutes = () => {
  const { userType } = useAppSelector((state) => state.user);

  console.log("userType", userType);

  switch (userType) {
    case User.Admin:
      return adminRoutes;
    case User.Employee:
    case User.Suport:
      return employeeRoutes;
    case User.Customer:
      return customerRoutes;
    case User.SuperAdmin:
      return adminRoutes;
    default:
      return publicRoutes;
  }
};

export default usePrivateRoutes;
