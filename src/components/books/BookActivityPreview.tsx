import React from "react";

/** Small schematic previews of the apparatus/structure on each actual page. */
export default function BookActivityPreview({
  kind,
  title,
}: {
  kind: string;
  title: string;
}) {
  const atom = ["nucleus", "isotopes", "particle-quiz"].includes(kind);
  const shells = ["electron-shells", "ionization"].includes(kind);
  const molecule = [
    "water-angle",
    "lone-pairs",
    "dipole",
    "hydrogen-network",
    "bond-quiz",
    "hydration",
    "oxygen-tracer",
  ].includes(kind);
  const ions =
    kind.includes("ions") ||
    kind.includes("spectator") ||
    kind.includes("cluster") ||
    kind.includes("ratio") ||
    kind === "silver-limiting" ||
    kind === "electron-transfer" ||
    kind === "redox-ledger";
  const organs = [
    "chloroplast",
    "mitochondrion",
    "plant-organelle-quiz",
    "golgi",
    "plant-traffic",
    "nuclear-pore",
  ].includes(kind);
  const cells = [
    "cell-layers",
    "vacuole",
    "plasmolysis",
    "animal-tonicity",
    "cell-comparison",
  ].includes(kind);
  const transport = [
    "lipid-membrane",
    "water-channel",
    "u-tube",
    "dynamic-equilibrium",
    "alveolar-diffusion",
    "breathing-quiz",
  ].includes(kind);
  return (
    <svg
      viewBox="0 0 320 170"
      role="img"
      aria-label={`Sơ đồ: ${title}`}
      className="book-activity-preview"
    >
      <rect width="320" height="170" fill="#edf3e9" />
      <ellipse cx="160" cy="144" rx="108" ry="10" fill="#244a3210" />
      {atom ? (
        <>
          {Array.from(
            {
              length:
                kind === "isotopes" ? 3 : kind === "particle-quiz" ? 3 : 1,
            },
            (_, i) => {
              const cx = kind === "nucleus" ? 160 : 70 + i * 90;
              return (
                <g key={i}>
                  {Array.from(
                    {
                      length:
                        kind === "particle-quiz"
                          ? 1
                          : kind === "nucleus"
                            ? 14
                            : 6 + i,
                    },
                    (_, j) => (
                      <circle
                        key={j}
                        cx={
                          cx +
                          Math.cos(j * 2.4) *
                            (kind === "particle-quiz" ? 0 : 10 + (j % 3) * 8)
                        }
                        cy={84 + Math.sin(j * 2.4) * (10 + (j % 3) * 6)}
                        r={kind === "particle-quiz" ? 19 : 10}
                        fill={(j + i) % 2 ? "#aebbb4" : "#b9654f"}
                        stroke="#fffdf4"
                        strokeWidth="1.5"
                      />
                    ),
                  )}
                  <text
                    x={cx}
                    y="130"
                    textAnchor="middle"
                    fill="#36544a"
                    fontSize="12"
                  >
                    {kind === "isotopes"
                      ? `C-${12 + i}`
                      : kind === "particle-quiz"
                        ? ["+1", "0", "−1"][i]
                        : "6p + n"}
                  </text>
                </g>
              );
            },
          )}
        </>
      ) : shells ? (
        <g fill="none" stroke="#90a596">
          {[30, 49, ...(kind === "ionization" ? [65] : [])].map((r) => (
            <ellipse key={r} cx="160" cy="82" rx={r * 1.4} ry={r * 0.7} />
          ))}
          <circle cx="160" cy="82" r="12" fill="#b9654f" />
          {Array.from({ length: kind === "ionization" ? 10 : 8 }, (_, i) => (
            <circle
              key={i}
              cx={160 + Math.cos((i * Math.PI) / 4) * 68}
              cy={82 + Math.sin((i * Math.PI) / 4) * 34}
              r="5"
              fill="#528eae"
              stroke="none"
            />
          ))}
          <text x="260" y="58" fill="#36544a" fontSize="19">
            {kind === "ionization" ? "Na⁺" : "2, 6"}
          </text>
        </g>
      ) : molecule ? (
        <>
          {Array.from(
            {
              length:
                kind === "hydrogen-network"
                  ? 4
                  : kind === "bond-quiz" ||
                      kind === "hydration" ||
                      kind === "oxygen-tracer"
                    ? 2
                    : 1,
            },
            (_, i) => {
              const multi = [
                  "hydrogen-network",
                  "bond-quiz",
                  "hydration",
                  "oxygen-tracer",
                ].includes(kind),
                cx = multi ? 90 + (i % 2) * 140 : 160,
                cy =
                  kind === "hydrogen-network"
                    ? 52 + Math.floor(i / 2) * 69
                    : 95;
              return (
                <g key={i} stroke="#9eaea4" strokeWidth="5">
                  <path
                    d={`M${cx - 30} ${cy - 30}L${cx} ${cy}L${cx + 30} ${cy - 30}`}
                    fill="none"
                  />
                  <circle cx={cx} cy={cy} r="17" fill="#b9654f" stroke="none" />
                  <circle
                    cx={cx - 30}
                    cy={cy - 30}
                    r="11"
                    fill="#fffdf4"
                    stroke="#b7c6b9"
                    strokeWidth="1"
                  />
                  <circle
                    cx={cx + 30}
                    cy={cy - 30}
                    r="11"
                    fill="#fffdf4"
                    stroke="#b7c6b9"
                    strokeWidth="1"
                  />
                  {kind === "lone-pairs" && (
                    <g fill="#c3a263" stroke="none">
                      <circle cx={cx - 10} cy={cy + 28} r="4" />
                      <circle cx={cx} cy={cy + 28} r="4" />
                      <circle cx={cx + 12} cy={cy + 25} r="4" />
                      <circle cx={cx + 21} cy={cy + 21} r="4" />
                    </g>
                  )}
                </g>
              );
            },
          )}
          {kind === "dipole" && (
            <path
              d="M160 108v32m-6-8 6 8 6-8"
              fill="none"
              stroke="#c3a263"
              strokeWidth="4"
            />
          )}
          {kind === "water-angle" && (
            <text
              x="160"
              y="140"
              textAnchor="middle"
              fill="#36544a"
              fontSize="13"
            >
              104,5°
            </text>
          )}
          {kind === "bond-quiz" && (
            <path
              d="M118 82h75"
              stroke="#c3a263"
              strokeDasharray="5 5"
              strokeWidth="3"
            />
          )}
        </>
      ) : kind === "titration-plot" ? (
        <g fill="none" strokeWidth="3">
          <path d="M55 25v110h220" stroke="#36544a" />
          <path
            d="M60 122Q139 122 152 108Q159 99 160 60Q162 34 185 32L266 28"
            stroke="#528eae"
          />
          <circle cx="161" cy="80" r="7" fill="#c3a263" stroke="none" />
          <text x="35" y="24" fill="#36544a" stroke="none" fontSize="12">
            pH
          </text>
        </g>
      ) : kind === "filtration" ? (
        <g stroke="#9bad9f" strokeWidth="2">
          <path d="M110 35h100l-43 55v28h-14V90Z" fill="#f7f1de" />
          <path d="M122 104v35h76v-35" fill="#b9d5d0" fillOpacity=".5" />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={141 + i * 10} cy="54" r="4" fill="#fffef8" />
          ))}
        </g>
      ) : kind === "burette" ? (
        <g stroke="#9bad9f" strokeWidth="3">
          <path d="M100 140V20h85M173 20v62h14V20" fill="none" />
          <path d="M173 40v39h14V40" fill="#9ec6ca" stroke="none" />
          <path d="M166 85h28" stroke="#c3a263" strokeWidth="5" />
          <path
            d="M150 105v30q30 15 60 0v-30"
            fill="#abc5b4"
            fillOpacity=".5"
          />
          <circle cx="180" cy="97" r="4" fill="#528eae" />
        </g>
      ) : ions ? (
        <g>
          {Array.from(
            {
              length: kind.includes("spectator")
                ? 4
                : kind.includes("ratio")
                  ? 12
                  : kind.includes("cluster")
                    ? 16
                    : 8,
            },
            (_, i) => (
              <g key={i}>
                <circle
                  cx={
                    kind.includes("spectator") ? 65 + i * 65 : 70 + (i % 4) * 60
                  }
                  cy={
                    kind.includes("spectator")
                      ? 85
                      : 55 + Math.floor(i / 4) * 30
                  }
                  r={kind.includes("spectator") ? 16 : 9}
                  fill={i % 2 ? "#709c71" : "#528eae"}
                />
                {kind.includes("spectator") && (
                  <text
                    x={65 + i * 65}
                    y="124"
                    textAnchor="middle"
                    fill="#36544a"
                    fontSize="12"
                  >
                    {["+", "−", "Na⁺", "NO₃⁻"][i]}
                  </text>
                )}
              </g>
            ),
          )}
          {kind === "electron-transfer" && (
            <path
              d="M90 128h140m-9-7 9 7-9 7"
              fill="none"
              stroke="#c3a263"
              strokeWidth="3"
            />
          )}
        </g>
      ) : organs ? (
        <g>
          {Array.from(
            {
              length:
                kind === "plant-organelle-quiz" || kind === "plant-traffic"
                  ? 3
                  : 1,
            },
            (_, i) => {
              const cx = ["plant-organelle-quiz", "plant-traffic"].includes(
                kind,
              )
                ? 70 + i * 90
                : 160;
              return (
                <g key={i}>
                  <ellipse
                    cx={cx}
                    cy="85"
                    rx={
                      kind === "plant-organelle-quiz"
                        ? 35
                        : kind === "plant-traffic"
                          ? 31
                          : 85
                    }
                    ry="39"
                    fill={kind === "mitochondrion" ? "#d3a38c" : "#b8cda6"}
                    stroke="#709c71"
                    strokeWidth="2"
                  />
                  {[0, 1, 2, 3, 4].map((j) => (
                    <path
                      key={j}
                      d={`M${cx - 25 + j * 12} 61v47`}
                      stroke={kind === "mitochondrion" ? "#c3a263" : "#709c71"}
                      strokeWidth="6"
                    />
                  ))}
                </g>
              );
            },
          )}
        </g>
      ) : cells ? (
        <g>
          <rect
            x="75"
            y="40"
            width="170"
            height="91"
            rx={kind === "animal-tonicity" ? 42 : 8}
            fill="#a3c3a02b"
            stroke="#709c71"
            strokeWidth="7"
          />
          <ellipse
            cx="154"
            cy="85"
            rx={kind === "plasmolysis" ? 42 : 64}
            ry="30"
            fill="#a1c3d3"
            fillOpacity=".7"
          />
          <circle cx="210" cy="82" r="12" fill="#9982af" />
          {kind === "cell-layers" && (
            <path d="M75 25h170M88 14h144" stroke="#c3a263" strokeWidth="5" />
          )}
        </g>
      ) : transport ? (
        <g>
          {[0, 1].map((i) => (
            <g key={i}>
              {Array.from({ length: 7 }, (_, j) => (
                <circle
                  key={j}
                  cx={149 + i * 22}
                  cy={34 + j * 16}
                  r="5"
                  fill="#c3a263"
                />
              ))}
            </g>
          ))}
          <path
            d="M65 70h180m-9-7 9 7-9 7M245 107H65m9-7-9 7 9 7"
            fill="none"
            stroke="#528eae"
            strokeWidth="3"
          />
          {kind === "u-tube" && (
            <path
              d="M92 28v80q68 61 136 0V28"
              fill="none"
              stroke="#a3bcb2"
              strokeWidth="12"
            />
          )}
        </g>
      ) : [
          "heart-route",
          "double-circuit",
          "cardiac-phases",
          "valve",
          "vessel-quiz",
        ].includes(kind) ? (
        <g>
          {kind === "valve" ? (
            <>
              <path
                d="M65 53h190M65 120h190"
                stroke="#a8b9ae"
                strokeWidth="7"
              />
              <path
                d="m160 53-18 34 18 33"
                fill="none"
                stroke="#c3a263"
                strokeWidth="9"
              />
            </>
          ) : (
            <>
              {[0, 1, 2, 3].map((i) => (
                <ellipse
                  key={i}
                  cx={132 + (i % 2) * 56}
                  cy={61 + Math.floor(i / 2) * 53}
                  rx="25"
                  ry="24"
                  fill={i % 2 ? "#b9654f" : "#528eae"}
                />
              ))}
              <path
                d="M99 46C40 8 32 123 100 125M220 46C281 8 288 123 220 125"
                fill="none"
                stroke="#9982af"
                strokeWidth="5"
              />
            </>
          )}
        </g>
      ) : ["airway", "diaphragm", "alveolar-area"].includes(kind) ? (
        <g stroke="#b9aca0" strokeWidth="9" fill="none">
          <path d="M160 25v40l-53 45m53-45 53 45" />
          {Array.from({ length: kind === "alveolar-area" ? 8 : 2 }, (_, i) => (
            <circle
              key={i}
              cx={kind === "alveolar-area" ? 80 + (i % 4) * 53 : 108 + i * 105}
              cy={kind === "alveolar-area" ? 93 + Math.floor(i / 4) * 34 : 105}
              r={kind === "alveolar-area" ? 14 : 30}
              fill="#c28d7c"
              fillOpacity=".7"
              strokeWidth="2"
            />
          ))}
          {kind === "diaphragm" && (
            <path d="M77 139q83-17 166 0" stroke="#c3a263" strokeWidth="5" />
          )}
        </g>
      ) : [
          "leaf-chamber",
          "light-reaction",
          "calvin",
          "carbon-tracer",
        ].includes(kind) ? (
        <g>
          <ellipse
            cx="160"
            cy="87"
            rx="77"
            ry="34"
            transform="rotate(-18 160 87)"
            fill="#709c71"
          />
          <path d="m95 111 130-48" stroke="#e0e7cc" strokeWidth="3" />
          <circle cx="75" cy="35" r="15" fill="#c3a263" />
          <path d="m87 48 22 22M240 85h-40" stroke="#c3a263" strokeWidth="3" />
          <text x="265" y="90" textAnchor="middle" fontSize="13" fill="#36544a">
            CO₂
          </text>
          {kind === "calvin" && (
            <circle
              cx="160"
              cy="87"
              r="44"
              fill="none"
              stroke="#528eae"
              strokeWidth="3"
              strokeDasharray="25 12"
            />
          )}
        </g>
      ) : (
        <g stroke="#a2b6a9" strokeWidth="2">
          {Array.from(
            { length: ["ph-wells", "metal-comparison"].includes(kind) ? 3 : 2 },
            (_, i) => {
              const cx = ["ph-wells", "metal-comparison"].includes(kind)
                ? 85 + i * 75
                : 110 + i * 105;
              return (
                <g key={i}>
                  <path
                    d={`M${cx - 22} 47v77q22 10 44 0V47`}
                    fill="#b5d0cb"
                    fillOpacity=".4"
                  />
                  <path
                    d={`M${cx - 20} 100h40v23q-20 8-40 0Z`}
                    fill={
                      kind === "settling" || kind === "copper-state-quiz"
                        ? "#528eae"
                        : "#abc3aa"
                    }
                  />
                  {kind.includes("metal") && (
                    <path d={`M${cx} 50v61`} stroke="#a68871" strokeWidth="7" />
                  )}
                </g>
              );
            },
          )}
        </g>
      )}
    </svg>
  );
}
