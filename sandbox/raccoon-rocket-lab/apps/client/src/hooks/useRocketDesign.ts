import type { RocketDesignInput } from "@raccoon-rocket-lab/shared";
import { useCallback, useState } from "react";

const defaultDesign: RocketDesignInput = {
  finSize: 5,
  finCount: 4,
  fuelAmount: 30,
  noseCone: "pointed",
  bodyDiameter: 3,
  parachuteSize: 20,
};

export function useRocketDesign() {
  const [design, setDesign] = useState<RocketDesignInput>(defaultDesign);

  const updateDesign = useCallback((partial: Partial<RocketDesignInput>) => {
    setDesign((prev) => ({ ...prev, ...partial }));
  }, []);

  const resetDesign = useCallback(() => {
    setDesign(defaultDesign);
  }, []);

  return { design, updateDesign, resetDesign };
}
