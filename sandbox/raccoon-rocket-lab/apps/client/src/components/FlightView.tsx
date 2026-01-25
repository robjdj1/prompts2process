import type { Position, RocketDesignInput } from "@raccoon-rocket-lab/shared";
import { useEffect, useRef } from "react";

type VisualPhase =
  | "powered-ascent"
  | "coast"
  | "descent"
  | "recovery"
  | "flight"
  | "ignition"
  | "apogee"
  | "pre-launch";

interface FlightViewProps {
  trajectory: Position[];
  currentFrame: number;
  phase: VisualPhase;
  design: RocketDesignInput;
  maxAltitude: number;
}

const CANVAS_WIDTH = 400;
const CANVAS_HEIGHT = 600;
const GROUND_HEIGHT = 50;
const TOP_MARGIN = 50;

export function scalePosition(
  altitude: number,
  maxAltitude: number,
  canvasHeight: number,
  groundHeight: number,
): number {
  const clampedAltitude = Math.max(0, Math.min(altitude, maxAltitude));
  const availableHeight = canvasHeight - groundHeight - TOP_MARGIN;
  const groundY = canvasHeight - groundHeight;
  const ratio = clampedAltitude / maxAltitude;

  return groundY - ratio * availableHeight;
}

export function getRocketRotation(velocity: number): number {
  return velocity < 0 ? Math.PI : 0;
}

function drawSky(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#0f0c29");
  gradient.addColorStop(0.5, "#302b63");
  gradient.addColorStop(1, "#24243e");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

function drawGround(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  groundHeight: number,
) {
  ctx.fillStyle = "#2d5016";
  ctx.fillRect(0, height - groundHeight, width, groundHeight);

  // Grass line
  ctx.strokeStyle = "#4a7c23";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, height - groundHeight);
  ctx.lineTo(width, height - groundHeight);
  ctx.stroke();
}

function drawRocket(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rotation: number,
  design: RocketDesignInput,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);

  const bodyHeight = 40;
  const bodyWidth = design.bodyDiameter * 3;

  // Rocket body
  ctx.fillStyle = "#e0e0e0";
  ctx.fillRect(-bodyWidth / 2, -bodyHeight / 2, bodyWidth, bodyHeight);

  // Nose cone
  ctx.fillStyle = "#ff6b35";
  ctx.beginPath();
  if (design.noseCone === "pointed") {
    ctx.moveTo(0, -bodyHeight / 2 - 15);
    ctx.lineTo(-bodyWidth / 2, -bodyHeight / 2);
    ctx.lineTo(bodyWidth / 2, -bodyHeight / 2);
  } else if (design.noseCone === "rounded") {
    ctx.arc(0, -bodyHeight / 2, bodyWidth / 2, Math.PI, 0);
  } else {
    ctx.rect(-bodyWidth / 2, -bodyHeight / 2 - 8, bodyWidth, 8);
  }
  ctx.closePath();
  ctx.fill();

  // Fins
  ctx.fillStyle = "#ff6b35";
  const finWidth = design.finSize * 2;
  const finHeight = design.finSize * 3;

  for (let i = 0; i < design.finCount; i++) {
    const angle = (i / design.finCount) * Math.PI - Math.PI / 2;
    const finX = Math.cos(angle) * (bodyWidth / 2 + 2);

    ctx.beginPath();
    ctx.moveTo(finX, bodyHeight / 2);
    ctx.lineTo(finX + (finX > 0 ? finWidth : -finWidth), bodyHeight / 2 + finHeight);
    ctx.lineTo(finX, bodyHeight / 2 + finHeight);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function drawParachute(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);

  // Parachute canopy
  ctx.fillStyle = "#ff9f1c";
  ctx.beginPath();
  ctx.arc(0, -30, size * 2, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // Strings
  ctx.strokeStyle = "#333";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-size * 2, -30);
  ctx.lineTo(0, 0);
  ctx.moveTo(size * 2, -30);
  ctx.lineTo(0, 0);
  ctx.moveTo(0, -30);
  ctx.lineTo(0, 0);
  ctx.stroke();

  ctx.restore();
}

function drawExhaust(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);

  // Flame
  const gradient = ctx.createLinearGradient(0, 0, 0, 30);
  gradient.addColorStop(0, "#ff6b35");
  gradient.addColorStop(0.5, "#ffa500");
  gradient.addColorStop(1, "rgba(255, 165, 0, 0)");

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.quadraticCurveTo(0, 40, 8, 0);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function FlightView({
  trajectory,
  currentFrame,
  phase,
  design,
  maxAltitude,
}: FlightViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear and draw background
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    drawSky(ctx, CANVAS_WIDTH, CANVAS_HEIGHT);
    drawGround(ctx, CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_HEIGHT);

    // Get current position
    const position = trajectory[currentFrame];
    if (!position) return;

    const rocketX = CANVAS_WIDTH / 2;
    const rocketY = scalePosition(position.y, maxAltitude, CANVAS_HEIGHT, GROUND_HEIGHT);
    const rotation = getRocketRotation(position.velocity);

    // Draw parachute during descent/recovery
    if (phase === "descent" || phase === "recovery") {
      drawParachute(ctx, rocketX, rocketY - 20, design.parachuteSize);
    }

    // Draw rocket
    drawRocket(ctx, rocketX, rocketY, rotation, design);

    // Draw exhaust during powered flight
    if (phase === "powered-ascent" || phase === "ignition") {
      drawExhaust(ctx, rocketX, rocketY + 20);
    }
  }, [trajectory, currentFrame, phase, design, maxAltitude]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      role="img"
      aria-label="Rocket flight animation"
      style={{
        border: "2px solid #333",
        borderRadius: "8px",
      }}
    />
  );
}
