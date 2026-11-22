import { useContext } from "react";

import { VoipContext } from "./VoipProvider";

const useVoip = () => {
  const context = useContext(VoipContext);
  if (!context) {
    throw new Error("useVoip must be used within a VoipProvider");
  }
  return context;
};

export { useVoip };
