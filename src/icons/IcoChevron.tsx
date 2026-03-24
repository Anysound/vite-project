import { memo } from "react";

interface Props {
  dir: "left" | "right";
}

export const IcoChevron = memo(({ dir }: Props) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {dir === "left"
      ? <polyline points="15 18 9 12 15 6" />
      : <polyline points="9 18 15 12 9 6" />
    }
  </svg>
));

IcoChevron.displayName = "IcoChevron";
