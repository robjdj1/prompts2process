import type { RocketDesignInput } from "@raccoon-rocket-lab/shared";
import { describe, expect, test } from "vitest";
import { calculateDrag, calculateThrust, simulateFlight } from "../../src/lib/physics";

describe("calculateThrust", () => {
  describe("fuel amount affects burn duration", () => {
    test("more fuel produces longer thrust curve", () => {
      const lowFuel = calculateThrust(10);
      const medFuel = calculateThrust(25);
      const highFuel = calculateThrust(50);
      expect(medFuel.length).toBeGreaterThan(lowFuel.length);
      expect(highFuel.length).toBeGreaterThan(medFuel.length);
    });
  });

  describe("thrust curve shape", () => {
    test("curve starts at zero", () => {
      const curve = calculateThrust(30);
      expect(curve[0]).toBe(0);
    });

    test("curve ends at zero", () => {
      const curve = calculateThrust(30);
      expect(curve[curve.length - 1]).toBe(0);
    });

    test("peak thrust is positive", () => {
      const curve = calculateThrust(30);
      const peak = Math.max(...curve);
      expect(peak).toBeGreaterThan(0);
    });

    test("curve is symmetric (ramps up then down)", () => {
      const curve = calculateThrust(30);
      const midIndex = Math.floor(curve.length / 2);
      const firstHalf = curve.slice(0, midIndex + 1);
      const secondHalf = curve.slice(midIndex).reverse();
      for (let i = 0; i < Math.min(firstHalf.length, secondHalf.length); i++) {
        expect(firstHalf[i]).toBeCloseTo(secondHalf[i], 1);
      }
    });

    test("values increase toward middle of curve", () => {
      const curve = calculateThrust(30);
      const midIndex = Math.floor(curve.length / 2);
      expect(curve[1]).toBeGreaterThan(curve[0]);
      expect(curve[midIndex]).toBeGreaterThan(curve[1]);
    });
  });

  describe("fuel amount affects thrust magnitude", () => {
    test("more fuel produces higher peak thrust", () => {
      const lowPeak = Math.max(...calculateThrust(10));
      const highPeak = Math.max(...calculateThrust(50));
      expect(highPeak).toBeGreaterThan(lowPeak);
    });

    test("more fuel produces greater total impulse", () => {
      const lowImpulse = calculateThrust(10).reduce((sum, v) => sum + v, 0);
      const highImpulse = calculateThrust(50).reduce((sum, v) => sum + v, 0);
      expect(highImpulse).toBeGreaterThan(lowImpulse);
    });
  });

  describe("edge cases", () => {
    test("zero fuel produces single-element zero curve", () => {
      const curve = calculateThrust(0);
      expect(curve).toEqual([0]);
    });

    test("fuel amounts below threshold (1-4) produce single-element zero curve", () => {
      for (const fuel of [1, 2, 3, 4]) {
        const curve = calculateThrust(fuel);
        expect(curve).toEqual([0]);
      }
    });

    test("negative fuel produces single-element zero curve", () => {
      const curve = calculateThrust(-10);
      expect(curve).toEqual([0]);
    });

    test("fuel at threshold (5) produces valid curve with multiple points", () => {
      const curve = calculateThrust(5);
      expect(curve.length).toBeGreaterThan(1);
      expect(curve[0]).toBe(0);
      expect(curve[curve.length - 1]).toBe(0);
    });
  });
});

describe("calculateDrag", () => {
  describe("nose cone aerodynamics", () => {
    test("drag ordering is pointed < rounded < blunt", () => {
      const pointed = calculateDrag(100, "pointed", 3);
      const rounded = calculateDrag(100, "rounded", 3);
      const blunt = calculateDrag(100, "blunt", 3);
      expect(pointed).toBeLessThan(rounded);
      expect(rounded).toBeLessThan(blunt);
    });
  });

  describe("velocity effects (quadratic relationship)", () => {
    test("doubling velocity quadruples drag", () => {
      const baseVelocity = calculateDrag(50, "pointed", 3);
      const doubleVelocity = calculateDrag(100, "pointed", 3);
      expect(doubleVelocity).toBeCloseTo(baseVelocity * 4, 0);
    });

    test("zero velocity produces zero drag", () => {
      expect(calculateDrag(0, "pointed", 3)).toBe(0);
    });

    test("negative velocity produces same drag as positive (magnitude)", () => {
      const positive = calculateDrag(100, "pointed", 3);
      const negative = calculateDrag(-100, "pointed", 3);
      expect(negative).toBe(positive);
    });
  });

  describe("diameter effects (quadratic relationship)", () => {
    test("doubling diameter quadruples drag", () => {
      const baseDiameter = calculateDrag(100, "pointed", 2);
      const doubleDiameter = calculateDrag(100, "pointed", 4);
      expect(doubleDiameter).toBeCloseTo(baseDiameter * 4, 0);
    });

    test("zero diameter produces zero drag", () => {
      expect(calculateDrag(100, "pointed", 0)).toBe(0);
    });
  });

});

