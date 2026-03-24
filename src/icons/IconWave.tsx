import { memo } from "react";

export const IconWave = memo(() => (
  <svg width="28" height="28" viewBox="0 0 40 28" fill="currentColor">
    <rect x="0"  y="10" width="4" height="8"  rx="2" />
    <rect x="6"  y="4"  width="4" height="20" rx="2" />
    <rect x="12" y="0"  width="4" height="28" rx="2" />
    <rect x="18" y="6"  width="4" height="16" rx="2" />
    <rect x="24" y="2"  width="4" height="24" rx="2" />
    <rect x="30" y="8"  width="4" height="12" rx="2" />
    <rect x="36" y="12" width="4" height="6"  rx="2" />
  </svg>
));

IconWave.displayName = "IconWave";
