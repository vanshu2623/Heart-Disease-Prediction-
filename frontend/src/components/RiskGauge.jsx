import React from "react";

const RiskGauge = ({ score = 0, level = "low" }) => {
  const cx = 120;
  const cy = 120;
  const r = 92;

  // theta: 180deg (score=0, pointing left) -> 0deg (score=1, pointing right)
  const theta = (180 - score * 180) * (Math.PI / 180);
  const needleX = cx + (r - 14) * Math.cos(theta);
  const needleY = cy - (r - 14) * Math.sin(theta);

  const colors = {
    low: "var(--low)",
    moderate: "var(--moderate)",
    high: "var(--high)",
  };

  const arc = (startDeg, endDeg, color) => {
    const toRad = (d) => (d * Math.PI) / 180;
    const x1 = cx + r * Math.cos(toRad(startDeg));
    const y1 = cy - r * Math.sin(toRad(startDeg));
    const x2 = cx + r * Math.cos(toRad(endDeg));
    const y2 = cy - r * Math.sin(toRad(endDeg));
    return (
      <path
        d={`M ${x1} ${y1} A ${r} ${r} 0 0 0 ${x2} ${y2}`}
        stroke={color}
        strokeWidth="16"
        strokeLinecap="round"
        fill="none"
        opacity="0.9"
      />
    );
  };

  return (
    <svg viewBox="0 0 240 150" className="gauge">
      {arc(180, 120, "var(--low)")}
      {arc(120, 60, "var(--moderate)")}
      {arc(60, 0, "var(--high)")}
      <line
        x1={cx}
        y1={cy}
        x2={needleX}
        y2={needleY}
        stroke="var(--ink)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx={cx} cy={cy} r="6" fill="var(--ink)" />
      <text x={cx} y={cy + 36} textAnchor="middle" className="gauge-score" fill={colors[level]}>
        {Math.round(score * 100)}%
      </text>
      <text x={cx} y={cy + 54} textAnchor="middle" className="gauge-label">
        estimated risk
      </text>
    </svg>
  );
};

export default RiskGauge;