describe("simulateFlight", () => {
  const baseDesign: RocketDesignInput = {
    finSize: 5,
    finCount: 3,
    fuelAmount: 30,
    noseCone: "rounded",
    bodyDiameter: 3,
    parachuteSize: 20,
  };

  describe("flight outcome structure", () => {
    test("flight produces valid result with positive metrics and multiple phases", () => {
      const result = simulateFlight(baseDesign);
      expect(result.maxAltitude).toBeGreaterThan(0);
      expect(result.maxVelocity).toBeGreaterThan(0);
      expect(result.flightDuration).toBeGreaterThan(0);
      expect(result.phases.length).toBeGreaterThan(1);
    });
  });

  describe("phase sequence", () => {
    test("starts with pre-launch phase at ground level", () => {
      const result = simulateFlight(baseDesign);
      expect(result.phases[0].phase).toBe("pre-launch");
      expect(result.phases[0].altitude).toBe(0);
      expect(result.phases[0].velocity).toBe(0);
    });

    test("ends with recovery phase at ground level", () => {
      const result = simulateFlight(baseDesign);
      const lastPhase = result.phases[result.phases.length - 1];
      expect(lastPhase.phase).toBe("recovery");
      expect(lastPhase.altitude).toBe(0);
    });
  });

  describe("apogee conditions", () => {
    test("velocity is near zero at apogee", () => {
      const result = simulateFlight(baseDesign);
      const apogee = result.phases.find((p) => p.phase === "apogee");
      expect(apogee).toBeDefined();
      expect(Math.abs(apogee!.velocity)).toBeLessThan(5);
    });

    test("apogee altitude matches max altitude", () => {
      const result = simulateFlight(baseDesign);
      const apogee = result.phases.find((p) => p.phase === "apogee");
      expect(apogee).toBeDefined();
      expect(apogee!.altitude).toBeCloseTo(result.maxAltitude, 0);
    });
  });

  describe("fuel affects altitude", () => {
    test("more fuel produces higher altitude", () => {
      const lowFuel = simulateFlight({ ...baseDesign, fuelAmount: 10 });
      const highFuel = simulateFlight({ ...baseDesign, fuelAmount: 50 });
      expect(highFuel.maxAltitude).toBeGreaterThan(lowFuel.maxAltitude);
    });

    test("zero fuel produces zero altitude throughout flight", () => {
      const result = simulateFlight({ ...baseDesign, fuelAmount: 0 });
      expect(result.maxAltitude).toBe(0);
      expect(result.maxVelocity).toBeLessThanOrEqual(0);
      expect(result.phases[result.phases.length - 1].phase).toBe("recovery");
    });
  });

  describe("nose cone affects altitude", () => {
    test("pointed nose achieves higher altitude than rounded", () => {
      const pointed = simulateFlight({ ...baseDesign, noseCone: "pointed" });
      const rounded = simulateFlight({ ...baseDesign, noseCone: "rounded" });
      expect(pointed.maxAltitude).toBeGreaterThan(rounded.maxAltitude);
    });

    test("rounded nose achieves higher altitude than blunt", () => {
      const rounded = simulateFlight({ ...baseDesign, noseCone: "rounded" });
      const blunt = simulateFlight({ ...baseDesign, noseCone: "blunt" });
      expect(rounded.maxAltitude).toBeGreaterThan(blunt.maxAltitude);
    });
  });

  describe("parachute affects landing speed", () => {
    test("larger parachute produces slower landing", () => {
      const smallChute = simulateFlight({ ...baseDesign, parachuteSize: 10 });
      const largeChute = simulateFlight({ ...baseDesign, parachuteSize: 30 });
      const smallLanding = Math.abs(smallChute.phases[smallChute.phases.length - 1].velocity);
      const largeLanding = Math.abs(largeChute.phases[largeChute.phases.length - 1].velocity);
      expect(largeLanding).toBeLessThan(smallLanding);
    });

    test("landing velocity is negative (descending)", () => {
      const result = simulateFlight(baseDesign);
      const landing = result.phases[result.phases.length - 1].velocity;
      expect(landing).toBeLessThanOrEqual(0);
    });

    test("descent phase velocity triggers parachute visibility", () => {
      const result = simulateFlight(baseDesign);
      const descentPhase = result.phases.find((p) => p.phase === "descent");
      expect(descentPhase).toBeDefined();
      expect(descentPhase!.velocity).toBeLessThan(0);
    });

    test("descent phase velocity equals terminal velocity for parachute size", () => {
      const result = simulateFlight(baseDesign);
      const descentPhase = result.phases.find((p) => p.phase === "descent");
      const expectedTerminalVelocity = -30 / baseDesign.parachuteSize;
      expect(descentPhase!.velocity).toBe(expectedTerminalVelocity);
    });
  });

  describe("stability affects success", () => {
    test("stable design produces successful flight", () => {
      const result = simulateFlight(baseDesign);
      expect(result.success).toBe(true);
    });

    test("unstable design (small fins, large body) fails", () => {
      const unstableDesign = { ...baseDesign, finSize: 1, bodyDiameter: 5 };
      const result = simulateFlight(unstableDesign);
      expect(result.success).toBe(false);
    });

    test("overstable design (huge fins, small body) fails", () => {
      const overstableDesign = { ...baseDesign, finSize: 10, finCount: 4, bodyDiameter: 2 };
      const result = simulateFlight(overstableDesign);
      expect(result.success).toBe(false);
    });
  });

  describe("edge cases", () => {
    test("very small parachute produces fast landing", () => {
      const result = simulateFlight({ ...baseDesign, parachuteSize: 1 });
      const landingSpeed = Math.abs(result.phases[result.phases.length - 1].velocity);
      expect(landingSpeed).toBeGreaterThan(10);
    });

    test("zero parachute treated as minimum size (1)", () => {
      const zeroChute = simulateFlight({ ...baseDesign, parachuteSize: 0 });
      const minChute = simulateFlight({ ...baseDesign, parachuteSize: 1 });
      const zeroLanding = Math.abs(zeroChute.phases[zeroChute.phases.length - 1].velocity);
      const minLanding = Math.abs(minChute.phases[minChute.phases.length - 1].velocity);
      expect(zeroLanding).toBe(minLanding);
    });
  });
});
