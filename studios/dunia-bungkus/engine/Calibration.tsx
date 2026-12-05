// Calibration composition: a content-free test card used to check the cloud
// pipeline and, from Phase 2 on, the paper look against the grade targets.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import type { Look } from "./types";

export const Calibration: React.FC<{ look: Look }> = ({ look }) => {
  const frame = useCurrentFrame();
  const sheets = [0, 1, 2, 3, 4];
  return (
    <AbsoluteFill style={{ backgroundColor: look.background }}>
      {sheets.map((i) => {
        const lift = interpolate(frame, [0, 60], [0, 1], { extrapolateRight: "clamp" });
        const size = 900 - i * 150;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: (1080 - size) / 2,
              top: (1920 - size) / 2 - i * 20 * lift,
              width: size,
              height: size,
              backgroundColor: look.paper_edge,
              borderRadius: 24,
              boxShadow: `0 ${8 + i * 6}px ${18 + i * 8}px ${look.shadow}66`,
            }}
          />
        );
      })}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", color: look.ink, fontSize: 64, fontFamily: "sans-serif" }}>
        {look.id}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
