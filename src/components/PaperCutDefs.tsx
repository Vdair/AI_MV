import React from "react";
import { WIDTH, HEIGHT } from "../config";

interface PaperCutDefsProps {
  /** Optional prefix to avoid SVG filter ID collisions across scenes */
  idPrefix?: string;
}

export const PaperCutDefs: React.FC<PaperCutDefsProps> = ({ idPrefix = "pc" }) => {
  return (
    <defs>
      {/* Soft elevation shadow for distant paper layers */}
      <filter id={`${idPrefix}-shadow-soft`} x="-15%" y="-15%" width="130%" height="130%">
        <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#040814" floodOpacity="0.45" />
      </filter>

      {/* Medium elevation shadow for mid-ground paper cutouts */}
      <filter id={`${idPrefix}-shadow-mid`} x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="14" stdDeviation="16" floodColor="#03060f" floodOpacity="0.58" />
      </filter>

      {/* Deep elevation shadow for foreground hero paper layers */}
      <filter id={`${idPrefix}-shadow-deep`} x="-25%" y="-25%" width="150%" height="150%">
        <feDropShadow dx="0" dy="22" stdDeviation="24" floodColor="#02040a" floodOpacity="0.72" />
      </filter>

      {/* Warm tungsten glow for windows, lamps, and burst light */}
      <filter id={`${idPrefix}-warm-glow`} x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="18" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>

      {/* Subtle tactile paper fiber noise */}
      <filter id={`${idPrefix}-paper-grain`} x="0%" y="0%" width="100%" height="100%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.75"
          numOctaves={3}
          seed={7}
          result="noise"
        />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0.85
                  0 0 0 0 0.82
                  0 0 0 0 0.78
                  0 0 0 0.09 0"
          in="noise"
          result="coloredNoise"
        />
        <feComposite in="coloredNoise" in2="SourceGraphic" operator="in" />
      </filter>

      <pattern
        id={`${idPrefix}-grain-pattern`}
        width="200"
        height="200"
        patternUnits="userSpaceOnUse"
      >
        <rect width="200" height="200" fill="#ffffff" fillOpacity="0.02" />
        <circle cx="24" cy="36" r="1.1" fill="#ffffff" fillOpacity="0.06" />
        <circle cx="88" cy="18" r="0.9" fill="#000000" fillOpacity="0.07" />
        <circle cx="142" cy="76" r="1.2" fill="#ffffff" fillOpacity="0.05" />
        <circle cx="56" cy="128" r="1.0" fill="#000000" fillOpacity="0.06" />
        <circle cx="174" cy="162" r="1.1" fill="#ffffff" fillOpacity="0.05" />
        <circle cx="110" cy="184" r="0.8" fill="#000000" fillOpacity="0.07" />
      </pattern>
    </defs>
  );
};

export const PaperGrainOverlay: React.FC<{ idPrefix?: string; opacity?: number }> = ({
  idPrefix = "pc",
  opacity = 0.55,
}) => (
  <g pointerEvents="none" opacity={opacity}>
    <rect width={WIDTH} height={HEIGHT} fill={`url(#${idPrefix}-grain-pattern)`} />
  </g>
);
