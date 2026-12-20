import React from "react";

// Two sweeps of the track cross behind the floating object. A short moving
// highlight traces the same path instead of animating the entire canvas.
export function TrackArtwork() {
  return (
    <svg
      className="track-art"
      viewBox="0 0 1000 680"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M170 730C90 582 337 319 678 118C905-16 1088-76 1166-67"
        stroke="var(--track-line)"
        strokeWidth="2"
      />
      <path
        d="M134 735C25 573 351 248 774 39C889-18 960-40 1050-64"
        stroke="var(--track-line)"
        strokeWidth="1.5"
        opacity=".8"
      />
      <path
        d="M218 744C102 662 293 373 704 146C973-3 1165-24 1140 82C1120 175 1033 269 945 336C1039 241 1187 28 1016 72C755 138 239 508 218 744Z"
        fill="currentColor"
      />
      <path
        d="M103 608C127 516 239 411 313 346M853 454C984 372 1090 276 1170 160"
        stroke="var(--track-line)"
        strokeWidth="2"
      />
      <path
        className="track-glint"
        pathLength="100"
        d="M170 730C90 582 337 319 678 118C905-16 1088-76 1166-67"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Wordmark() {
  return (
    <svg
      className="step-mark"
      viewBox="0 0 122 39"
      fill="currentColor"
      aria-hidden="true"
    >
      <g transform="translate(9 1) skewX(-13)">
        <path d="M31 11.6h-9.9c.2-2.7-1.6-4-5.3-4-3 0-5.1.8-5.1 2.6 0 2 2.9 2.5 8.6 3.8 7.7 1.7 11 4.5 11 10.6 0 8-6.1 12.1-15.5 12.1C5 36.7-.4 32.6 0 24.3h10.1c.1 3.3 2 4.7 6.1 4.7 3.2 0 5.2-.9 5.2-2.8 0-2-2.7-2.5-8.8-4C5.1 20.5 1.7 17.7 1.7 12 1.7 4.6 7.2.3 16.5.3 26 .3 31.3 4.4 31 11.6Z" />
        <path d="M30 1h29v8.4h-9.6V36h-10V9.4H30zM60 1h24v8.3H70v5h12.5v7.9H70v5.5h14V36H60z" />
        <path
          fillRule="evenodd"
          d="M86 1h15.1c8.5 0 12.8 4.6 12.8 12s-4.9 12.4-13.6 12.4h-4.5V36H86zm9.8 8.1v8.3h4.2c3.1 0 4.7-1.5 4.7-4.2 0-2.8-1.6-4.1-4.7-4.1z"
        />
        <path fill="var(--signal)" d="M105 27h9v9h-9z" />
      </g>
    </svg>
  );
}
