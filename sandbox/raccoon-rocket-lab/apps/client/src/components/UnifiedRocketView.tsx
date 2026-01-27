import type { NoseCone, Position, RocketDesignInput } from "@raccoon-rocket-lab/shared";
import styles from "./UnifiedRocketView.module.css";

export type FlightPhase = "idle" | "countdown" | "flight" | "landed";
type VisualPhase =
  | "powered-ascent"
  | "coast"
  | "descent"
  | "recovery"
  | "ignition"
  | "apogee"
  | "pre-launch";

interface UnifiedRocketViewProps {
  design: RocketDesignInput;
  phase: FlightPhase;
  trajectory: Position[];
  currentFrame: number;
  maxAltitude?: number;
}

const SVG_WIDTH = 400;
const SVG_HEIGHT = 600;
const GROUND_HEIGHT = 80;
const TOP_MARGIN = 40;
const ROCKET_SCALE = 1.5;

const STAR_COUNT = 50;
const ROCKET_BASE_OFFSET = 30;
const FIN_OFFSET_MULTIPLIER = 8;
const FIN_Y_OFFSET = 15;
const STAR_ANIMATION_DELAY = 0.1;
const GROUND_EXTENSION = 200;
const NOSE_HEIGHT_BASE = 30;
const LAUNCH_PAD_ALTITUDE_THRESHOLD = 50;
const POWERED_ASCENT_VELOCITY_THRESHOLD = 10;
const DESCENT_VELOCITY_THRESHOLD = 0;

export function scalePosition(
  altitude: number,
  maxAltitude: number,
  viewHeight: number,
  groundHeight: number,
): number {
  const clampedAltitude = Math.max(0, Math.min(altitude, maxAltitude));
  const availableHeight = viewHeight - groundHeight - TOP_MARGIN;
  const groundY = viewHeight - groundHeight;
  const ratio = clampedAltitude / maxAltitude;
  return groundY - ratio * availableHeight;
}

export function getRocketRotation(velocity: number): number {
  return velocity < 0 ? 180 : 0;
}

function getVisualPhase(phase: FlightPhase, velocity: number): VisualPhase {
  if (phase === "idle") return "pre-launch";
  if (phase === "countdown") return "ignition";
  if (phase === "landed") return "recovery";
  if (velocity > POWERED_ASCENT_VELOCITY_THRESHOLD) return "powered-ascent";
  if (velocity < DESCENT_VELOCITY_THRESHOLD) return "descent";
  // Near-zero velocity: coasting at apogee or slow descent
  return velocity >= 0 ? "apogee" : "coast";
}

function getNosePath(
  noseCone: NoseCone,
  bodyWidth: number,
  centerX: number,
  bodyTopY: number,
): string {
  const noseHeight = NOSE_HEIGHT_BASE * ROCKET_SCALE;
  const halfWidth = bodyWidth / 2;
  const topY = bodyTopY - noseHeight;

  switch (noseCone) {
    case "pointed":
      return `M ${centerX} ${topY} L ${centerX + halfWidth} ${bodyTopY} L ${centerX - halfWidth} ${bodyTopY} Z`;
    case "rounded":
      return `M ${centerX - halfWidth} ${bodyTopY} Q ${centerX - halfWidth} ${topY + 10} ${centerX} ${topY} Q ${centerX + halfWidth} ${topY + 10} ${centerX + halfWidth} ${bodyTopY} Z`;
    case "blunt":
      return `M ${centerX - halfWidth} ${bodyTopY} L ${centerX - halfWidth * 0.8} ${topY + 5} L ${centerX + halfWidth * 0.8} ${topY + 5} L ${centerX + halfWidth} ${bodyTopY} Z`;
  }
}

interface Star {
  id: string;
  cx: number;
  cy: number;
  r: number;
  opacity: number;
}

function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return state / 0x7fffffff;
  };
}

function generateStars(): Star[] {
  const random = seededRandom(42);
  const stars: Star[] = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      id: `star-${i}`,
      cx: random() * SVG_WIDTH,
      cy: random() * (SVG_HEIGHT - GROUND_HEIGHT - 100),
      r: random() * 1.5 + 0.5,
      opacity: random() * 0.7 + 0.3,
    });
  }
  return stars;
}

const STARS = generateStars();

