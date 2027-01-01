import React from "react";

// A botanical ornament for the featured collection.
export function Sprig() {
  return (
    <svg aria-hidden="true" className="zv-sprig" viewBox="0 0 40 26" fill="currentColor">
      <path d="M2 24Q18 17 31 7" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M10 20Q4 13 10 5q5 8 0 15Zm8-5q-1-10 8-14-1 10-8 14Zm9-5Q32 1 40 2q-4 8-13 8Zm-7 4q8-6 16 0-9 5-16 0Zm-9 6q8-6 16 1-9 4-16-1Z" />
    </svg>
  );
}

const drawings = {
  pure: (
    <>
      <path d="M17 24C8 20 10 10 26 6c-1 4 2 15-9 18Zm-3 3c0-4 3-9 8-14" />
      <path d="M4 24v11h5V24H4Zm5 2 4-1 5 3h6a2 2 0 0 1 0 4h-7m9-2 7-5q4-1 3 3l-9 8H16l-7-3" />
    </>
  ),
  batch: (
    <>
      <path d="M9 15h22a1.8 1.8 0 0 1 0 3H9a1.8 1.8 0 0 1 0-3ZM12 18C3 25 7 36 16 36h8c9 0 13-11 4-18M8 23h24M8 30h24" />
      <path d="m10 24 4 4 5-4 5 4 5-4M17 15l-4-9q0-4 4-2l5 11M25 12l3-4m2 5 3-1" />
    </>
  ),
  track: (
    <>
      <path d="M4 12V9h19v19H15m-8 0H4v-5m19-9h7l6 8v6h-3m-8 0h-2m4-13v7h8M2 16h11M1 20h8" />
      <circle cx="11" cy="29" r="4" /><circle cx="29" cy="29" r="4" />
    </>
  ),
  secure: (
    <>
      <path d="m20 4 13 5v9q0 12-13 18Q7 30 7 18V9Z" />
      <rect x="14" y="17" width="12" height="10" rx="2" />
      <path d="M16 17v-3a4 4 0 0 1 8 0v3m-4 4v2" />
    </>
  ),
};

export function AssuranceMark({ name }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="currentColor"
      strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      {drawings[name]}
    </svg>
  );
}
