"use client";
import { useId, useState } from "react";
import { Button, Modal } from "@/components/ui";
import { Maximize2 } from "lucide-react";
import {
  DataTables,
  Schematic,
  BarChart,
  ProcessDiagram,
} from "./AdditionalVisuals";

const palette = ["#195ac6", "#0e8d9f", "#9962c7", "#db8c27", "#65748a"];

function Label({ x, y, text, size = 12, ...props }) {
  const lines = String(text).split("\n");
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      textAnchor="middle"
      dominantBaseline="middle"
      fill="#27364c"
      {...props}
    >
      {lines.map((line, i) => (
        <tspan key={i} x={x} dy={i === 0 ? 0 : size + 2}>
          {line}
        </tspan>
      ))}
    </text>
  );
}
function CoalMine({ visual, selected, onSelect }) {
  return (
    <figure className="visual-card">
      <figcaption>{visual.title}</figcaption>
      <svg
        viewBox="0 0 660 485"
        role="img"
        aria-label="Map of Melby Coal Mine showing locations A through I and covered walkways"
      >
        <g transform="translate(0 40)">
          <rect
            x="6"
            y="4"
            width="644"
            height="430"
            fill="#fafbfc"
            stroke="#263b57"
            strokeWidth="2"
          />
          {visual.walkways.map((path, i) => (
            <path
              key={i}
              d={path}
              fill="none"
              stroke="#71839c"
              strokeDasharray="5 4"
              strokeWidth="1.7"
            />
          ))}
          {visual.fixed.map(({ path, label, at }) => (
            <g key={label}>
              <path d={path} fill="#e9eef5" stroke="#263b57" strokeWidth="2" />
              <Label x={at[0]} y={at[1]} text={label.replace(" ", "\n")} />
            </g>
          ))}
          {visual.regions.map(({ id, path, label }) => (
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
              <path
                d={path}
                fill={selected === id ? "#dceaff" : "white"}
                stroke={selected === id ? "#1758c5" : "#263b57"}
                strokeWidth={selected === id ? 3 : 2}
              />
              <circle
                cx={label[0]}
                cy={label[1]}
                r="12"
                fill="white"
                stroke="#263b57"
              />
              <Label
                x={label[0]}
                y={label[1]}
                text={id}
                size={13}
                fontWeight="700"
              />
            </g>
          ))}
          <Label
            x={visual.visitorLabel[0]}
            y={visual.visitorLabel[1] - 3}
            text="Main visitor centre"
            size={11}
          />
        </g>
        <g transform="translate(87 19)">
          <path
            d="M-16 0 H16 M0 -14 V14 M-4 -9 L0 -14 L4 -9"
            stroke="#27364c"
            fill="none"
          />
          <Label x={0} y={-13} text="N" size={9} />
          <Label x={0} y={15} text="S" size={9} />
          <Label x={-23} y={0} text="W" size={9} />
          <Label x={23} y={0} text="E" size={9} />
        </g>
        <path
          d="M260 15 H315 M260 22 H315"
          stroke="#71839c"
          strokeDasharray="5 4"
        />
        <Label x={392} y={19} text="Covered walkway" />
      </svg>
      {onSelect && (
        <small>
          Choose a location on the map or enter its letter in a question.
        </small>
      )}
    </figure>
  );
}
function LineChart({ visual }) {
  const [active, setActive] = useState(null);
  const x = (i) => 84 + i * 134;
  const y = (v) => 300 - (v / visual.maximum) * 248;
  return (
    <figure className="visual-card">
      <figcaption>{visual.title}</figcaption>
      <svg viewBox="0 0 690 350" role="img" aria-label={visual.title}>
        {[0, 5, 10, 15, 20, 25].map((v) => (
          <g key={v}>
            <line x1="84" y1={y(v)} x2="486" y2={y(v)} stroke="#e1e7f0" />
            <Label x={63} y={y(v)} text={v} />
          </g>
        ))}
        <path
          d="M84 52V300H486"
          fill="none"
          stroke="#263b57"
          strokeWidth="1.8"
        />
        {visual.years.map((year, i) => (
          <Label key={year} x={x(i)} y={320} text={year} />
        ))}
        <Label x={285} y={343} text={visual.xLabel} />
        <text
          transform="translate(23 175) rotate(-90)"
          textAnchor="middle"
          fontSize="12"
          fill="#27364c"
        >
          {visual.yLabel}
        </text>
        {visual.series.map((s, i) => (
          <g key={s.name}>
            <polyline
              points={s.values.map((v, j) => `${x(j)},${y(v)}`).join(" ")}
              stroke={palette[i]}
              strokeWidth="2.5"
              strokeDasharray={["", "8 5", "10 4 2 4", "2 4"][i]}
              fill="none"
            />
            {s.values.map((v, j) => (
              <g
                key={j}
                tabIndex="0"
                onMouseEnter={() =>
                  setActive({ name: s.name, year: visual.years[j], value: v })
                }
                onMouseLeave={() => setActive(null)}
                onFocus={() =>
                  setActive({ name: s.name, year: visual.years[j], value: v })
                }
                onBlur={() => setActive(null)}
                aria-label={`${s.name}, ${visual.years[j]}, ${v} million`}
              >
                <circle
                  cx={x(j)}
                  cy={y(v)}
                  r="5"
                  fill="white"
                  stroke={palette[i]}
                  strokeWidth="2"
                />
                <title>
                  {s.name}: {v} million
                </title>
              </g>
            ))}
            <line
              x1="510"
              y1={111 + i * 31}
              x2="538"
              y2={111 + i * 31}
              stroke={palette[i]}
              strokeWidth="2.5"
              strokeDasharray={["", "8 5", "10 4 2 4", "2 4"][i]}
            />
            <text x="546" y={115 + i * 31} fontSize="12" fill="#27364c">
              {s.name}
            </text>
          </g>
        ))}
      </svg>
      <div className="visual-detail" aria-live="polite">
        {active
          ? `${active.name} · ${active.year}: ${active.value} million jobs`
          : "Focus or hover over a point to inspect it."}
      </div>
    </figure>
  );
}
function FloorPlans({ visual }) {
  const [selected, setSelected] = useState("");
  return (
    <figure className="visual-card">
      <figcaption>{visual.title}</figcaption>
      <div className="floor-plans">
        {visual.plans.map((plan) => (
          <svg
            key={plan.title}
            viewBox="0 0 470 320"
            role="img"
            aria-label={plan.title}
          >
            <Label
              x={236}
              y={12}
              text={plan.title}
              fontWeight="700"
              size={14}
            />
            <g transform="translate(15 8)">
              <path
                d="M10 15H190V107H430V256H10Z"
                fill="#f1f5fb"
                stroke="#263b57"
                strokeWidth="2.5"
              />
              {plan.areas.map((area) => {
                const key = plan.title + area.name;
                const label =
                  area.name === "Serving area (all food & drink)"
                    ? "Serving area\n(all food & drink)"
                    : area.name === "Staff dining rooms"
                      ? "Staff dining rooms"
                      : area.name === "Take away food"
                        ? "Take away\nfood"
                        : area.name === "Coffee bar"
                          ? "Coffee\nbar"
                          : area.name === "Recycling bins"
                            ? "Recycling\nbins"
                            : area.name;
                return (
                  <g
                    key={key}
                    tabIndex="0"
                    role="button"
                    aria-label={area.name}
                    onClick={() => setSelected(area.name)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelected(area.name);
                      }
                    }}
                  >
                    <rect
                      x={area.x}
                      y={area.y}
                      width={area.w}
                      height={area.h}
                      fill={
                        selected === area.name
                          ? "#dbeafe"
                          : area.name === "Tables and chairs"
                            ? "#f1f5fb"
                            : "white"
                      }
                      stroke="#263b57"
                      strokeWidth="1.3"
                    />
                    <Label
                      x={area.x + area.w / 2}
                      y={area.y + area.h / 2 - (label.includes("\n") ? 6 : 0)}
                      text={label}
                      size={area.w < 40 ? 8 : 11}
                      transform={
                        area.w < 40
                          ? `rotate(-90 ${area.x + area.w / 2} ${area.y + area.h / 2})`
                          : undefined
                      }
                    />
                  </g>
                );
              })}
              {!plan.outdoor &&
                [225, 294].map((x) => (
                  <g key={x}>
                    <circle
                      cx={x}
                      cy="151"
                      r="11"
                      fill="white"
                      stroke="#71839c"
                    />
                    {[0, 90, 180, 270].map((a) => (
                      <circle
                        key={a}
                        cx={x + Math.cos((a * Math.PI) / 180) * 16}
                        cy={151 + Math.sin((a * Math.PI) / 180) * 16}
                        r="3"
                        fill="white"
                        stroke="#71839c"
                      />
                    ))}
                  </g>
                ))}
              {plan.outdoor && (
                <g>
                  <rect
                    x="10"
                    y="256"
                    width="28"
                    height="54"
                    fill="white"
                    stroke="#263b57"
                  />
                  <Label
                    x={24}
                    y={283}
                    text="Barbecue"
                    size={9}
                    transform="rotate(-90 24 283)"
                  />
                  {[80, 150, 275, 345, 405].map((x) => (
                    <g key={x}>
                      <rect
                        x={x - 10}
                        y="277"
                        width="20"
                        height="13"
                        fill="#e2e8f0"
                        stroke="#71839c"
                      />
                      {[-7, 7].map((o) => (
                        <g key={o}>
                          <rect
                            x={x + o - 3}
                            y="270"
                            width="6"
                            height="5"
                            stroke="#71839c"
                            fill="white"
                          />
                          <rect
                            x={x + o - 3}
                            y="292"
                            width="6"
                            height="5"
                            stroke="#71839c"
                            fill="white"
                          />
                        </g>
                      ))}
                    </g>
                  ))}
                  <Label x={220} y={284} text="Outdoor seating" size={10} />
                </g>
              )}
            </g>
          </svg>
        ))}
      </div>
      <div className="visual-detail">
        {selected || "Select a room or area to inspect its label."}
      </div>
    </figure>
  );
}
function RainShadow({ visual }) {
  const id = useId();
  const [step, setStep] = useState(null);
  const coords = [
    [63, 226],
    [165, 211],
    [262, 153],
    [310, 100],
    [369, 56],
    [524, 120],
    [620, 230],
  ];
  const wrap = [
    "Winds approach\ncoast",
    "Winds pushed\nupwards",
    "Moist air rises\nand cools",
    "Clouds form",
    "Rain falls",
    "Dry air continues\nover mountain",
    "Dry winds reach\ninland areas",
  ];
  return (
    <figure className="visual-card">
      <figcaption>{visual.title}</figcaption>
      <svg viewBox="0 0 710 385" role="img" aria-label={visual.title}>
        <defs>
          <marker
            id={id}
            markerWidth="10"
            markerHeight="8"
            refX="8"
            refY="4"
            orient="auto"
          >
            <path d="M0 0L9 4L0 8Z" fill="#315777" />
          </marker>
        </defs>
        <path
          d="M20 287H194L270 175L340 97L385 74L428 122L493 246L534 287H690V332H20Z"
          fill="#e4e6e9"
          stroke="#62738b"
          strokeWidth="2"
        />
        <path d="M20 286H194L167 311H20Z" fill="#b6d9f3" />
        <path d="M533 287H690V332H547Z" fill="#efdcb5" />
        <path
          d="M20 267H128 M129 267Q213 268 250 189 M250 189Q280 155 323 117 M418 82Q463 91 493 144 M493 144Q530 267 650 267"
          fill="none"
          stroke="#315777"
          strokeWidth="3"
          markerEnd={`url(#${id})`}
        />
        <g fill="#d5e0ed" stroke="#72839d">
          <ellipse cx="330" cy="105" rx="25" ry="13" />
          <ellipse cx="358" cy="87" rx="27" ry="14" />
          <ellipse cx="382" cy="99" rx="24" ry="13" />
        </g>
        {[342, 354, 366, 378, 390].map((x) => (
          <path
            key={x}
            d={`M${x} 115l-5 12`}
            stroke="#3d90ce"
            strokeWidth="2"
          />
        ))}
        <Label x={90} y={310} text="Sea" />
        <Label x={191} y={321} text="Coast" />
        <Label x={377} y={252} text="Mountains" />
        <Label x={312} y={207} text="Windward side" size={11} />
        <Label x={455} y={207} text="Leeward side" size={11} />
        <Label x={609} y={310} text="Rain-shadow desert" size={11} />
        <path
          d="M200 351H680"
          stroke="#315777"
          strokeWidth="2"
          markerEnd={`url(#${id})`}
        />
        <Label x={438} y={371} text="Thousands of kilometres" />
        {coords.map(([x, y], i) => (
          <g
            key={i}
            role="button"
            tabIndex="0"
            aria-label={`Step ${i + 1}: ${visual.steps[i]}`}
            onClick={() => setStep(i)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setStep(i);
              }
            }}
          >
            <circle
              cx={x - 23}
              cy={y - 10}
              r="11"
              fill={step === i ? "#dbeafe" : "white"}
              stroke="#263b57"
            />
            <Label x={x - 23} y={y - 10} text={i + 1} size={11} />
            <Label x={x + 18} y={y} text={wrap[i]} size={11} />
          </g>
        ))}
      </svg>
      <div className="visual-detail">
        {step === null
          ? "Select a numbered stage to inspect it."
          : `Stage ${step + 1}: ${visual.steps[step]}`}
      </div>
    </figure>
  );
}
function PieTable({ visual }) {
  const [active, setActive] = useState(null);
  let sum = 0;
  const pt = (angle, r) => [
    190 + r * Math.sin((angle * Math.PI) / 180),
    145 - r * Math.cos((angle * Math.PI) / 180),
  ];
  return (
    <figure className="visual-card">
      <figcaption>{visual.title}</figcaption>
      <svg viewBox="0 0 660 310" role="img" aria-label={visual.title}>
        {visual.segments.map((seg, i) => {
          const a = sum * 3.6;
          sum += seg.value;
          const b = sum * 3.6;
          const start = pt(a, 110),
            end = pt(b, 110),
            label = pt((a + b) / 2, 72);
          return (
            <g
              key={seg.name}
              tabIndex="0"
              onMouseEnter={() => setActive(seg)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(seg)}
              onBlur={() => setActive(null)}
              aria-label={`${seg.name}: ${seg.value}%`}
            >
              <path
                d={`M190 145 L${start.join(" ")} A110 110 0 ${seg.value > 50 ? 1 : 0} 1 ${end.join(" ")} Z`}
                fill={palette[i]}
                opacity={active && active.name !== seg.name ? 0.4 : 1}
                stroke="white"
                strokeWidth="2"
              />
              <Label
                x={label[0]}
                y={label[1]}
                text={`${seg.value}%`}
                fill="white"
                fontWeight="700"
              />
              <rect
                x="330"
                y={62 + i * 34}
                width="14"
                height="14"
                rx="3"
                fill={palette[i]}
              />
              <text x="352" y={73 + i * 34} fontSize="13" fill="#27364c">
                {seg.name}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="visual-detail">
        {active
          ? `${active.name}: ${active.value}%`
          : "Focus or hover over a category to inspect it."}
      </div>
      <h4>{visual.tableTitle}</h4>
      <div className="question-table-wrap">
        <table className="question-table">
          <thead>
            <tr>
              {visual.headers.map((h, i) => (
                <th key={i}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visual.rows.map((row, i) => (
              <tr key={i}>
                {row.map((v, j) => (
                  <td key={j}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
function VisualContent({ visual, selected, onSelect }) {
  if (!visual) return null;
  switch (visual.type) {
    case "map":
      return (
        <CoalMine visual={visual} selected={selected} onSelect={onSelect} />
      );
    case "line-chart":
      return <LineChart visual={visual} />;
    case "floor-plans":
      return <FloorPlans visual={visual} />;
    case "rain-shadow":
      return <RainShadow visual={visual} />;
    case "pie-table":
      return <PieTable visual={visual} />;
    case "data-tables":
      return <DataTables visual={visual} />;
    case "schematic":
      return (
        <Schematic visual={visual} selected={selected} onSelect={onSelect} />
      );
    case "bar-chart":
      return <BarChart visual={visual} />;
    case "process-diagram":
      return <ProcessDiagram visual={visual} />;
    case "composite":
      return (
        <div>
          {visual.figures.map((figure, index) => (
            <VisualContent key={index} visual={figure} />
          ))}
        </div>
      );
    default:
      return null;
  }
}
export function Visual({ visual, selected, onSelect }) {
  const [expanded, setExpanded] = useState(false);
  if (!visual) return null;
  return (
    <div className="visual-wrapper">
      {!onSelect && (
        <Button
          type="button"
          variant="secondary"
          className="visual-expand"
          onClick={() => setExpanded(true)}
        >
          <Maximize2 size={14} /> Expand visual
        </Button>
      )}
      <VisualContent visual={visual} selected={selected} onSelect={onSelect} />
      {expanded && (
        <Modal
          title={visual.title}
          onClose={() => setExpanded(false)}
          showClose
          closeLabel="Close visual"
          wide
          className="visual-modal"
        >
          <VisualContent visual={visual} />
        </Modal>
      )}
    </div>
  );
}