export function UnifiedRocketView({
  design,
  phase,
  trajectory,
  currentFrame,
  maxAltitude = 1000,
}: UnifiedRocketViewProps) {
  const { finSize, finCount, noseCone, bodyDiameter, parachuteSize } = design;

  const currentPosition = trajectory[currentFrame] ?? { x: 0, y: 0, time: 0, velocity: 0 };
  const altitude = phase === "idle" || phase === "countdown" ? 0 : currentPosition.y;
  const velocity = currentPosition.velocity;
  const visualPhase = getVisualPhase(phase, velocity);

  const bodyWidth = bodyDiameter * 6 * ROCKET_SCALE;
  const bodyHeight = 100 * ROCKET_SCALE;
  const rocketCenterX = SVG_WIDTH / 2;

  const pixelsPerMeter = (SVG_HEIGHT - GROUND_HEIGHT - TOP_MARGIN) / maxAltitude;
  const rocketBaseY = SVG_HEIGHT - GROUND_HEIGHT - ROCKET_BASE_OFFSET;
  const rocketY = rocketBaseY - altitude * pixelsPerMeter;

  const cameraThreshold = SVG_HEIGHT / 3;
  const cameraOffset = rocketY < cameraThreshold ? cameraThreshold - rocketY : 0;

  const rotation = getRocketRotation(velocity);
  const showExhaust = visualPhase === "powered-ascent" || visualPhase === "ignition";
  const showParachute = visualPhase === "descent" || visualPhase === "recovery";
  const showLaunchPad = altitude < LAUNCH_PAD_ALTITUDE_THRESHOLD;

  const finHeight = finSize * 4 * ROCKET_SCALE;
  const finWidth = finSize * 2.5 * ROCKET_SCALE;

  const fins = Array.from({ length: finCount }, (_, i) => {
    const isLeft = i % 2 === 0;
    const offset = Math.floor(i / 2) * FIN_OFFSET_MULTIPLIER;
    const finX = isLeft ? rocketCenterX - bodyWidth / 2 : rocketCenterX + bodyWidth / 2;
    const finY = rocketBaseY - finHeight - FIN_Y_OFFSET - offset;

    const points = isLeft
      ? `${finX},${finY} ${finX - finWidth},${finY + finHeight} ${finX},${finY + finHeight}`
      : `${finX},${finY} ${finX + finWidth},${finY + finHeight} ${finX},${finY + finHeight}`;

    return (
      <polygon
        key={`fin-${isLeft ? "left" : "right"}-${Math.floor(i / 2)}`}
        data-testid="rocket-fin"
        points={points}
        fill="url(#finGradient)"
        stroke="#C04010"
        strokeWidth="1"
      />
    );
  });

  const accessibilityLabel =
    phase === "idle" || phase === "countdown"
      ? `Rocket on launch pad with ${finCount} fins and ${noseCone} nose cone`
      : `Rocket in flight at ${Math.round(altitude)} meters`;

  return (
    <svg
      viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
      className={styles.svg}
      role="img"
      aria-labelledby="unified-rocket-view-title"
    >
      <title id="unified-rocket-view-title">{accessibilityLabel}</title>

      <defs>
        <linearGradient id="skyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0a0a1a" />
          <stop offset="50%" stopColor="#1a1a3a" />
          <stop offset="100%" stopColor="#2a4a5a" />
        </linearGradient>

        <linearGradient id="groundGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2d5016" />
          <stop offset="100%" stopColor="#1a3a1a" />
        </linearGradient>

        <linearGradient id="bodyGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F0F0F0" />
          <stop offset="50%" stopColor="#C0C0C0" />
          <stop offset="100%" stopColor="#909090" />
        </linearGradient>

        <linearGradient id="noseGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FF8C5A" />
          <stop offset="100%" stopColor="#E05520" />
        </linearGradient>

        <linearGradient id="finGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FF8C5A" />
          <stop offset="100%" stopColor="#E05520" />
        </linearGradient>

        <linearGradient id="nozzleGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#4A5568" />
          <stop offset="100%" stopColor="#1F3F3F" />
        </linearGradient>

        <linearGradient id="exhaustGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FF6B35" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="transparent" />
        </linearGradient>

        <linearGradient id="parachuteGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>

        <linearGradient id="launchPadGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#708090" />
          <stop offset="50%" stopColor="#4A5568" />
          <stop offset="100%" stopColor="#2F4F4F" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width={SVG_WIDTH} height={SVG_HEIGHT} fill="url(#skyGradient)" />

      <g className={styles.stars}>
        {STARS.map((star, index) => (
          <circle
            key={star.id}
            cx={star.cx}
            cy={star.cy}
            r={star.r}
            fill={index % 3 === 0 ? "#FFFACD" : "#FFFFFF"}
            opacity={star.opacity}
            className={styles.star}
            style={{ animationDelay: `${index * STAR_ANIMATION_DELAY}s` }}
          />
        ))}
      </g>

      <g className={styles.ground} transform={`translate(0, ${cameraOffset})`}>
        <rect
          x="0"
          y={SVG_HEIGHT - GROUND_HEIGHT}
          width={SVG_WIDTH}
          height={GROUND_HEIGHT + GROUND_EXTENSION}
          fill="url(#groundGradient)"
        />
        <line
          x1="0"
          y1={SVG_HEIGHT - GROUND_HEIGHT}
          x2={SVG_WIDTH}
          y2={SVG_HEIGHT - GROUND_HEIGHT}
          stroke="#4a7c23"
          strokeWidth="3"
        />

        {showLaunchPad && (
          <g className={styles.launchPad}>
            <rect
              x={rocketCenterX - 60}
              y={SVG_HEIGHT - GROUND_HEIGHT - 10}
              width="120"
              height="12"
              fill="url(#launchPadGradient)"
              stroke="#2F4F4F"
              strokeWidth="1"
            />
            <rect
              x={rocketCenterX - 8}
              y={SVG_HEIGHT - GROUND_HEIGHT - 50}
              width="6"
              height="40"
              fill="#4A5568"
              stroke="#2F4F4F"
              strokeWidth="1"
            />
            <rect
              x={rocketCenterX + 2}
              y={SVG_HEIGHT - GROUND_HEIGHT - 50}
              width="6"
              height="40"
              fill="#4A5568"
              stroke="#2F4F4F"
              strokeWidth="1"
            />
            <rect
              x={rocketCenterX - 40}
              y={SVG_HEIGHT - GROUND_HEIGHT - 35}
              width="80"
              height="5"
              fill="#708090"
              stroke="#2F4F4F"
              strokeWidth="1"
            />
          </g>
        )}
      </g>

      <g className={styles.rocket} transform={`translate(${rocketCenterX}, ${rocketY + cameraOffset})`}>
        {showParachute && (
          <g className={styles.parachute}>
            <path
              d={`M ${-parachuteSize * 2.5} ${-bodyHeight / 2 - 50}
                  Q ${-parachuteSize * 2} ${-bodyHeight / 2 - 90} ${0} ${-bodyHeight / 2 - 100}
                  Q ${parachuteSize * 2} ${-bodyHeight / 2 - 90} ${parachuteSize * 2.5} ${-bodyHeight / 2 - 50}
                  L ${0} ${-bodyHeight / 2 - 20}
                  Z`}
              fill="url(#parachuteGradient)"
              stroke="#B45309"
              strokeWidth="2"
            />
            <line
              x1={-parachuteSize * 2}
              y1={-bodyHeight / 2 - 55}
              x2="0"
              y2={-bodyHeight / 2 - 20}
              stroke="#374151"
              strokeWidth="1.5"
            />
            <line
              x1="0"
              y1={-bodyHeight / 2 - 100}
              x2="0"
              y2={-bodyHeight / 2 - 20}
              stroke="#374151"
              strokeWidth="1.5"
            />
            <line
              x1={parachuteSize * 2}
              y1={-bodyHeight / 2 - 55}
              x2="0"
              y2={-bodyHeight / 2 - 20}
              stroke="#374151"
              strokeWidth="1.5"
            />
          </g>
        )}

        <g transform={`rotate(${rotation}, 0, ${bodyHeight / 2})`}>
          <path
            data-testid="rocket-nose"
            d={getNosePath(noseCone, bodyWidth, 0, -bodyHeight / 2)}
            fill="url(#noseGradient)"
            stroke="#C04010"
            strokeWidth="1.5"
          />

          <rect
            data-testid="rocket-body"
            x={-bodyWidth / 2}
            y={-bodyHeight / 2}
            width={bodyWidth}
            height={bodyHeight}
            fill="url(#bodyGradient)"
            stroke="#707070"
            strokeWidth="1.5"
          />

          <g transform={`translate(${-rocketCenterX}, ${-rocketBaseY + bodyHeight / 2})`}>{fins}</g>

          <polygon
            points={`${-bodyWidth / 4},${bodyHeight / 2} ${bodyWidth / 4},${bodyHeight / 2} ${bodyWidth / 3},${bodyHeight / 2 + 15} ${-bodyWidth / 3},${bodyHeight / 2 + 15}`}
            fill="url(#nozzleGradient)"
            stroke="#1A2F2F"
            strokeWidth="1"
          />

          {showExhaust && (
            <g className={styles.exhaust}>
              <ellipse cx="0" cy={bodyHeight / 2 + 35} rx="12" ry="25" fill="url(#exhaustGradient)" />
              <ellipse
                cx="0"
                cy={bodyHeight / 2 + 30}
                rx="8"
                ry="18"
                fill="#FBBF24"
                opacity="0.8"
                className={styles.exhaustCore}
              />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}
