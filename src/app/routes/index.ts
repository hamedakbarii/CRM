import usePrivateRoutes from "./privateRoutes";
import { publicRoutes } from "./publicRoutes";

const useRoutesDefinition = () => {
  const routesDefinition = {
    public: publicRoutes,
    private: usePrivateRoutes(),
  };

  return { routesDefinition };
};

export default useRoutesDefinition;
