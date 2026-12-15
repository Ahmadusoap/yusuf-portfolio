import type { ProjectItem } from '../data/portfolio';

interface ProjectPreviewPlateProps {
  plateType: ProjectItem['plateType'];
  compact?: boolean;
}

/**
 * Strictly monochrome architectural blueprint plates for each case study.
 * Used both in the cursor-following Work hover plate and inside ProjectDrawer.
 */
export function ProjectPreviewPlate({ plateType, compact = false }: ProjectPreviewPlateProps) {
  const heightClass = compact ? 'h-[168px]' : 'h-[196px] sm:h-[220px]';

  return (
    <div
      aria-hidden="true"
      className={`relative w-full overflow-hidden bg-[var(--bg-subtle)] text-[var(--ink)] ${heightClass}`}
    >
      {/* Subtle monochrome technical grid */}
      <svg className="h-full w-full" viewBox="0 0 360 190" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id={`grid-${plateType}-${compact ? 'c' : 'f'}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" stroke="currentColor" strokeOpacity="0.06" strokeWidth="0.75" />
          </pattern>
        </defs>
        <rect width="360" height="190" fill={`url(#grid-${plateType}-${compact ? 'c' : 'f'})`} />

        {plateType === '3ven' && (
          <g>
            {/* Header telemetry bar */}
            <line x1="16" y1="24" x2="344" y2="24" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
            <text x="16" y="18" fill="currentColor" fillOpacity="0.7" fontSize="8" fontFamily="JetBrains Mono, monospace" letterSpacing="1.1">
              3VEN — MICE &amp; QA T01–T19
            </text>
            <text x="266" y="18" fill="currentColor" fillOpacity="0.55" fontSize="8" fontFamily="JetBrains Mono, monospace">
              350+ LIVE
            </text>

            {/* Sidebar wireframe */}
            <rect x="16" y="34" width="58" height="140" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1" />
            {[46, 62, 78, 94, 110, 126].map((y, i) => (
              <line
                key={y}
                x1="24"
                y1={y}
                x2={i === 1 ? 62 : 56}
                y2={y}
                stroke="currentColor"
                strokeOpacity={i === 1 ? 0.9 : 0.28}
                strokeWidth={i === 1 ? 2 : 1}
              />
            ))}

            {/* Main live dashboard + seating matrix */}
            <rect x="84" y="34" width="146" height="72" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
            <text x="92" y="48" fill="currentColor" fillOpacity="0.65" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
              SEATING &amp; RSVP MATRIX
            </text>
            {Array.from({ length: 18 }).map((_, idx) => {
              const col = idx % 6;
              const row = Math.floor(idx / 6);
              return (
                <rect
                  key={idx}
                  x={94 + col * 21}
                  y={58 + row * 14}
                  width="12"
                  height="8"
                  stroke="currentColor"
                  strokeOpacity={idx % 4 === 0 ? 0.85 : 0.35}
                  fill={idx % 5 === 0 ? 'currentColor' : 'none'}
                  fillOpacity={idx % 5 === 0 ? 0.85 : 0}
                  strokeWidth="0.9"
                />
              );
            })}

            {/* T01-T19 QA status column */}
            <rect x="240" y="34" width="104" height="140" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
            <text x="248" y="48" fill="currentColor" fillOpacity="0.65" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
              QA SUITE T01–19
            </text>
            {Array.from({ length: 19 }).map((_, idx) => {
              const col = idx % 5;
              const row = Math.floor(idx / 5);
              return (
                <circle
                  key={idx}
                  cx={254 + col * 18}
                  cy={64 + row * 19}
                  r="4"
                  fill="currentColor"
                  fillOpacity={idx === 14 ? 0.25 : 0.82}
                  stroke="currentColor"
                  strokeWidth="0.8"
                />
              );
            })}
            <text x="248" y="164" fill="currentColor" fillOpacity="0.6" fontSize="6.8" fontFamily="JetBrains Mono, monospace">
              KEYBOARD A11Y OK
            </text>

            {/* Bottom crew & voting panel */}
            <rect x="84" y="114" width="146" height="60" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1" />
            <text x="92" y="128" fill="currentColor" fillOpacity="0.6" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
              LIVE VOTING / CREW
            </text>
            <rect x="92" y="138" width="96" height="6" fill="currentColor" fillOpacity="0.82" />
            <rect x="92" y="150" width="64" height="6" fill="currentColor" fillOpacity="0.35" />
            <rect x="92" y="162" width="118" height="4" fill="currentColor" fillOpacity="0.18" />
          </g>
        )}

        {plateType === 'horizon-go' && (
          <g>
            <line x1="16" y1="24" x2="344" y2="24" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
            <text x="16" y="18" fill="currentColor" fillOpacity="0.7" fontSize="8" fontFamily="JetBrains Mono, monospace" letterSpacing="1.1">
              HORIZON-GO — LIVE TIMING
            </text>
            <text x="258" y="18" fill="currentColor" fillOpacity="0.55" fontSize="8" fontFamily="JetBrains Mono, monospace">
              LIVE SYNC
            </text>

            {/* Stylized kart circuit vector path */}
            <path
              d="M 48 148 C 28 148, 28 84, 58 68 C 88 52, 134 52, 154 70 C 172 86, 146 106, 166 118 C 186 130, 198 148, 164 156 C 122 166, 76 148, 48 148 Z"
              stroke="currentColor"
              strokeOpacity="0.82"
              strokeWidth="2"
              fill="none"
            />
            <path
              d="M 48 148 C 28 148, 28 84, 58 68 C 88 52, 134 52, 154 70 C 172 86, 146 106, 166 118 C 186 130, 198 148, 164 156 C 122 166, 76 148, 48 148 Z"
              stroke="currentColor"
              strokeOpacity="0.22"
              strokeWidth="8"
              fill="none"
            />
            {/* Track sector markers */}
            <circle cx="58" cy="68" r="4" fill="currentColor" />
            <circle cx="154" cy="70" r="3" fill="currentColor" fillOpacity="0.65" />
            <circle cx="164" cy="156" r="3" fill="currentColor" fillOpacity="0.65" />

            {/* Firestore sync bridge */}
            <rect x="214" y="42" width="130" height="44" stroke="currentColor" strokeOpacity="0.48" strokeWidth="1" />
            <text x="224" y="57" fill="currentColor" fillOpacity="0.65" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
              FLUTTER DRIVER APP
            </text>
            <text x="224" y="74" fill="currentColor" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="500">
              00:48.214
            </text>

            <line x1="279" y1="86" x2="279" y2="112" stroke="currentColor" strokeDasharray="3 3" strokeOpacity="0.65" />
            <circle cx="279" cy="99" r="3.5" fill="currentColor" />

            <rect x="214" y="112" width="130" height="54" stroke="currentColor" strokeOpacity="0.48" strokeWidth="1" />
            <text x="224" y="127" fill="currentColor" fillOpacity="0.65" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
              REACT + VITE ADMIN
            </text>
            <line x1="224" y1="138" x2="332" y2="138" stroke="currentColor" strokeOpacity="0.2" />
            <rect x="224" y="145" width="76" height="5" fill="currentColor" fillOpacity="0.75" />
            <rect x="224" y="155" width="48" height="4" fill="currentColor" fillOpacity="0.3" />
          </g>
        )}

        {plateType === 'pema' && (
          <g>
            <line x1="16" y1="24" x2="344" y2="24" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
            <text x="16" y="18" fill="currentColor" fillOpacity="0.7" fontSize="8" fontFamily="JetBrains Mono, monospace" letterSpacing="1.1">
              PEMA — JAVA ANDROID
            </text>
            <text x="278" y="18" fill="currentColor" fillOpacity="0.55" fontSize="8" fontFamily="JetBrains Mono, monospace">
              PTSS FYP
            </text>

            {/* Three role nodes */}
            {[
              { label: 'ADMIN', y: 42 },
              { label: 'ORGANIZER', y: 86 },
              { label: 'USER', y: 130 },
            ].map((node, i) => (
              <g key={node.label}>
                <rect
                  x="20"
                  y={node.y}
                  width="92"
                  height="30"
                  stroke="currentColor"
                  strokeOpacity={i === 0 ? 0.85 : 0.42}
                  strokeWidth="1"
                />
                <text x="30" y={node.y + 18} fill="currentColor" fontSize="8" fontFamily="JetBrains Mono, monospace">
                  {node.label}
                </text>
                <line
                  x1="112"
                  y1={node.y + 15}
                  x2="162"
                  y2="101"
                  stroke="currentColor"
                  strokeOpacity="0.35"
                  strokeWidth="1"
                />
              </g>
            ))}

            {/* Firebase central node */}
            <rect x="162" y="78" width="60" height="46" stroke="currentColor" strokeOpacity="0.85" strokeWidth="1.2" />
            <text x="170" y="98" fill="currentColor" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
              FIREBASE
            </text>
            <text x="170" y="111" fill="currentColor" fillOpacity="0.6" fontSize="6.5" fontFamily="JetBrains Mono, monospace">
              DB+STORE
            </text>
            <line x1="222" y1="101" x2="244" y2="101" stroke="currentColor" strokeOpacity="0.45" />

            {/* MPAndroidChart analytics wireframe */}
            <rect x="244" y="42" width="100" height="122" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
            <text x="252" y="57" fill="currentColor" fillOpacity="0.65" fontSize="7" fontFamily="JetBrains Mono, monospace">
              MPANDROIDCHART
            </text>
            {[38, 62, 48, 76, 54].map((h, i) => (
              <rect
                key={i}
                x={256 + i * 16}
                y={148 - h}
                width="9"
                height={h}
                fill="currentColor"
                fillOpacity={i === 3 ? 0.9 : 0.35}
              />
            ))}
            <line x1="252" y1="148" x2="336" y2="148" stroke="currentColor" strokeOpacity="0.5" />
          </g>
        )}

        {plateType === 'horizon-motorsports' && (
          <g>
            <line x1="16" y1="24" x2="344" y2="24" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
            <text x="16" y="18" fill="currentColor" fillOpacity="0.7" fontSize="8" fontFamily="JetBrains Mono, monospace" letterSpacing="1.1">
              HORIZON MOTORSPORTS — MOTION
            </text>
            <text x="276" y="18" fill="currentColor" fillOpacity="0.55" fontSize="8" fontFamily="JetBrains Mono, monospace">
              2022–2025
            </text>

            {/* 16:9 composition frame with safe guides */}
            <rect x="20" y="36" width="198" height="86" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.1" />
            <line x1="20" y1="36" x2="218" y2="122" stroke="currentColor" strokeOpacity="0.12" />
            <line x1="218" y1="36" x2="20" y2="122" stroke="currentColor" strokeOpacity="0.12" />
            <rect x="44" y="50" width="150" height="58" stroke="currentColor" strokeOpacity="0.3" strokeDasharray="4 3" />
            <text x="58" y="83" fill="currentColor" fontSize="9" fontFamily="JetBrains Mono, monospace" letterSpacing="1.5">
              SAFETY BRIEFING 2025
            </text>

            {/* Right poster & deck stack */}
            <rect x="232" y="36" width="112" height="86" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
            <text x="242" y="52" fill="currentColor" fillOpacity="0.65" fontSize="7" fontFamily="JetBrains Mono, monospace">
              BRAND COLLATERAL
            </text>
            <rect x="242" y="62" width="40" height="48" stroke="currentColor" strokeOpacity="0.6" />
            <rect x="290" y="62" width="44" height="22" stroke="currentColor" strokeOpacity="0.35" />
            <rect x="290" y="90" width="44" height="20" stroke="currentColor" strokeOpacity="0.35" />

            {/* NLE Timeline tracks */}
            <rect x="20" y="132" width="324" height="42" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
            <rect x="28" y="140" width="96" height="7" fill="currentColor" fillOpacity="0.82" />
            <rect x="130" y="140" width="122" height="7" fill="currentColor" fillOpacity="0.38" />
            <rect x="258" y="140" width="76" height="7" fill="currentColor" fillOpacity="0.65" />
            <rect x="28" y="155" width="184" height="6" fill="currentColor" fillOpacity="0.25" />
            <rect x="218" y="155" width="116" height="6" fill="currentColor" fillOpacity="0.52" />
            {/* Playhead */}
            <line x1="168" y1="132" x2="168" y2="174" stroke="currentColor" strokeWidth="1.5" />
            <polygon points="164,132 172,132 168,137" fill="currentColor" />
          </g>
        )}
      </svg>
    </div>
  );
}
