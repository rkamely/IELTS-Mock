"use client";
import { useId } from "react";
import {
  Sprout,
  Wheat,
  Scissors,
  Droplets,
  Filter,
  Cloud,
  Circle,
  Grid3X3,
  Shirt,
} from "lucide-react";

export function DataTables({ visual }) {
  return (
    <figure className="visual-card">
      <figcaption>{visual.title}</figcaption>
      {visual.tables.map((table) => (
        <div key={table.title} className="question-table-wrap my-4">
          <table className="question-table">
            <caption className="mb-2 font-semibold">{table.title}</caption>
            <thead>
              <tr>
                {table.headers.map((header) => (
                  <th key={header}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </figure>
  );
}

export function Schematic({ visual, selected, onSelect }) {
  return (
    <figure className="visual-card">
      <figcaption>{visual.title}</figcaption>
      {visual.plans.map((plan) => (
        <div key={plan.title} className="my-4">
          {plan.title && <h4 className="mb-2 font-bold">{plan.title}</h4>}
          <svg
            viewBox={plan.viewBox}
            role="img"
            aria-label={plan.title || visual.title}
            className="w-full"
          >
            <rect
              x="1"
              y="1"
              width="598"
              height="438"
              fill="#fafbfc"
              stroke="#64748b"
            />
            {plan.paths.map(({ d, ...style }, i) => (
              <path
                key={i}
                d={d}
                fill="none"
                stroke="#52647b"
                strokeWidth="2"
                {...style}
              />
            ))}
            {plan.boxes?.map(({ x, y, w, h, label, dashed }, i) => (
              <g key={i}>
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  fill="#f3f6fa"
                  stroke="#52647b"
                  strokeWidth="1.5"
                  strokeDasharray={dashed ? "5 4" : undefined}
                />
                {label && (
                  <text
                    x={x + w / 2}
                    y={y + h / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="13"
                    fill="#18263d"
                  >
                    {label.split("\n").map((line, lineIndex, lines) => (
                      <tspan
                        key={lineIndex}
                        x={x + w / 2}
                        dy={lineIndex === 0 ? -(lines.length - 1) * 7 : 14}
                      >
                        {line}
                      </tspan>
                    ))}
                  </text>
                )}
              </g>
            ))}
            {plan.labels?.map(({ x, y, text, rotate }, i) => (
              <text
                key={i}
                x={x}
                y={y}
                textAnchor="middle"
                fontSize="13"
                fill="#18263d"
                transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}
              >
                {text}
              </text>
            ))}
            {plan.trees?.map(([x, y], i) => (
              <g key={i}>
                <path
                  d={`M${x} ${y + 5}v17`}
                  stroke="#64748b"
                  strokeWidth="3"
                />
                <circle cx={x} cy={y} r="12" fill="#dbe5ed" stroke="#64748b" />
              </g>
            ))}
            {plan.locations?.map(({ id, x, y, w = 30, h = 25 }) => (
              <g
                key={id}
                role={onSelect ? "button" : undefined}
                tabIndex={onSelect ? 0 : undefined}
                aria-label={`Location ${id}`}
                aria-pressed={selected === id}
                className={onSelect ? "map-region" : ""}
                onClick={() => onSelect?.(id)}
                onKeyDown={(e) => {
                  if (onSelect && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    onSelect(id);
                  }
                }}
              >
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  fill={selected === id ? "#dceaff" : "white"}
                  stroke={selected === id ? "#1758c5" : "#27364c"}
                  strokeWidth={selected === id ? 3 : 2}
                />
                <text
                  x={x + w / 2}
                  y={y + h / 2}
                  dominantBaseline="middle"
                  textAnchor="middle"
                  fontWeight="bold"
                  fontSize="15"
                >
                  {id}
                </text>
              </g>
            ))}
          </svg>
        </div>
      ))}
    </figure>
  );
}

export function BarChart({ visual }) {
  const max = visual.maximum;
  const x = (i) => 80 + i * (500 / visual.years.length);
  const height = (value) => (value / max) * 240;
  return (
    <figure className="visual-card">
      <figcaption>{visual.title}</figcaption>
      <svg viewBox="0 0 640 325" role="img" aria-label={visual.title}>
        {Array.from({ length: 6 }, (_, i) => (i * max) / 5).map((value) => (
          <g key={value}>
            <line
              x1="70"
              x2="600"
              y1={265 - height(value)}
              y2={265 - height(value)}
              stroke="#d4dce6"
            />
            <text x="64" y={270 - height(value)} textAnchor="end" fontSize="12">
              {value.toLocaleString("en-US")}
            </text>
          </g>
        ))}
        <path d="M70 25V265H600" stroke="#27364c" strokeWidth="2" fill="none" />
        {visual.years.map((year, i) => (
          <g key={year}>
            <rect
              x={x(i)}
              y={265 - height(visual.values[i])}
              width="22"
              height={height(visual.values[i])}
              fill="#4678bd"
              stroke="#214375"
              tabIndex="0"
              aria-label={`${year}: approximately ${visual.values[i]}`}
            />
            <text x={x(i) + 11} y="285" fontSize="11" textAnchor="middle">
              {year}
            </text>
          </g>
        ))}
        <text x="330" y="310" textAnchor="middle" fontSize="13">
          Year
        </text>
      </svg>
    </figure>
  );
}

const processIcons = {
  plant: Sprout,
  harvest: Wheat,
  cut: Scissors,
  crush: Droplets,
  filter: Filter,
  soften: Cloud,
  spin: Circle,
  weave: Grid3X3,
  clothing: Shirt,
};

export function ProcessDiagram({ visual }) {
  const marker = useId();
  const positions = visual.steps.map((_, i) => {
    const row = Math.floor(i / 3);
    const column = row % 2 === 0 ? i % 3 : 2 - (i % 3);
    return { x: 15 + column * 205, y: 10 + row * 130 };
  });
  return (
    <figure className="visual-card">
      <figcaption>{visual.title}</figcaption>
      <svg
        viewBox="0 0 640 395"
        role="img"
        aria-label={visual.title}
        className="w-full"
      >
        <desc>
          {visual.steps.map((step, i) => `${i + 1}. ${step.label}`).join(". ")}
        </desc>
        <defs>
          <marker
            id={marker}
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="4"
            orient="auto-start-reverse"
          >
            <path d="M0 0L8 4L0 8Z" fill="#466184" />
          </marker>
        </defs>
        {positions.slice(0, -1).map((current, i) => {
          const next = positions[i + 1],
            horizontal = current.y === next.y,
            forward = next.x > current.x;
          const from = horizontal
            ? [current.x + (forward ? 180 : 0), current.y + 51]
            : [current.x + 90, current.y + 104];
          const to = horizontal
            ? [next.x + (forward ? 0 : 180), next.y + 51]
            : [next.x + 90, next.y];
          return (
            <line
              key={i}
              x1={from[0]}
              y1={from[1]}
              x2={to[0]}
              y2={to[1]}
              stroke="#466184"
              strokeWidth="2"
              markerEnd={`url(#${marker})`}
            />
          );
        })}
        {visual.steps.map((step, i) => {
          const { x, y } = positions[i];
          const Icon = processIcons[step.icon];
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <rect
                width="180"
                height="104"
                rx="8"
                fill="#f3f6fa"
                stroke="#b8c5d6"
              />
              <circle cx="18" cy="18" r="11" fill="#1758c5" />
              <text
                x="18"
                y="22"
                textAnchor="middle"
                fill="white"
                fontSize="12"
                fontWeight="bold"
              >
                {i + 1}
              </text>
              {Icon && (
                <Icon
                  x="69"
                  y="14"
                  width="42"
                  height="42"
                  color="#466184"
                  strokeWidth={1.6}
                />
              )}
              <text
                x="90"
                y="71"
                textAnchor="middle"
                fontSize="12"
                fill="#18263d"
              >
                {step.label.split("\n").map((line, j) => (
                  <tspan key={j} x="90" dy={j === 0 ? 0 : 14}>
                    {line}
                  </tspan>
                ))}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
