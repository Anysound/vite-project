import { memo } from "react";

interface Props {
  state: "none" | "asc" | "desc";
}

export const IcoSort = memo(({ state }: Props) => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`gp-sort-ico gp-sort-ico--${state}`}
  >
    <polyline points="6 9 12 3 18 9"    stroke={state === "asc"  ? "currentColor" : "#d1d5db"} />
    <polyline points="6 15 12 21 18 15" stroke={state === "desc" ? "currentColor" : "#d1d5db"} />
  </svg>
));

IcoSort.displayName = "IcoSort";
