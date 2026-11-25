'use client';
import { useRef } from 'react';
export function Orbit() {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      className="orbit"
      ref={ref}
      aria-label="An illustrated planet with orbital rings, inspired by space exploration"
      role="img"
      onPointerMove={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        ref.current?.style.setProperty(
          '--orbit-x',
          `${(event.clientX - box.left - box.width / 2) * 0.016}px`,
        );
        ref.current?.style.setProperty(
          '--orbit-y',
          `${(event.clientY - box.top - box.height / 2) * 0.016}px`,
        );
      }}
      onPointerLeave={() => {
        ref.current?.style.setProperty('--orbit-x', '0px');
        ref.current?.style.setProperty('--orbit-y', '0px');
      }}
    >
      <svg className="orbit-art" viewBox="0 0 650 530" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="planet" cx=".28" cy=".25" r=".8">
            <stop stopColor="#c4d3d5" />
            <stop offset=".42" stopColor="#6e8289" />
            <stop offset=".76" stopColor="#263237" />
            <stop offset="1" stopColor="#101416" />
          </radialGradient>
          <pattern id="planet-grid" width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M0 0h5M0 0v5" stroke="#101112" strokeOpacity=".32" strokeWidth=".7" />
          </pattern>
          <clipPath id="planet-clip">
            <circle cx="332" cy="264" r="135" />
          </clipPath>
          <linearGradient
            id="ring"
            x1="55"
            y1="340"
            x2="610"
            y2="180"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#ff7547" />
            <stop offset=".5" stopColor="#e8ae8d" />
            <stop offset="1" stopColor="#ff7547" />
          </linearGradient>
        </defs>
        <circle
          cx="332"
          cy="264"
          r="218"
          stroke="#788084"
          strokeOpacity=".15"
          strokeDasharray="2 7"
        />
        <path d="M332 20v55m0 377v55M80 264H25m559 0h45" stroke="#929b9f" strokeOpacity=".35" />
        <g transform="rotate(-25 332 264)">
          <ellipse cx="332" cy="264" rx="288" ry="82" stroke="url(#ring)" strokeWidth="1.5" />
          <ellipse cx="332" cy="264" rx="268" ry="73" stroke="#ff7547" strokeOpacity=".38" />
          <ellipse cx="332" cy="264" rx="249" ry="65" stroke="#ff7547" strokeOpacity=".18" />
        </g>
        <circle cx="332" cy="264" r="135" fill="url(#planet)" />
        <g clipPath="url(#planet-clip)">
          <circle cx="332" cy="264" r="135" fill="url(#planet-grid)" />
          {Array.from({ length: 13 }, (_, i) => (
            <ellipse
              key={i}
              cx="332"
              cy="264"
              rx={15 + i * 10}
              ry="135"
              stroke="#b7d1dc"
              strokeOpacity=".13"
              strokeWidth=".6"
            />
          ))}
          {Array.from({ length: 11 }, (_, i) => (
            <ellipse
              key={i}
              cx="332"
              cy={151 + i * 22}
              rx="137"
              ry={7 + Math.sin((i / 10) * Math.PI) * 17}
              stroke="#b7d1dc"
              strokeOpacity=".18"
              strokeWidth=".6"
            />
          ))}
        </g>
        <path
          d="M71 341c-11 39 96 36 240-7 139-42 245-105 237-139"
          stroke="url(#ring)"
          strokeWidth="2"
        />
        <path d="M82 346c21 22 118 8 235-27s209-86 223-113" stroke="#ff7547" strokeOpacity=".4" />
        <circle cx="543" cy="179" r="7" fill="#ff7547" />
        <circle cx="543" cy="179" r="15" stroke="#ff7547" strokeOpacity=".3" />
        <path d="m425 110 36-36h94M211 399l-40 40H79" stroke="#9ea9ad" strokeOpacity=".45" />
        <text x="468" y="64" fill="#a6aaa9" fontSize="10" fontFamily="monospace">
          IDEAS IN ORBIT
        </text>
        <text x="73" y="461" fill="#a6aaa9" fontSize="10" fontFamily="monospace">
          ALWAYS EXPLORING
        </text>
        <g fill="#b7d1dc">
          <circle cx="105" cy="108" r="1.5" />
          <circle cx="557" cy="386" r="1.5" />
          <circle cx="480" cy="453" r="1" />
          <circle cx="179" cy="59" r="1" />
          <path d="M573 84v12m-6-6h12M113 381v8m-4-4h8" stroke="#b7d1dc" />
        </g>
      </svg>
      <span className="orbit-coordinate">6° S · 106° E / Indonesia</span>
      <span className="orbit-caption">A little curiosity goes a long way.</span>
    </div>
  );
}
