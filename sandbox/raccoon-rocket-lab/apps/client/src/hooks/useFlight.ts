import type { Position, RocketDesignInput } from "@raccoon-rocket-lab/shared";
import { useCallback, useEffect, useRef, useState } from "react";
import { simulateFlight } from "../lib/physics";
import { generateTrajectory } from "../lib/trajectory";

type FlightPhase = "idle" | "countdown" | "flight" | "landed";

const COUNTDOWN_START = 3;
const COUNTDOWN_INTERVAL_MS = 1000;
const LAUNCH_DELAY_MS = 500;
const ANIMATION_FPS = 60;
const ANIMATION_INTERVAL_MS = 1000 / ANIMATION_FPS;
const PLAYBACK_SPEED = 1.5;

interface FlightResult {
  maxAltitude: number;
  maxVelocity: number;
  flightDuration: number;
  success: boolean;
}

interface FlightState {
  phase: FlightPhase;
  countdown: number | null;
  trajectory: Position[];
  currentFrame: number;
  result: FlightResult | null;
}

const initialState: FlightState = {
  phase: "idle",
  countdown: null,
  trajectory: [],
  currentFrame: 0,
  result: null,
};

export function useFlight() {
  const [state, setState] = useState<FlightState>(initialState);
  const designRef = useRef<RocketDesignInput | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const animationTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const launchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (countdownTimerRef.current !== null) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    if (animationTimerRef.current !== null) {
      clearInterval(animationTimerRef.current);
      animationTimerRef.current = null;
    }
    if (launchTimeoutRef.current !== null) {
      clearTimeout(launchTimeoutRef.current);
      launchTimeoutRef.current = null;
    }
  }, []);

  const startFlight = useCallback(
    (design: RocketDesignInput) => {
      designRef.current = design;
      clearTimers();

      setState((prev) => ({
        ...prev,
        phase: "countdown",
        countdown: COUNTDOWN_START,
        trajectory: [],
        currentFrame: 0,
        result: null,
      }));

      let count = COUNTDOWN_START;
      const launchFlight = () => {
        const simResult = simulateFlight(design);
        const trajectory = generateTrajectory(simResult.phases, simResult.flightDuration);

        setState((prev) => ({
          ...prev,
          phase: "flight",
          countdown: null,
          trajectory,
          currentFrame: 0,
          result: {
            maxAltitude: simResult.maxAltitude,
            maxVelocity: simResult.maxVelocity,
            flightDuration: simResult.flightDuration,
            success: simResult.success,
          },
        }));

        let animationTime = 0;
        animationTimerRef.current = setInterval(() => {
          animationTime += ANIMATION_INTERVAL_MS * PLAYBACK_SPEED;
          const targetFrame = Math.floor(animationTime / ANIMATION_INTERVAL_MS);

          setState((prev) => {
            if (targetFrame >= prev.trajectory.length) {
              if (animationTimerRef.current !== null) {
                clearInterval(animationTimerRef.current);
                animationTimerRef.current = null;
              }
              return { ...prev, phase: "landed", currentFrame: prev.trajectory.length - 1 };
            }
            return { ...prev, currentFrame: targetFrame };
          });
        }, ANIMATION_INTERVAL_MS);
      };

      countdownTimerRef.current = setInterval(() => {
        count--;
        if (count > 0) {
          setState((prev) => ({ ...prev, countdown: count }));
        } else if (count === 0) {
          setState((prev) => ({ ...prev, countdown: 0 }));
          if (countdownTimerRef.current !== null) {
            clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
          }
          launchTimeoutRef.current = setTimeout(launchFlight, LAUNCH_DELAY_MS);
        }
      }, COUNTDOWN_INTERVAL_MS);
    },
    [clearTimers],
  );

  const reset = useCallback(() => {
    clearTimers();
    designRef.current = null;
    setState(initialState);
  }, [clearTimers]);

  const getCurrentPosition = useCallback((): Position | null => {
    if (state.trajectory.length === 0) {
      return null;
    }
    return state.trajectory[state.currentFrame] ?? null;
  }, [state.trajectory, state.currentFrame]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  return {
    phase: state.phase,
    countdown: state.countdown,
    trajectory: state.trajectory,
    currentFrame: state.currentFrame,
    result: state.result,
    startFlight,
    reset,
    getCurrentPosition,
  };
}
