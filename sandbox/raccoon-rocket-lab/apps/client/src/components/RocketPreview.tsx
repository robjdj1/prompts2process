import type { NoseCone, RocketDesignInput } from "@raccoon-rocket-lab/shared";

interface RocketPreviewProps {
  design: RocketDesignInput;
}

const SCALE = 10; // 10px per cm
const SVG_WIDTH = 120;
const SVG_HEIGHT = 300;

function getNosePath(noseCone: NoseCone, bodyWidth: number, centerX: number): string {
  const noseHeight = 40;
  const halfWidth = bodyWidth / 2;
  const topY = 20;
  const bottomY = topY + noseHeight;

  switch (noseCone) {
    case "pointed":
      return `M ${centerX} ${topY} L ${centerX + halfWidth} ${bottomY} L ${centerX - halfWidth} ${bottomY} Z`;
    case "rounded":
      return `M ${centerX - halfWidth} ${bottomY} Q ${centerX - halfWidth} ${topY + 10} ${centerX} ${topY} Q ${centerX + halfWidth} ${topY + 10} ${centerX + halfWidth} ${bottomY} Z`;
    case "blunt":
      return `M ${centerX - halfWidth} ${bottomY} L ${centerX - halfWidth * 0.8} ${topY + 5} L ${centerX + halfWidth * 0.8} ${topY + 5} L ${centerX + halfWidth} ${bottomY} Z`;
  }
}

export function RocketPreview({ design }: RocketPreviewProps) {
  const { finSize, finCount, noseCone, bodyDiameter } = design;

  const bodyWidth = bodyDiameter * SCALE;
  const bodyHeight = 150;
  const centerX = SVG_WIDTH / 2;
  const bodyTopY = 60;
  const bodyBottomY = bodyTopY + bodyHeight;

  const finHeight = finSize * 5;
  const finWidth = finSize * 3;

  const fins = Array.from({ length: finCount }, (_, i) => {
    const isLeft = i % 2 === 0;
    const offset = Math.floor(i / 2) * 10;
    const finX = isLeft ? centerX - bodyWidth / 2 - finWidth : centerX + bodyWidth / 2;
    const finY = bodyBottomY - finHeight - 20 - offset;
    const side = isLeft ? "left" : "right";
    const position = Math.floor(i / 2);

    return (
      <polygon
        key={`fin-${side}-${position}`}
        data-testid="rocket-fin"
        points={
          isLeft
            ? `${finX + finWidth},${finY} ${finX},${finY + finHeight} ${finX + finWidth},${finY + finHeight}`
            : `${finX},${finY} ${finX + finWidth},${finY + finHeight} ${finX},${finY + finHeight}`
        }
        fill="#6b7280"
        stroke="#374151"
        strokeWidth="1"
      />
    );
  });

  return (
    <svg
      viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
      style={{
        border: "1px solid #e5e7eb",
        borderRadius: "0.5rem",
        backgroundColor: "#f9fafb",
        maxWidth: "100%",
        maxHeight: "100%",
        width: "auto",
        height: "auto",
      }}
      role="img"
      aria-labelledby="rocket-preview-title"
    >
      <title id="rocket-preview-title">
        Rocket preview showing {finCount} fins with {noseCone} nose cone
      </title>
      {/* Nose cone */}
      <path
        data-testid="rocket-nose"
        d={getNosePath(noseCone, bodyWidth, centerX)}
        fill="#dc2626"
        stroke="#b91c1c"
        strokeWidth="1"
      />

      {/* Body */}
      <rect
        data-testid="rocket-body"
        x={centerX - bodyWidth / 2}
        y={bodyTopY}
        width={bodyWidth}
        height={bodyHeight}
        fill="#e5e7eb"
        stroke="#9ca3af"
        strokeWidth="1"
      />

      {/* Fins */}
      {fins}

      {/* Engine nozzle */}
      <polygon
        points={`${centerX - bodyWidth / 4},${bodyBottomY} ${centerX + bodyWidth / 4},${bodyBottomY} ${centerX + bodyWidth / 3},${bodyBottomY + 20} ${centerX - bodyWidth / 3},${bodyBottomY + 20}`}
        fill="#374151"
        stroke="#1f2937"
        strokeWidth="1"
      />
    </svg>
  );
}
