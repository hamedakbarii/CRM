import { publicRoutes } from "../publicRoutes";

import { User } from "../../enums";

const usePrivateRoutes = () => {
  // const { userType } = useAppSelector(state => state.user)
  const userType = null as User | null;

  switch (userType) {
    default:
      return publicRoutes;
  }
};

export default usePrivateRoutes;
