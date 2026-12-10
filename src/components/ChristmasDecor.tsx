import { useMemo } from "react";

const FLAKE_COUNT = 36;

export function ChristmasDecor() {
  const flakes = useMemo(
    () =>
      Array.from({ length: FLAKE_COUNT }, (_, index) => ({
        id: index,
        left: `${((index * 37) % 100) + (index % 7) * 0.3}%`,
        size: 4 + (index % 5) * 2,
        duration: 10 + (index % 8) * 2.2,
        delay: -((index * 1.7) % 14),
        drift: (index % 2 === 0 ? -1 : 1) * (12 + (index % 6) * 4),
        opacity: 0.35 + (index % 5) * 0.1,
      })),
    [],
  );

  return (
    <div className="christmas-layer pointer-events-none fixed inset-0 z-[25]" aria-hidden="true">
      <div className="christmas-snow">
        {flakes.map((flake) => (
          <span
            key={flake.id}
            className="christmas-flake"
            style={{
              left: flake.left,
              width: flake.size,
              height: flake.size,
              opacity: flake.opacity,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
              ["--drift" as string]: `${flake.drift}px`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

export function ChristmasGarland() {
  return (
    <div className="christmas-garland" aria-hidden="true">
      {Array.from({ length: 18 }, (_, index) => (
        <span
          key={index}
          className="christmas-bulb"
          style={{
            left: `${(index / 17) * 100}%`,
            animationDelay: `${(index % 6) * 0.28}s`,
            ["--bulb" as string]: bulbColor(index),
          }}
        />
      ))}
    </div>
  );
}

function bulbColor(index: number) {
  const colors = ["#e85d4c", "#f0b429", "#2f9e5a", "#6eb6d4", "#fff8ef", "#e07a9b"];
  return colors[index % colors.length];
}
