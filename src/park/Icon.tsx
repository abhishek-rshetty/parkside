import type { ReactNode } from "react";
const dark = "#243b47",
  yellow = "#ffbf23",
  orange = "#f68232",
  green = "#62c34c",
  red = "#f05242",
  blue = "#43bcdb",
  white = "#fff9db";
const spokes = Array.from({ length: 8 }, (_, i) => i * 45);
const icons: Record<string, ReactNode> = {
  balloon: (
    <>
      <path d="M20 26q6 5 1 7t1 6" stroke={dark} strokeWidth={1.5} />
      <path d="M20 30C-1 18 6 2 20 2s21 16 0 28" fill="#fa3e61" />
      <path d="M20 29C9 14 14 3 20 3s11 11 0 26" fill="#fff3ba" strokeWidth={1} />
      <path d="M20 27l-4 5h8z" fill={red} />
      <path d="M10 13l2-4" stroke="white" strokeWidth={2.5} />
    </>
  ),
  rain: (
    <>
      <path d="M11 25C0 25 0 10 12 11c2-11 19-9 19 2 10 0 10 12 0 12z" fill="#c3e4ed" />
      <path d="M12 29l-3 6m12-6-3 6m12-6-3 6" stroke="#258cae" strokeWidth={3} />
    </>
  ),
  park: (
    <>
      <path d="M6 34V17h28v17" fill={orange} />
      <path d="M12 34V20h16v14" fill={dark} />
      <path d="M20 10V2l10 3-10 3" fill={red} />
      <path d="M2 18L20 8l18 10z" fill={red} />
      <path d="M12 18l8-10 8 10" fill={white} />
      <path d="M3 18h34v4a4 4 0 0 1-8 0 4.5 4.5 0 0 1-9 0 4.5 4.5 0 0 1-9 0 4 4 0 0 1-8 0z" fill={yellow} />
      <path d="M3 35h34" strokeWidth={3} />
    </>
  ),
  cash: (
    <>
      <path d="M10 10l-2-6 8 2 4-3 5 3 7-2-4 8" fill={yellow} />
      <path d="M13 11C9 15 3 20 3 28c0 7 7 9 17 9 11 0 17-2 17-9 0-7-7-14-11-17" fill={yellow} />
      <path d="M8 28q0 5 10 5" stroke={orange} strokeWidth={3} />
      <rect x="11" y="10" width="17" height="4" rx="2" fill={red} />
      <path d="M15 19h10m-10 4h10m-9-4c9-1 9 7 0 7l6 6" strokeWidth="2.4" />
    </>
  ),
  rating: (
    <>
      <path
        d="M20 2l5.7 11.6L39 15.4l-9.6 9.1 2.4 13L20 31l-11.8 6.5 2.4-13L1 15.4l13.3-1.8Z"
        fill={yellow}
      />
      <path d="M9 18l8-1 3-7" stroke={white} strokeWidth={2.7} />
    </>
  ),
  guests: (
    <>
      <path fill={red} d="M2 33v-6a9 9 0 0 1 18 0v6z" />
      <circle cx="11" cy="14" r="6.5" fill="#fdb77f" />
      <path d="M4 14Q3 4 13 7l6 5-9-1z" fill="#ae6336" />
      <path d="M13 37v-7q0-10 12-10t12 10v7z" fill={blue} />
      <circle cx="25" cy="14" r="8.6" fill="#ffcd92" />
      <path d="M16 13c-1-12 17-13 18-2l-2 5-3-6-5 3 1-3z" fill="#55382b" />
      <path d="M20 33v3m10-3v3" />
    </>
  ),
  sun: (
    <>
      {spokes.map((a) => (
        <path key={a} transform={`rotate(${a} 20 20)`} d="M20 2v4" strokeWidth={3} />
      ))}
      <circle cx="20" cy="20" r="10" fill={yellow} />
      <path d="M14 18q1-4 5-4" stroke={white} />
    </>
  ),
  pause: <path fill={dark} d="M9 7h7v26H9zm15 0h7v26h-7z" />,
  play: <path fill={dark} d="M10 5v30l24-15z" />,
  fast: <path fill={dark} d="M3 8v24l17-12V32l17-12L20 8v12z" />,
  menu: <path d="M6 10h28M6 20h28M6 30h28" strokeWidth="4" />,
  plus: <path d="M6 20h28M20 6v28" strokeWidth="5" />,
  minus: <path d="M6 20h28" strokeWidth="5" />,
  center: (
    <>
      <circle cx="20" cy="20" r="12" strokeWidth="3" />
      <circle cx="20" cy="20" r="4" fill={dark} />
      <path d="M20 3v7m0 20v7M3 20h7m20 0h7" strokeWidth="3" />
    </>
  ),
  trophy: (
    <>
      <path d="M10 10H3q0 13 12 13m15-13h7q0 13-12 13" strokeWidth="3" fill={yellow} />
      <path d="M17 22h6v9h-6z" fill={orange} />
      <path d="M9 5h22q0 21-11 21T9 5" fill={yellow} />
      <path stroke={white} strokeWidth={2.5} d="M14 9q0 7 3 10" />
      <path d="M9 36v-4l5-2h12l5 2v4z" fill={orange} />
    </>
  ),
  Rides: (
    <>
      <circle cx="20" cy="17" r="13" fill={white} />
      {spokes.map((a, i) => (
        <g key={a} transform={`rotate(${a} 20 17)`}>
          <path d="M20 4v13" strokeWidth={1.3} />
          <rect
            x="16.8"
            y="1.5"
            width="6.4"
            height="5.6"
            rx="2"
            fill={[red, yellow, blue, orange][i % 4]}
            strokeWidth={1.6}
          />
        </g>
      ))}
      <path d="M9 37l11-20 11 20M6 37h28" strokeWidth={3.5} />
      <circle cx="20" cy="17" r="4.3" fill={red} />
    </>
  ),
  Paths: (
    <>
      <path d="M2 29l13-10-5-6L24 3l14 5-13 7 8 7-14 15z" fill="#e09a58" />
      <path d="M3 26l12-9-5-6 14-9 13 5-14 7 8 7-13 13z" fill="#ffdb92" />
      <path d="M10 21l15 6M15 17l16 4m-19-9 10 2M17 7l12 4" stroke="#aa6637" strokeWidth="1.6" />
      <path d="M2 17l3 3 1-6m25 17 3 2 4-6" stroke="#437938" strokeWidth={2.6} />
    </>
  ),
  Shops: (
    <>
      <rect x="6" y="13" width="28" height="23" rx="2" fill={orange} />
      <path d="M10 20h20v8H10z" fill="#326574" />
      <path d="M3 14l5-10h24l5 10z" fill={red} />
      <path d="M11 14l2-10h5v10m5 0V4h4l3 10" fill={white} stroke="none" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          d={`M${3 + i * 6.8} 14h6.8v3a3.4 3.4 0 0 1-6.8 0z`}
          fill={i % 2 ? white : red}
          strokeWidth="1.6"
        />
      ))}
      <path d="M5 28h30v4H5z" fill={yellow} />
    </>
  ),
  Scenery: (
    <>
      <path d="M16 18h7v19h-7z" fill="#bd7342" />
      <path d="M8 14a11 11 0 0 1 22-2q9 5 5 13-4 6-14 3-7 5-12 0Q-3 23 8 14" fill={green} />
      <path d="M11 13q2-7 9-7" stroke="#c7ee61" strokeWidth="3" />
      <path d="M9 27q12 2 15-5 8 1 10-6" stroke="#369549" strokeWidth="3" />
      <path d="M3 36l2-5 5 5m16 0 6-5v5l5-2" fill={green} />
    </>
  ),
  Manage: (
    <>
      <rect x="6" y="6" width="28" height="32" rx="3" fill={orange} />
      <path d="M10 10h20v24H10z" fill={white} />
      <rect x="14" y="3" width="12" height="9" rx="2" fill={blue} />
      <path d="M14 19l2 2 4-5m-6 11 2 2 4-5" stroke="#279458" />
      <path d="M23 19h4m-4 8h4" />
    </>
  ),
  Remove: (
    <>
      <path d="M5 32L24 12l5 5L10 37z" fill="#d68b3b" />
      <path d="M11 10l9-7 14 12-9 8z" fill="#899eaf" />
      <path d="M10 9l5-5 15 14-5 5z" fill="#c6d7dc" />
      <path d="M26 23l8-9 4 5-8 9z" fill="#738995" />
      <path d="M4 34l4-4 4 4-4 4z" fill={red} />
    </>
  ),
};
export function Icon({ name }: { name: string }) {
  const alias = ["ice", "food"].includes(name)
    ? "Shops"
    : ["flowers", "trees", "fountain"].includes(name)
      ? "Scenery"
      : "Rides";
  return (
    <svg
      className="icon"
      viewBox="0 0 40 40"
      fill="none"
      stroke={dark}
      strokeWidth="2.1"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {icons[name] ?? icons[alias]}
    </svg>
  );
}
